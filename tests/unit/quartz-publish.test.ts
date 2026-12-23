// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strToU8, unzipSync } from "fflate";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { RequestUrlParam, TFile } from "obsidian";
import type { FontRecord } from "../../src/fonts/css";
import { DEFAULT_SETTINGS } from "../../src/settings";
import { LangscapeSettingTab } from "../../src/settings-ui";
import {
  DEFAULT_PUBLISH_ORIGIN,
  claimPublisher,
  connectPublisher,
  disconnectPublisher,
  exchangeAuthCode,
  metadataHeader,
  publishingOrigin,
  savedAccountSession,
  savedEndpoint,
  type Site,
  type UploadProgress,
} from "../../src/quartz/publish-client";
import { handlePublishAuthProtocol, recordAuthStartOrigin } from "../../src/quartz/auth-bridge";
import { PublishModal } from "../../src/quartz/publish-modal";
import { LocalPreview } from "../../src/quartz/local-preview";
import { formatBytes } from "../../src/quartz/format-bytes";
import { vault } from "./memory-vault";

const { request, confirm } = vi.hoisted(() => ({
  request: vi.fn<(options: RequestUrlParam) => Promise<{ status: number; json: unknown }>>(),
  confirm: vi.fn(),
}));
vi.mock("../../src/ui/modals", () => ({ confirmAction: confirm }));
vi.mock("obsidian", async (importOriginal) => ({
  ...await importOriginal<typeof import("obsidian")>(),
  requestUrl: request,
  getFrontMatterInfo: (text: string) => {
    const match = /^---\n([\s\S]*?)\n---/.exec(text);
    return { exists: !!match, frontmatter: match?.[1] ?? "" };
  },
}));

const origin = "https://host.example";
const token = "my-private-invite";
const site: Site = {
  slug: "atlas", url: "https://atlas.example/", published: false, limit: 10_000_000, title: "Atlas",
  description: "", tags: [], listed: false, folders: [],
};
const font: FontRecord = {
  id: "atlas", source: "vault", path: "Fonts/Atlas.ttf", family: "Atlas", displayName: "Atlas",
  nickname: "at", className: "atlas", direction: "vertical-rl", loadStatus: "loaded",
};

function setup() {
  const note = "A note";
  const { app, api, values } = vault({
    "Home.md": note, "Language/Words/Test.md": `${note} ![[Audio/clip.webm]]`,
    "Language/Hidden/Draft.md": note, "Private.md": "private", "Audio/clip.webm": "clip", "Fonts/Atlas.ttf": "font",
  });
  Object.assign(api, { configDir: ".obsidian", readBinary: async (file: TFile) => strToU8(values.get(file.path)!).buffer });
  const local = new Map<string, unknown>();
  const secrets = new Map<string, string>();
  Object.assign(app, {
    saveLocalStorage: (key: string, value: unknown) => local.set(key, value),
    loadLocalStorage: (key: string) => local.get(key) ?? null,
    secretStorage: {
      getSecret: (key: string) => secrets.get(key) ?? null,
      setSecret: (key: string, value: string) => secrets.set(key, value),
    },
    metadataCache: {
      getFileCache: (file: TFile) => ({
        frontmatter: { publish: file.path !== "Private.md" },
        embeds: file.path.endsWith("Test.md") ? [{ link: "Audio/clip.webm" }] : [],
      }),
      getFirstLinkpathDest: api.getAbstractFileByPath,
    },
  });
  const open = (localPreview?: LocalPreview) => {
    const modal = new PublishModal(app, [font], "left", localPreview);
    const root = modal.contentEl;
    document.body.appendChild(root);
    modal.open();
    const input = (name: string, value?: string) => root.querySelector<HTMLInputElement>(
      `[name="${name}"]${value ? `[value="${value}"]` : ""}`)!;
    const button = (text: string) => [...root.querySelectorAll("button")].find((el) => el.textContent === text)!;
    const connect = async (customOrigin = origin, customToken = token) => {
      if (input("endpoint")) {
        input("endpoint").value = customOrigin;
        input("endpoint").dispatchEvent(new Event("input"));
        input("invite").value = customToken;
        button("Connect").click();
      }
      await vi.waitFor(() => expect(input("title")).not.toBeNull());
    };
    const addExclusion = async (path: string) => {
      button("Add file or folder").click();
      const option = await vi.waitFor(() => {
        const item = [...document.body.querySelectorAll<HTMLButtonElement>(".langscape-path-item")]
          .find((el) => el.textContent === path || el.textContent === `${path}/`);
        expect(item).toBeDefined();
        return item!;
      });
      option.click();
      await vi.waitFor(() => {
        const labels = [...root.querySelectorAll(".langscape-publish-exception-path")]
          .map((el) => el.textContent);
        expect(labels).toContain(path);
      });
    };
    const removeExclusion = async (path: string) => {
      const row = [...root.querySelectorAll(".langscape-publish-exception")]
        .find((el) => el.querySelector(".langscape-publish-exception-path")?.textContent === path);
      expect(row).toBeDefined();
      row!.querySelector<HTMLButtonElement>(".langscape-publish-exception-remove")!.click();
      await vi.waitFor(() => {
        const labels = [...root.querySelectorAll(".langscape-publish-exception-path")]
          .map((el) => el.textContent);
        expect(labels).not.toContain(path);
      });
    };
    const menuAction = (text: string) => {
      const more = root.querySelector<HTMLButtonElement>(".langscape-publish-more")!;
      if (more.getAttribute("aria-expanded") !== "true") more.click();
      const item = [...root.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"], [role="menuitemcheckbox"]'
      )]
        .find((el) => el.textContent === text);
      expect(item).toBeDefined();
      item!.click();
    };
    return { root, input, button, connect, addExclusion, removeExclusion, menuAction, modal };
  };
  return { app, local, secrets, open };
}

beforeEach(() => {
  request.mockReset().mockImplementation(async ({ url, method }) => ({
    status: 200,
    json: method === "GET" ? { ...site } : method === "DELETE" ? { ok: true } :
      { url: url.endsWith("preview") ? "https://preview.example/test" : site.url },
  }));
  confirm.mockReset().mockResolvedValue(true);
});
afterEach(() => document.body.replaceChildren());

describe("Publishing client", () => {
  it("allows HTTPS origins and local development only", () => {
    expect(publishingOrigin("https://HOST.example:443/")).toBe(origin);
    expect(publishingOrigin("http://localhost:8787")).toBe("http://localhost:8787");
    for (const unsafe of ["", "http://host.example", "http://localhost.example", "https://me@host.example",
      "https://host.example/foo", `${origin}?x`, `${origin}#x`, "data:text/plain,hello"]) {
      expect(() => publishingOrigin(unsafe)).toThrow(/HTTPS/);
    }
  });

  it("binds a saved invite to its origin, even if the local endpoint is edited", async () => {
    const { app, local, secrets } = setup();
    expect(savedEndpoint(app)).toBe(DEFAULT_PUBLISH_ORIGIN);
    await connectPublisher(app, origin, token);
    expect(secrets.size).toBe(1);
    expect(savedEndpoint(app)).toBe(origin);
    local.set("langscape-publish-origin", "https://other.example");
    await expect(connectPublisher(app, "https://other.example", "")).rejects.toThrow(/invite token/);
    await expect(connectPublisher(app, "https://host.example:4433", "")).rejects.toThrow(/invite token/);
    expect(request).toHaveBeenCalledTimes(1);
    request.mockResolvedValueOnce({ status: 403, json: { error: "Invalid invitation" } });
    await expect(connectPublisher(app, origin, "bad")).rejects.toThrow("Invalid invitation");
    await connectPublisher(app, origin, "");
    expect(request.mock.calls[2][0].headers?.Authorization).toBe(`Bearer ${token}`);
    disconnectPublisher(app);
    expect(savedEndpoint(app)).toBe("https://other.example");
  });

  it("rejects redirects, unsafe response links and errors containing the invite", async () => {
    const { app, secrets } = setup();
    request.mockResolvedValueOnce({ status: 307, json: {} });
    await expect(connectPublisher(app, origin, token)).rejects.toThrow(/307/);
    request.mockResolvedValueOnce({ status: 200, json: { ...site, url: "javascript:alert(1)" } });
    await expect(connectPublisher(app, origin, token)).rejects.toThrow(/unexpected response/);
    request.mockResolvedValueOnce({ status: 400, json: { error: `Token ${token}` } });
    await expect(connectPublisher(app, origin, token)).rejects.toThrow(/HTTP 400/);
    expect(secrets.size).toBe(0);
  });

  it("checks encoded header and ZIP limits before sending a request", async () => {
    const { app } = setup();
    request.mockResolvedValueOnce({ status: 200, json: { ...site, limit: 3 } });
    const client = await connectPublisher(app, origin, token);
    await expect(client.upload("preview", new Uint8Array(4), site)).rejects.toThrow(/3 B/);
    for (const invalid of [{ title: " " }, { title: "x".repeat(81) }, { description: "x".repeat(401) },
      { tags: Array(9).fill("a") }, { tags: ["a".repeat(31)] }, { folders: ["/"] },
      { folders: Array(13).fill("Words") }, { folders: ["a".repeat(161)] },
      { folders: Array.from({ length: 12 }, (_, i) => `${i}${"字".repeat(120)}`) }]) {
      expect(() => metadataHeader({ ...site, listed: true, ...invalid })).toThrow();
    }
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("formats publish sizes with compact units", () => {
    expect(formatBytes(999)).toBe("999 B");
    expect(formatBytes(10_000_000)).toBe("10 MB");
    expect(formatBytes(1_500_000)).toBe("1.5 MB");
    expect(formatBytes(1_000_000_000)).toBe("1 GB");
    expect(formatBytes(1_073_741_824)).toBe("1.07 GB");
  });

  it("claims an auto-assigned Free site via POST /api/claim and saves SecretStorage", async () => {
    const { app, secrets } = setup();
    const claimedSite: Site = {
      ...site,
      slug: "ls-a7k3m9p2",
      url: "https://ls-a7k3m9p2.langscape.langscape-beta.workers.dev/",
      plan: "free",
      canCustomSlug: false,
      maxFiles: 750,
      chunkSize: 8_388_608,
    };
    request.mockResolvedValueOnce({
      status: 201,
      json: { token: "claimed-secret-token", site: claimedSite },
    });

    const client = await claimPublisher(app);
    expect(request).toHaveBeenCalledWith(expect.objectContaining({
      url: `${DEFAULT_PUBLISH_ORIGIN}/api/claim`,
      method: "POST",
    }));
    expect(request.mock.calls[0][0].headers?.Authorization).toBeUndefined();
    expect(client.origin).toBe(DEFAULT_PUBLISH_ORIGIN);
    expect(client.site.slug).toBe("ls-a7k3m9p2");
    expect(client.site.canCustomSlug).toBe(false);
    expect(JSON.parse(secrets.get("langscape-publisher")!)).toEqual({
      endpoint: DEFAULT_PUBLISH_ORIGIN,
      token: "claimed-secret-token",
    });
  });

  it("renames a Paid custom slug via PATCH /api/site", async () => {
    const { app } = setup();
    const paidSite: Site = {
      ...site,
      plan: "paid",
      canCustomSlug: true,
      limit: 1_073_741_824,
      maxFiles: 10_000,
    };
    request.mockResolvedValueOnce({ status: 200, json: paidSite });
    const client = await connectPublisher(app, origin, token);

    await expect(client.renameSlug("Bad Slug!")).rejects.toThrow(/slug/i);

    const updatedSite: Site = {
      ...paidSite,
      slug: "velari-grammar",
      url: "https://velari-grammar.langscape.app/",
    };
    request.mockResolvedValueOnce({ status: 200, json: updatedSite });
    const updated = await client.renameSlug("Velari-Grammar");
    expect(request.mock.calls[1][0]).toMatchObject({
      url: `${origin}/api/site`,
      method: "PATCH",
      contentType: "application/json",
      body: JSON.stringify({ slug: "velari-grammar" }),
    });
    expect(updated.slug).toBe("velari-grammar");
    expect(client.site.url).toBe("https://velari-grammar.langscape.app/");
  });

  it("supports Paid tier > 10 MB limits and chunked R2 uploads when payload exceeds chunkSize", async () => {
    const { app } = setup();
    const paidSite: Site = {
      ...site,
      plan: "paid",
      limit: 1_073_741_824,
      chunkSize: 100,
      maxFiles: 10_000,
    };
    request.mockResolvedValueOnce({ status: 200, json: paidSite });
    const client = await connectPublisher(app, origin, token);
    expect(client.site.limit).toBe(1_073_741_824);

    // Build a payload larger than chunkSize (250 bytes > 100)
    const payload = new Uint8Array(250);
    for (let i = 0; i < payload.length; i++) payload[i] = i & 0xff;

    request
      .mockResolvedValueOnce({ status: 201, json: { uploadId: "up_123", chunkSize: 100 } })
      .mockResolvedValueOnce({ status: 200, json: { partNumber: 1, etag: "etag-1" } })
      .mockResolvedValueOnce({ status: 200, json: { partNumber: 2, etag: "etag-2" } })
      .mockResolvedValueOnce({ status: 200, json: { partNumber: 3, etag: "etag-3" } })
      .mockResolvedValueOnce({ status: 200, json: { url: "https://atlas.example/live" } });

    const progressEvents: UploadProgress[] = [];
    const url = await client.upload("publish", payload, paidSite, (p) => progressEvents.push(p));
    expect(url).toBe("https://atlas.example/live");
    expect(request).toHaveBeenCalledTimes(6);

    expect(request.mock.calls[1][0]).toMatchObject({
      url: `${origin}/api/uploads`,
      method: "POST",
      contentType: "application/json",
      body: JSON.stringify({ size: 250, kind: "publish" }),
    });
    expect(request.mock.calls[2][0]).toMatchObject({
      url: `${origin}/api/uploads/up_123/1`,
      method: "PUT",
      contentType: "application/octet-stream",
    });
    expect((request.mock.calls[2][0].body as ArrayBuffer).byteLength).toBe(100);
    expect((request.mock.calls[3][0].body as ArrayBuffer).byteLength).toBe(100);
    expect((request.mock.calls[4][0].body as ArrayBuffer).byteLength).toBe(50);

    expect(request.mock.calls[5][0]).toMatchObject({
      url: `${origin}/api/uploads/up_123/complete`,
      method: "POST",
      contentType: "application/json",
      body: JSON.stringify({
        kind: "publish",
        parts: [
          { partNumber: 1, etag: "etag-1" },
          { partNumber: 2, etag: "etag-2" },
          { partNumber: 3, etag: "etag-3" },
        ],
      }),
    });
    expect(request.mock.calls[5][0].headers?.["X-Langscape-Metadata"]).toBeDefined();
    expect(progressEvents.map((p) => `${p.phase}:${p.uploadedBytes}/${p.totalBytes}`)).toEqual([
      "init:0/250",
      "chunk:100/250",
      "chunk:200/250",
      "chunk:250/250",
      "complete:250/250",
    ]);

    // Also verify a > 10 MB payload on Paid tier is NOT rejected by any 10 MB client cap
    const largePayload = new Uint8Array(11_000_000);
    request
      .mockResolvedValueOnce({ status: 201, json: { uploadId: "up_big", chunkSize: 8_388_608 } })
      .mockResolvedValueOnce({ status: 200, json: { partNumber: 1, etag: "e1" } })
      .mockResolvedValueOnce({ status: 200, json: { partNumber: 2, etag: "e2" } })
      .mockResolvedValueOnce({ status: 200, json: { url: "https://atlas.example/big" } });
    const bigUrl = await client.upload("publish", largePayload, paidSite);
    expect(bigUrl).toBe("https://atlas.example/big");
  });
});

describe("Publishing from Obsidian", () => {
  const localUrl = "http://127.0.0.1:54321/preview/7ceecdae-19ff-4323-9c03-956429e16bde/";

  it("previews locally in one click on desktop, opens the URL automatically, and keeps a clickable fallback", async () => {
    const { app, open } = setup();
    const localPreview = new LocalPreview();
    const launch = vi.spyOn(localPreview, "launch").mockResolvedValue(localUrl);
    const opened = vi.spyOn(window, "open").mockReturnValue(null);
    const { root, input, button, modal } = open(localPreview);
    await vi.waitFor(() => expect(button("Preview")).toBeDefined());
    expect(button("Preview on this device")).toBeUndefined();
    expect(button("Preview online")).toBeUndefined();
    expect(input("localPreviewEntry")).toBeNull();
    expect(input("localPreviewNode")).toBeNull();
    expect(root.textContent).not.toContain("Local preview setup");
    expect(root.textContent).not.toContain("local-preview.mjs");
    expect(root.querySelector('a[href*="docs/quartz.md"]')).toBeNull();

    input("title").value = "Local grammar";
    await app.vault.adapter.write(".langscape/publish.json", JSON.stringify({
      exclude: ["Private.md"], homepage: "Home.md", showProperties: false,
    }));
    button("Rescan").click();
    await vi.waitFor(() => expect(root.querySelector(".langscape-publish-homepage-value")?.textContent).toBe("Home.md"));
    button("Preview").click();
    await vi.waitFor(() => expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")?.href).toBe(localUrl));
    expect(launch).toHaveBeenCalledTimes(1);
    const [zip, title, plan] = launch.mock.calls[0];
    const files = unzipSync(zip);
    expect({ title, plan }).toEqual({ title: "Local grammar", plan: "free" });
    expect(files["content/Private.md"]).toBeUndefined();
    expect(JSON.parse(new TextDecoder().decode(files["langscape.json"])))
      .toMatchObject({ homepage: "Home.md", showProperties: false });
    expect(confirm).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(opened).toHaveBeenCalledWith(localUrl, "_blank", "noopener,noreferrer");
    const fallback = root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")!;
    expect(fallback.target).toBe("_blank");
    expect(fallback.rel).toContain("noopener");
    modal.close();
    opened.mockRestore();
  });

  it("shows Preparing preview… while the first-use runtime downloads, then opens automatically", async () => {
    const { open } = setup();
    const localPreview = new LocalPreview();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const launch = vi.spyOn(localPreview, "launch").mockImplementation(async (_archive, _title, _plan, onInstalling) => {
      onInstalling?.();
      await gate;
      return localUrl;
    });
    const opened = vi.spyOn(window, "open").mockReturnValue(null);
    const { root, button, modal } = open(localPreview);
    await vi.waitFor(() => expect(button("Preview")).toBeDefined());
    button("Preview").click();
    await vi.waitFor(() => expect(root.querySelector(".langscape-publish-status")?.textContent).toContain("Preparing preview…"));
    expect(root.querySelector(".langscape-publish-status")?.getAttribute("aria-busy")).toBe("true");
    expect(launch.mock.calls[0][3]).toBeTypeOf("function");
    release();
    await vi.waitFor(() => expect(opened).toHaveBeenCalledWith(localUrl, "_blank", "noopener,noreferrer"));
    expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")?.href).toBe(localUrl);
    modal.close();
    opened.mockRestore();
  });

  it("keeps hosted preview explicit under ⋯ and never uploads after a local failure", async () => {
    const { app, open } = setup();
    await connectPublisher(app, origin, token);
    request.mockResolvedValueOnce({ status: 200, json: { ...site, plan: "paid" } });
    const localPreview = new LocalPreview();
    const launch = vi.spyOn(localPreview, "launch").mockRejectedValue(new Error("Local render failed"));
    const opened = vi.spyOn(window, "open").mockReturnValue(null);
    const { root, button, menuAction, modal } = open(localPreview);
    await vi.waitFor(() => expect(button("Preview")).toBeDefined());
    expect([...root.querySelectorAll(".langscape-publish-actions button")].map((el) => el.textContent))
      .toEqual(["Preview", "Publish"]);
    button("Preview").click();
    await vi.waitFor(() => expect(root.textContent).toContain("Local render failed"));
    expect(launch.mock.calls[0][2]).toBe("paid");
    expect(request.mock.calls.every(([req]) => req.method === "GET")).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(opened).not.toHaveBeenCalled();
    menuAction("Preview online");
    await vi.waitFor(() => expect(request.mock.calls.at(-1)?.[0].url).toBe(`${origin}/api/preview`));
    expect(confirm).toHaveBeenCalledTimes(1);
    modal.close();
    opened.mockRestore();
  });

  it("lets desktop users continue offline while a saved connection is pending", async () => {
    const { app, open } = setup();
    await connectPublisher(app, origin, token);
    let finish: (result: { status: number; json: unknown }) => void = () => {};
    request.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const { root, button, modal } = open(new LocalPreview());
    button("Continue offline").click();
    await vi.waitFor(() => expect(button("Preview")).toBeDefined());
    finish({ status: 200, json: site });
    await Promise.resolve();
    expect(root.querySelector<HTMLElement>(".langscape-publish-address")?.hidden).toBe(true);
    expect(button("Preview online")).toBeUndefined();
    expect(button("Preview")).toBeDefined();
    modal.close();
  });

  it("defaults to all files, excludes picked entries, previews, publishes and confirms deletion", async () => {
    const { app, open, local } = setup();
    const { root, input, button, connect, addExclusion, modal } = open();
    expect(input("endpoint").value).toBe(DEFAULT_PUBLISH_ORIGIN);
    expect(input("invite").type).toBe("password");
    expect(request).not.toHaveBeenCalled();
    await connect();
    expect(button("Preview on this device")).toBeUndefined();
    expect(input("localPreviewEntry")).toBeNull();
    expect(input("only")).toBeNull();
    expect(input("include")).toBeNull();
    expect(input("exclude")).toBeNull();
    expect(input("font")).toBeNull();
    expect(input("view")).toBeNull();
    expect(root.querySelector("ul")).toBeNull();
    expect(root.querySelector<HTMLElement>(".langscape-publish-info")?.hidden).toBe(true);
    expect(root.querySelector(".langscape-publish-quota")?.textContent).toContain("10 MB");
    expect(input("listed").checked).toBe(false);
    await addExclusion("Language/Hidden");
    await vi.waitFor(async () => {
      const config = JSON.parse(await app.vault.adapter.read(".langscape/publish.json"));
      expect(config.exclude).toContain("Language/Hidden/");
    });
    input("listed").click();
    expect([...root.querySelectorAll<HTMLInputElement>("[name=highlight]")].map((box) => box.value))
      .toEqual(["Language", "Language/Words"]);
    expect(root.querySelector("[name=highlight]:checked")).toBeNull();
    input("highlight", "Language/Words").click();
    input("description").value = "A language directory";
    input("tags").value = "IPA, test, IPA";
    input("title").value = "ᚠ · Atlas";
    button("Preview online").click();
    await vi.waitFor(() => expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")?.href).toBe("https://preview.example/test"));
    const preview = request.mock.calls[1][0];
    expect(preview).toMatchObject({ method: "POST", url: `${origin}/api/preview`, contentType: "application/zip" });
    const archive = unzipSync(new Uint8Array(preview.body as ArrayBuffer));
    expect(Object.keys(archive).sort()).toEqual(["content/Audio/clip.webm", "content/Home.md",
      "content/Language/Words/Test.md", "content/Private.md", "content/index.md",
      "langscape-fonts/Fonts/Atlas.ttf", "langscape.json"]);
    const confirmBody = confirm.mock.calls[0][1].body as string;
    expect(confirmBody).toMatch(/Upload the \d+(?:\.\d+)? (?:B|KB|MB|GB) ZIP to/);
    expect(confirmBody).not.toContain("bytes");
    const metadata = (i: number) => JSON.parse(decodeURIComponent(request.mock.calls[i][0].headers!["X-Langscape-Metadata"]));
    expect(metadata(1)).toEqual({ title: "ᚠ · Atlas", description: "A language directory", tags: ["IPA", "test"], listed: true,
      folders: ["Language/Words"] });
    button("Publish").click();
    await vi.waitFor(() => expect(button("Update site")).toBeDefined());
    expect(request.mock.calls[2][0].url).toBe(`${origin}/api/publish`);
    expect(root.querySelector("a")?.href).toBe(site.url);
    input("listed").click();
    button("Update site").click();
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(4));
    expect(metadata(3)).toMatchObject({ listed: false, folders: [], tags: [], description: "" });
    confirm.mockResolvedValueOnce(false);
    button("Unpublish").click();
    await vi.waitFor(() => expect(root.querySelector("fieldset")!.disabled).toBe(false));
    expect(request).toHaveBeenCalledTimes(4);
    button("Unpublish").click();
    await vi.waitFor(() => expect(button("Publish")).toBeDefined());
    expect(request.mock.calls[4][0]).toMatchObject({ method: "DELETE", url: `${origin}/api/site` });
    for (const [req] of request.mock.calls) expect(req.headers?.Authorization).toBe(`Bearer ${token}`);
    expect(JSON.stringify([...local])).not.toContain(token);
    modal.close();

    // Reopening auto-connects using the saved secret and preserves exceptions
    const reopened = open();
    await vi.waitFor(() => expect(reopened.input("title")).not.toBeNull());
    expect([...reopened.root.querySelectorAll(".langscape-publish-exception-path")]
      .map((el) => el.textContent)).toEqual(["Language/Hidden"]);
    reopened.modal.close();
  });

  it("enables Free publishing in 1 click, shows read-only address, and disconnects cleanly", async () => {
    const { open } = setup();
    const { root, input, button, menuAction, modal } = open();
    request.mockResolvedValueOnce({
      status: 201,
      json: {
        token: "auto-claimed-token",
        site: {
          ...site,
          slug: "ls-q9w8e7r6",
          url: "https://ls-q9w8e7r6.langscape.langscape-beta.workers.dev/",
          plan: "free",
          canCustomSlug: false,
          maxFiles: 750,
        },
      },
    });
    button("Enable Free Publishing").click();
    await vi.waitFor(() => expect(input("title")).not.toBeNull());
    expect(root.querySelector(".langscape-publish-slug-readonly")?.textContent)
      .toBe("https://ls-q9w8e7r6.langscape.langscape-beta.workers.dev/");
    expect(input("slug")).toBeNull();
    expect(root.querySelector(".langscape-publish-quota")?.textContent).toContain("10 MB");

    menuAction("Disconnect");
    await vi.waitFor(() => expect(button("Enable Free Publishing")).toBeDefined());
    modal.close();
  });

  it("cancels previews without sending files and lets an existing site unpublish with no selected notes", async () => {
    const { open } = setup();
    const { root, input, button, connect, addExclusion } = open();
    request.mockResolvedValueOnce({ status: 200, json: { ...site, published: true, listed: true, folders: ["Language"] } });
    await connect();
    expect(input("listed").checked).toBe(true);
    expect(input("highlight", "Language").checked).toBe(true);
    confirm.mockResolvedValueOnce(false);
    button("Preview online").click();
    await vi.waitFor(() => expect(root.querySelector("fieldset")!.disabled).toBe(false));
    expect(confirm.mock.calls[0][1].body).toContain("30 minutes");
    expect(request).toHaveBeenCalledTimes(1);
    await addExclusion("Home.md");
    await addExclusion("Private.md");
    await addExclusion("Language");
    await addExclusion("Audio");
    await addExclusion("Fonts/Atlas.ttf");
    expect(button("Update site").disabled).toBe(true);
    expect(root.querySelector(".langscape-publish-info")?.textContent).toContain("Every file is excluded");
    button("Unpublish").click();
    await vi.waitFor(() => expect(button("Publish")).toBeDefined());
    expect(request.mock.calls[1][0].method).toBe("DELETE");
  });

  it("rescans the vault to pick up new files after the panel opens", async () => {
    const { app, open } = setup();
    const { root, button, connect } = open();
    request.mockResolvedValueOnce({ status: 200, json: { ...site, maxFiles: 750 } });
    await connect();
    const before = root.querySelector(".langscape-publish-quota")?.textContent ?? "";
    await app.vault.create("New.md", "New note");
    button("Rescan").click();
    await vi.waitFor(() => {
      expect(root.querySelector(".langscape-publish-quota")?.textContent).not.toBe(before);
    });
  });

  it("clears typed invites when the origin changes and blocks oversized ZIPs", async () => {
    const { open } = setup();
    const { root, input, button } = open();
    input("invite").value = token;
    input("endpoint").value = origin;
    input("endpoint").dispatchEvent(new Event("input"));
    expect(input("invite").value).toBe("");
    input("invite").value = token;
    request.mockResolvedValueOnce({ status: 200, json: { ...site, limit: 100 } });
    button("Connect").click();
    await vi.waitFor(() => expect(button("Publish")).toBeDefined());
    button("Publish").click();
    await vi.waitFor(() => expect(root.textContent).toContain("100 B"));
    expect(confirm).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("includes views by default and remembers file exceptions across sessions", async () => {
    const { app, open } = setup();
    await app.vault.create("Dictionary.base", "views:\n  - type: table\n    name: Words\n");
    await app.vault.create("Stats/Velari.phonstats", '{"inputs":[{"kind":"text","value":"aba"}]}');
    await app.vault.create("Scripts/Evolve.lash", '"apa" > print\n');
    const first = open();
    await first.connect();
    expect(first.input("view")).toBeNull();
    first.button("Publish").click();
    await vi.waitFor(() => expect(first.button("Update site")).toBeDefined());
    const firstArchive = unzipSync(new Uint8Array(request.mock.calls[1][0].body as ArrayBuffer));
    expect(firstArchive["content/Dictionary.base"]).toBeDefined();
    expect(firstArchive["content/Stats/Velari.phonstats"]).toBeDefined();
    expect(firstArchive["content/Scripts/Evolve.lash"]).toBeDefined();
    await first.addExclusion("Scripts/Evolve.lash");
    first.button("Update site").click();
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(3));
    const secondArchive = unzipSync(new Uint8Array(request.mock.calls[2][0].body as ArrayBuffer));
    expect(secondArchive["content/Dictionary.base"]).toBeDefined();
    expect(secondArchive["content/Stats/Velari.phonstats"]).toBeDefined();
    expect(secondArchive["content/Scripts/Evolve.lash"]).toBeUndefined();
    first.modal.close();
    const reopened = open();
    await reopened.connect();
    expect([...reopened.root.querySelectorAll(".langscape-publish-exception-path")]
      .map((el) => el.textContent)).toEqual(["Scripts/Evolve.lash"]);
    reopened.modal.close();
  });

  it("lists Free and Premium palettes in one dropdown without enabling paid customization for Free sites", async () => {
    const { open } = setup();
    const { root, button, connect, modal } = open();
    await connect();
    const toggle = root.querySelector<HTMLButtonElement>(".langscape-theme-toggle")!;
    const list = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(list.hidden).toBe(true);
    expect(toggle.getAttribute("aria-label")).toBe("Theme: Default");
    expect(toggle.querySelectorAll(".langscape-theme-swatch")).toHaveLength(3);
    expect(root.querySelector('[name="accentEnabled"]')).toBeNull();
    toggle.click();
    expect(list.hidden).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const rows = [...list.querySelectorAll(".langscape-theme-option")];
    const choices = rows.map((row) => row.querySelector("button")!);
    expect(choices.map((choice) => choice.textContent)).toEqual([
      "Default", "Vellum", "Atlas", "Botanical", "Desert", "Nordic", "Celestial", "Kyoto", "Solarpunk", "Terminal", "Terracotta", "Atreides",
    ]);
    expect(rows[0].textContent).toBe("DefaultFree");
    expect(choices[0].disabled).toBe(false);
    expect(choices[0].getAttribute("aria-pressed")).toBe("true");
    rows.forEach((row) => {
      const swatches = [...row.querySelectorAll<HTMLElement>(".langscape-theme-swatch")];
      expect(swatches).toHaveLength(3);
      expect(swatches.every((dot) => dot.style.backgroundColor)).toBe(true);
    });
    rows.slice(1).forEach((row) => {
      const buttons = [...row.querySelectorAll("button")];
      expect(buttons[0]?.disabled).toBe(true);
      expect(buttons[1]?.textContent).toBe("Premium");
      expect(buttons[1]?.disabled).toBe(false);
    });
    const upgrade = rows[1].querySelector<HTMLButtonElement>("button.langscape-publish-plan")!;
    upgrade.focus();
    upgrade.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(list.hidden).toBe(true);
    expect(document.activeElement).toBe(toggle);
    toggle.click();
    upgrade.click();
    expect(list.hidden).toBe(true);
    const settings = [...root.querySelectorAll<HTMLDetailsElement>("details")]
      .find((el) => el.querySelector("summary")?.textContent === "Settings")!;
    expect(settings.open).toBe(true);
    expect(document.activeElement).toBe(button("Upgrade · $3/month"));
    toggle.click();
    button("Publish").dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    expect(list.hidden).toBe(true);
    button("Publish").click();
    await vi.waitFor(() => expect(button("Update site")).toBeDefined());
    const upload = request.mock.calls.find(([req]) => req.url === `${origin}/api/publish`)![0];
    expect(unzipSync(new Uint8Array(upload.body as ArrayBuffer))["langscape-theme.json"]).toBeUndefined();
    modal.close();
  });

  it("applies paid presets separately from Premium links and keeps advanced customization in Settings", async () => {
    const { app, open } = setup();
    await app.vault.create("Media/parchment.png", "PNGDATA");
    const paidSite: Site = {
      ...site,
      plan: "paid",
      canCustomSlug: true,
      limit: 1_073_741_824,
      maxFiles: 10_000,
      presets: [
        { id: "vellum-codex", name: "Vellum Codex", tagline: "Warm parchment", swatches: ["#f6f0e1", "#2c221a", "#9b2c2c"] },
        { id: "celestial-observatory", name: "Celestial Observatory", tagline: "Starlight indigo", swatches: ["#f4f5fb", "#141a33", "#334ea8"] },
      ],
      theme: {
        preset: "vellum-codex",
        accentColor: "#7c2d12",
        backgroundColor: "",
        backgroundImage: "",
        customCss: "",
        hideWatermark: false,
      },
    };
    request.mockResolvedValueOnce({ status: 200, json: paidSite });
    const paidModal = open();
    await paidModal.connect();
    expect(paidModal.root.querySelector(".langscape-publish-plan.is-paid")?.textContent).toBe("Pro tier");
    expect(paidModal.input("title").disabled).toBe(false);
    expect(paidModal.root.querySelector(".langscape-publish-quota")?.textContent).toContain("1.07 GB");
    expect(paidModal.input("slug").value).toBe("atlas");
    const toggle = paidModal.root.querySelector<HTMLButtonElement>(".langscape-theme-toggle")!;
    expect(toggle.getAttribute("aria-label")).toBe("Theme: Vellum");
    expect(paidModal.button("Vellum").getAttribute("aria-pressed")).toBe("true");
    expect(paidModal.input("accentEnabled").checked).toBe(true);
    expect(paidModal.input("accentColor").value).toBe("#7c2d12");
    const customize = paidModal.input("accentEnabled").closest("details")!;
    expect(customize.querySelector("summary")?.textContent).toBe("Customize theme");
    expect(customize.open).toBe(false);
    expect(customize.parentElement?.closest("details")?.querySelector("summary")?.textContent).toBe("Settings");

    // Rename slug inline
    const addressBefore = paidModal.root.querySelector<HTMLAnchorElement>(".langscape-publish-address a.langscape-publish-slug-readonly");
    expect(addressBefore?.href).toBe("https://atlas.example/");
    expect(addressBefore?.target).toBe("_blank");
    request.mockResolvedValueOnce({
      status: 200,
      json: { ...paidSite, slug: "velari", url: "https://velari.example/" },
    });
    paidModal.input("slug").value = "velari";
    paidModal.button("Update address").click();
    await vi.waitFor(() => expect(paidModal.root.textContent).toContain("https://velari.example/"));
    expect(paidModal.root.querySelector<HTMLAnchorElement>(".langscape-publish-address a.langscape-publish-slug-readonly")?.href)
      .toBe("https://velari.example/");

    // Switch to another preset, pick vault background image, add custom CSS, and hide watermark
    toggle.click();
    expect(paidModal.root.querySelector('a[href="https://example.com/"]')).toBeNull();
    const celestialBadge = [...paidModal.root.querySelectorAll(".langscape-theme-option")]
      .find((row) => row.textContent?.includes("Celestial"))?.querySelector("span.langscape-publish-plan.is-paid");
    expect(celestialBadge?.textContent).toBe("Premium");
    paidModal.button("Default").click();
    expect(toggle.getAttribute("aria-label")).toBe("Theme: Default");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    toggle.click();
    paidModal.button("Celestial").click();
    expect(toggle.getAttribute("aria-label")).toBe("Theme: Celestial");
    const bgMode = paidModal.root.querySelector<HTMLSelectElement>('[name="bgMode"]')!;
    bgMode.value = "image";
    bgMode.dispatchEvent(new Event("change", { bubbles: true }));
    const bgSelect = paidModal.root.querySelector<HTMLSelectElement>('[name="backgroundImage"]')!;
    bgSelect.value = "Media/parchment.png";
    bgSelect.dispatchEvent(new Event("change", { bubbles: true }));
    const cssArea = paidModal.root.querySelector<HTMLTextAreaElement>('[name="customCss"]')!;
    cssArea.value = "article p { line-height: 1.85; }";
    paidModal.input("hideWatermark").click();

    paidModal.button("Publish").click();
    await vi.waitFor(() => expect(paidModal.button("Update site")).toBeDefined());

    const publishCall = request.mock.calls.find(([req]) => req.url === `${origin}/api/publish`)![0];
    const archive = unzipSync(new Uint8Array(publishCall.body as ArrayBuffer));
    expect(archive["langscape-theme/bg.png"]).toBeDefined();
    expect(new TextDecoder().decode(archive["langscape-theme/bg.png"])).toBe("PNGDATA");
    const themeJson = JSON.parse(new TextDecoder().decode(archive["langscape-theme.json"]));
    expect(themeJson).toEqual({
      preset: "celestial-observatory",
      accentColor: "#7c2d12",
      backgroundColor: "",
      backgroundImage: "langscape-theme/bg.png",
      customCss: "article p { line-height: 1.85; }",
      hideWatermark: true,
    });
    paidModal.modal.close();
  });

  it("mounts the Publishing section directly inside LangscapeSettingTab", () => {
    const { app } = setup();
    const tab = new LangscapeSettingTab({
      app,
      manifest: { version: "1.0.7" },
      settings: { ...DEFAULT_SETTINGS },
      fontManager: { list: () => [font], sampleFor: () => "abc", attachDocument: () => {}, onChange: () => () => {} },
    } as any);

    const defs = tab.getSettingDefinitions();
    const publishGroup = defs.find((item: any) => item.type === "group" && item.heading === "Publishing");
    expect(publishGroup).toBeDefined();

    tab.display();
    const host = tab.containerEl.querySelector(".langscape-publish-settings-host");
    expect(host).not.toBeNull();
    expect(host?.classList.contains("langscape-publish")).toBe(true);
    const enableBtn = [...tab.containerEl.querySelectorAll("button")].find(
      (btn) => btn.textContent === "Enable Free Publishing"
    );
    expect(enableBtn).toBeDefined();
    tab.hide();
  });

  it("renders a clickable site address link for Free tier sites", async () => {
    const { open } = setup();
    const { root, connect, modal } = open();
    await connect();
    const link = root.querySelector<HTMLAnchorElement>(".langscape-publish-address a.langscape-publish-slug-readonly");
    expect(link).not.toBeNull();
    expect(link?.href).toBe(site.url);
    expect(link?.textContent).toBe(site.url);
    expect(link?.target).toBe("_blank");
    modal.close();
  });

  it("keeps the site title editable for Free and sends it with previews and unlisted publishes", async () => {
    const { open } = setup();
    const { root, input, button, connect, modal } = open();
    await connect();
    expect(input("title").disabled).toBe(false);
    expect(input("slug")).toBeNull();
    expect(root.querySelector<HTMLInputElement>(
      '.langscape-publish-editor > .langscape-publish-field [name="title"]'
    )).not.toBeNull();
    expect(root.querySelector(".langscape-publish-address a.langscape-publish-slug-readonly")).not.toBeNull();
    const homepage = root.querySelector(".langscape-publish-homepage");
    expect(homepage).not.toBeNull();
    expect(homepage?.closest("details")?.querySelector("summary")?.textContent).toBe("Settings");
    expect(root.querySelector(".langscape-publish-editor > .langscape-publish-actions")?.closest("details"))
      .toBeNull();
    expect(root.querySelector('[name="showProperties"]')).toBeNull();

    const more = root.querySelector<HTMLButtonElement>(".langscape-publish-more")!;
    const menu = root.querySelector<HTMLElement>(".langscape-publish-menu")!;
    expect(more.getAttribute("aria-label")).toBe("More publishing actions");
    expect(more.getAttribute("aria-haspopup")).toBe("menu");
    expect(more.getAttribute("aria-expanded")).toBe("false");
    expect(menu.hidden).toBe(true);
    expect(menu.getAttribute("role")).toBe("menu");
    expect(more.getAttribute("aria-controls")).toBe(menu.id);
    const menuItems = [...menu.querySelectorAll<HTMLButtonElement>(
      '[role="menuitem"], [role="menuitemcheckbox"]'
    )];
    expect(menuItems.map((el) => el.textContent))
      .toEqual(["Show Markdown properties", "Copy recovery token", "Disconnect"]);
    expect(menuItems[0].getAttribute("role")).toBe("menuitemcheckbox");
    expect(menuItems[0].getAttribute("aria-checked")).toBe("true");

    more.click();
    expect(menu.hidden).toBe(false);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(menu.hidden).toBe(true);
    expect(more.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(more);

    more.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(menu.hidden).toBe(false);
    expect(document.activeElement?.textContent).toBe("Show Markdown properties");
    document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(menu.hidden).toBe(true);

    input("title").value = "ᚠ · Independent Title";
    button("Preview online").click();
    await vi.waitFor(() => {
      expect(request.mock.calls.some(([req]) => req.url === `${origin}/api/preview`)).toBe(true);
    });
    const metadataFor = (path: string) => {
      const call = request.mock.calls.find(([req]) => req.url === `${origin}/api/${path}`)!;
      return JSON.parse(decodeURIComponent(call[0].headers!["X-Langscape-Metadata"]));
    };
    expect(metadataFor("preview")).toMatchObject({ title: "ᚠ · Independent Title", listed: false });

    button("Publish").click();
    await vi.waitFor(() => expect(request.mock.calls.some(([req]) => req.url === `${origin}/api/publish`)).toBe(true));
    expect(metadataFor("publish")).toMatchObject({ title: "ᚠ · Independent Title", listed: false, folders: [] });
    expect(root.querySelector<HTMLInputElement>('[name="title"]')!.value).toBe("ᚠ · Independent Title");
    modal.close();
  });

  it("remembers the site title in .langscape/publish.json across reopens", async () => {
    const { app, open } = setup();
    const first = open();
    await first.connect();
    expect(first.input("title").value).toBe("Atlas");

    first.input("title").value = "My Conlang Vault";
    first.input("title").dispatchEvent(new Event("change", { bubbles: true }));
    await vi.waitFor(async () => {
      const saved = JSON.parse(await app.vault.adapter.read(".langscape/publish.json"));
      expect(saved.title).toBe("My Conlang Vault");
    });
    first.modal.close();

    const second = open();
    await vi.waitFor(() => expect(second.input("title")).not.toBeNull());
    expect(second.input("title").value).toBe("My Conlang Vault");
    second.modal.close();
  });

  it("uses confirmed Preview online as the only preview on mobile", async () => {
    const { open } = setup();
    const { root, button, connect, modal } = open();
    await connect();
    expect(root.querySelector(".langscape-publish-actions")?.textContent).toContain("Preview online");
    expect(button("Preview")).toBeUndefined();
    expect(root.textContent).not.toContain("Local preview");
    button("Preview online").click();
    await vi.waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
    expect(confirm.mock.calls[0][1].body).toContain("30 minutes");
    await vi.waitFor(() => expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")?.href)
      .toBe("https://preview.example/test"));
    expect(request.mock.calls.some(([req]) => req.url === `${origin}/api/preview`)).toBe(true);
    modal.close();
  });

  it("keeps homepage, catalogue and plan usage in one Settings disclosure and shows quota overruns outside it", async () => {
    const { open } = setup();
    const { root, input, button, connect, modal } = open();
    request.mockResolvedValueOnce({ status: 200, json: { ...site, maxFiles: 1 } });
    await connect();
    const details = [...root.querySelectorAll<HTMLDetailsElement>("details")];
    const summary = (el: HTMLDetailsElement) => el.querySelector("summary")?.textContent ?? "";
    const settings = details.find((el) => summary(el) === "Settings");
    expect(settings).toBeDefined();
    expect(settings?.open).toBe(false);
    expect(settings?.querySelector(".langscape-publish-homepage")).not.toBeNull();
    expect(settings?.querySelector(".langscape-publish-quota")?.textContent).toContain("10 MB");
    expect(settings?.querySelector(".langscape-publish-plan")?.textContent).toBe("Free");
    expect(input("listed").closest("details")).toBe(settings);
    input("listed").click();
    expect(input("description").closest("details")).toBe(settings);
    expect(input("description").closest("[hidden]")).toBeNull();
    expect(settings?.querySelector(".langscape-publish-exceptions")).toBeNull();
    expect(details.map(summary)).toEqual(["Settings", "Files & folders"]);
    expect(root.querySelector(".langscape-theme-picker")?.parentElement).toBe(settings?.parentElement);
    const info = root.querySelector<HTMLElement>(".langscape-publish-info")!;
    expect(info.hidden).toBe(false);
    expect(info.textContent).toContain("1-file limit");
    expect(button("Preview online").disabled).toBe(true);
    expect(button("Publish").disabled).toBe(true);
    modal.close();
  });

  it("persists homepage, Markdown properties, and exclusions together and falls back for excluded homepages", async () => {
    const { app, open } = setup();
    const about = await app.vault.create("Deep/Notes/About.md", "About this language");
    const { root, button, connect, addExclusion, removeExclusion, menuAction, modal } = open();
    await connect();
    const propertiesItem = () => root.querySelector<HTMLButtonElement>('[role="menuitemcheckbox"]')!;
    expect(propertiesItem().getAttribute("aria-checked")).toBe("true");
    await addExclusion("Private.md");

    const openHomepagePicker = async () => {
      const trigger = [...root.querySelectorAll<HTMLButtonElement>(".langscape-publish-homepage-row button")]
        .find((el) => /homepage/i.test(el.textContent ?? ""))!;
      trigger.click();
      return await vi.waitFor(() => {
        const items = [...document.body.querySelectorAll<HTMLButtonElement>(".langscape-path-item")];
        expect(items.length).toBeGreaterThan(0);
        return items;
      });
    };
    const options = await openHomepagePicker();
    const labels = options.map((el) => el.textContent);
    expect(labels).toContain("Deep/Notes/About.md");
    expect(labels).toContain("Language/Words/Test.md");
    expect(labels).not.toContain("Private.md");
    options.find((el) => el.textContent === "Deep/Notes/About.md")!.click();
    await vi.waitFor(() => {
      expect(root.querySelector(".langscape-publish-homepage-value")?.textContent).toBe("Deep/Notes/About.md");
    });
    const config = async () => JSON.parse(await app.vault.adapter.read(".langscape/publish.json"));
    await vi.waitFor(async () => {
      const saved = await config();
      expect(saved).toMatchObject({ exclude: ["Private.md"], homepage: "Deep/Notes/About.md" });
      expect(saved.showProperties ?? true).toBe(true);
    });

    menuAction("Show Markdown properties");
    await vi.waitFor(async () => expect((await config()).showProperties).toBe(false));
    expect(propertiesItem().getAttribute("aria-checked")).toBe("false");

    await addExclusion("Deep/Notes/About.md");
    expect(root.querySelector(".langscape-publish-homepage-status")?.textContent)
      .toContain("“Deep/Notes/About.md” is excluded from publishing");
    expect((await config()).homepage).toBe("Deep/Notes/About.md");

    button("Preview online").click();
    await vi.waitFor(() => {
      expect(request.mock.calls.some(([req]) => req.url === `${origin}/api/preview`)).toBe(true);
    });
    const previewRequest = (index = 0) => request.mock.calls.filter(
      ([req]) => req.url === `${origin}/api/preview`
    )[index]![0];
    let archive = unzipSync(new Uint8Array(previewRequest().body as ArrayBuffer));
    expect(archive["content/Deep/Notes/About.md"]).toBeUndefined();
    expect(archive["content/Private.md"]).toBeUndefined();
    expect(archive["content/index.md"]).toBeDefined();
    expect(JSON.parse(new TextDecoder().decode(archive["langscape.json"])).homepage).toBeUndefined();

    await removeExclusion("Deep/Notes/About.md");
    await vi.waitFor(() => {
      expect(root.querySelector(".langscape-publish-homepage-status")?.textContent ?? "").toBe("");
    });
    button("Preview online").click();
    await vi.waitFor(() => {
      expect(request.mock.calls.filter(([req]) => req.url === `${origin}/api/preview`)).toHaveLength(2);
    });
    archive = unzipSync(new Uint8Array(previewRequest(1).body as ArrayBuffer));
    expect(archive["content/Deep/Notes/About.md"]).toBeDefined();
    const settings = JSON.parse(new TextDecoder().decode(archive["langscape.json"]));
    expect(settings.homepage).toBe("Deep/Notes/About.md");
    expect(settings.showProperties).toBe(false);
    await vi.waitFor(async () => {
      const saved = await config();
      expect(saved).toMatchObject({ exclude: ["Private.md"], homepage: "Deep/Notes/About.md" });
      expect(saved.showProperties).toBe(false);
    });

    await app.vault.delete(about);
    button("Rescan").click();
    await vi.waitFor(() => {
      expect(root.querySelector(".langscape-publish-homepage-status")?.textContent)
        .toContain("“Deep/Notes/About.md” is not available in this vault");
    });
    expect(propertiesItem().getAttribute("aria-checked")).toBe("false");
    modal.close();
  });

  it("shows a status spinner while packaging and clears it on completion", async () => {
    const { app, open } = setup();
    const { root, button, connect, modal } = open();
    await connect();
    const readBinary = app.vault.readBinary.bind(app.vault);
    let release!: () => void;
    let held = false;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    app.vault.readBinary = vi.fn(async (file: TFile) => {
      if (!held) {
        held = true;
        await gate;
      }
      return readBinary(file);
    });
    button("Preview online").click();
    await vi.waitFor(() => expect(root.querySelector(".langscape-publish-spinner")).not.toBeNull());
    expect(root.querySelector(".langscape-publish-status")?.textContent).toContain("Packaging files");
    expect(root.querySelector(".langscape-publish-status")?.getAttribute("aria-busy")).toBe("true");
    release();
    await vi.waitFor(() => {
      expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")?.href)
        .toBe("https://preview.example/test");
    });
    expect(root.querySelector(".langscape-publish-spinner")).toBeNull();
    expect(root.querySelector(".langscape-publish-status")?.getAttribute("aria-busy")).toBe("false");
    modal.close();
  });

  it("shows building status with a spinner during chunked uploads and disables the animation for reduced motion", async () => {
    const { open } = setup();
    const { root, button, connect, modal } = open();
    request.mockResolvedValueOnce({ status: 200, json: { ...site, chunkSize: 100 } });
    await connect();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    request.mockImplementation(async ({ url, method }) => {
      if (url === `${origin}/api/uploads`) {
        return { status: 201, json: { uploadId: "up_1", chunkSize: 100 } };
      }
      if (method === "PUT") {
        const partNumber = Number(url.split("/").pop());
        return { status: 200, json: { partNumber, etag: `etag-${partNumber}` } };
      }
      if (url.endsWith("/complete")) {
        await gate;
        return { status: 200, json: { url: "https://preview.example/chunked" } };
      }
      throw new Error(`Unexpected ${method} ${url}`);
    });
    button("Preview online").click();
    await vi.waitFor(() => {
      expect(root.querySelector(".langscape-publish-status")?.textContent).toContain("Building the preview");
    });
    expect(root.querySelector(".langscape-publish-spinner")).not.toBeNull();
    expect(root.querySelector(".langscape-publish-status")?.getAttribute("aria-busy")).toBe("true");
    release();
    await vi.waitFor(() => {
      expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-status a")?.href)
        .toBe("https://preview.example/chunked");
    });
    expect(root.querySelector(".langscape-publish-spinner")).toBeNull();
    modal.close();

    const css = readFileSync(resolve(process.cwd(), "styles.css"), "utf8");
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.langscape-publish-spinner\s*\{[^}]*animation:\s*none/
    );
  });

  it("starts monthly/yearly Stripe Checkout, refreshes into Pro, and opens the billing portal", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      const { open } = setup();
      const freeSite: Site = {
        ...site,
        plan: "free",
        billing: {
          enabled: true,
          status: "",
          interval: "",
          periodEnd: 0,
          cancelAtPeriodEnd: false,
          hasCustomer: false,
        },
      };
      const paidSite: Site = {
        ...site,
        plan: "paid",
        canCustomSlug: true,
        limit: 1_073_741_824,
        maxFiles: 10_000,
        billing: {
          enabled: true,
          status: "active",
          interval: "year",
          periodEnd: Date.UTC(2027, 11, 23),
          cancelAtPeriodEnd: false,
          hasCustomer: true,
        },
      };

      request.mockResolvedValueOnce({ status: 200, json: freeSite });
      const { root, button, connect, modal } = open();
      await connect();

      // Start yearly checkout ($24/year)
      request.mockResolvedValueOnce({
        status: 200,
        json: { url: "https://checkout.stripe.com/c/pay/cs_test_yearly" },
      });
      button("Upgrade · $24/year (save 33%)").click();
      await vi.waitFor(() => {
        expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-billing-status a")?.href)
          .toBe("https://checkout.stripe.com/c/pay/cs_test_yearly");
      });
      const checkoutCall = request.mock.calls.find(([req]) => req.url === `${origin}/api/billing/checkout`)![0];
      expect(checkoutCall.method).toBe("POST");
      expect(JSON.parse(checkoutCall.body as string)).toEqual({ interval: "year" });
      expect(openSpy).toHaveBeenCalledWith(
        "https://checkout.stripe.com/c/pay/cs_test_yearly",
        "_blank",
        "noopener,noreferrer"
      );

      // Returning focus refreshes the site and unlocks Pro tier UI
      request.mockResolvedValueOnce({ status: 200, json: paidSite });
      window.dispatchEvent(new Event("focus"));
      await vi.waitFor(() => {
        expect(root.querySelector(".langscape-publish-plan.is-paid")?.textContent).toBe("Pro tier");
      });
      expect(root.querySelector(".langscape-publish-billing-meta")?.textContent).toContain("Pro · $24/year");
      expect(button("Manage subscription")).toBeDefined();

      // Open Stripe Customer Portal
      request.mockResolvedValueOnce({
        status: 200,
        json: { url: "https://billing.stripe.com/p/session/bps_test_1" },
      });
      button("Manage subscription").click();
      await vi.waitFor(() => {
        expect(root.querySelector<HTMLAnchorElement>(".langscape-publish-billing-status a")?.href)
          .toBe("https://billing.stripe.com/p/session/bps_test_1");
      });
      expect(request.mock.calls.some(([req]) => req.url === `${origin}/api/billing/portal` && req.method === "POST")).toBe(true);
      modal.close();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("hides upgrade checkout buttons when billing is not configured on the server", async () => {
    const { open } = setup();
    request.mockResolvedValueOnce({
      status: 200,
      json: {
        ...site,
        plan: "free",
        billing: {
          enabled: false,
          status: "",
          interval: "",
          periodEnd: 0,
          cancelAtPeriodEnd: false,
          hasCustomer: false,
        },
      },
    });
    const { root, button, connect, modal } = open();
    await connect();
    expect(button("Upgrade · $3/month")).toBeUndefined();
    expect(button("Upgrade · $24/year (save 33%)")).toBeUndefined();
    expect(root.querySelector(".langscape-publish-billing-status")?.textContent)
      .toContain("Pro checkout is not configured on this server yet.");
    expect(button("Refresh plan")).toBeDefined();
    modal.close();
  });

  it("completes Google/Discord OAuth via obsidian://langscape-auth and manages multi-vault Pro accounts", async () => {
    const { app, open } = setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      const code = "a".repeat(64);
      const sessionToken = `lsa_${"b".repeat(64)}`;
      const proAccount = {
        id: "acct_pro1",
        email: "conlanger@example.com",
        displayName: "Conlanger",
        providers: ["google"],
        plan: "paid",
        siteCount: 1,
        siteLimit: 10,
        billing: {
          enabled: true,
          status: "active",
          interval: "year",
          periodEnd: Date.UTC(2027, 5, 1),
          cancelAtPeriodEnd: false,
          hasCustomer: true,
        },
      };
      const existingSiteSummary = {
        slug: "proto-vault",
        url: "https://langscape.dev/sites/proto-vault/",
        title: "Proto Vault",
        published: true,
        listed: false,
        updated: 1_700_000_000_000,
      };

      // Open disconnected onboarding and click Sign in with Google
      const { root, button, modal } = open();
      button("Sign in with Google").click();
      expect(openSpy).toHaveBeenCalledWith(
        `${DEFAULT_PUBLISH_ORIGIN}/auth/google/start`,
        "_blank",
        "noopener,noreferrer"
      );

      // Untrusted origin in deep link is ignored without calling /api/auth/exchange
      const blocked = await handlePublishAuthProtocol(app, { code, origin: "https://evil.example" });
      expect(blocked).toBeNull();
      expect(request).not.toHaveBeenCalled();

      // Trusted obsidian://langscape-auth callback exchanges code and updates open panel
      request.mockResolvedValueOnce({
        status: 200,
        json: { sessionToken, account: proAccount, sites: [existingSiteSummary] },
      });
      const completed = await handlePublishAuthProtocol(app, { code, origin: DEFAULT_PUBLISH_ORIGIN });
      expect(completed?.account.displayName).toBe("Conlanger");
      expect(savedAccountSession(app, DEFAULT_PUBLISH_ORIGIN)).toBe(sessionToken);

      await vi.waitFor(() => {
        expect(root.textContent).toContain("1 / 10 vaults");
        expect(button("Create new site")).toBeDefined();
      });

      // Create a 2nd vault site under the 10-vault Pro quota
      const secondSite = {
        ...site,
        slug: "ls-second1",
        url: "https://langscape.dev/sites/ls-second1/",
        title: "Second Vault",
        plan: "paid" as const,
        canCustomSlug: true,
        limit: 1_073_741_824,
        linkedAccount: true,
        account: { ...proAccount, siteCount: 2 },
        billing: proAccount.billing,
      };
      request.mockResolvedValueOnce({
        status: 200,
        json: {
          site: secondSite,
          account: { ...proAccount, siteCount: 2 },
          sites: [existingSiteSummary, {
            slug: secondSite.slug,
            url: secondSite.url,
            title: secondSite.title,
            published: false,
            listed: false,
            updated: 1_700_000_001_000,
          }],
        },
      });
      button("Create new site").click();
      await vi.waitFor(() => {
        expect(root.querySelector(".langscape-publish-plan.is-paid")?.textContent).toBe("Pro tier");
        expect(root.textContent).toContain("Account vaults (2 / 10)");
      });
      // Account-mode sites do not expose a raw recovery token copy action
      expect(button("Copy recovery token")).toBeUndefined();
      // Missing Discord provider offers Link Discord
      expect(button("Link Discord")).toBeDefined();

      // Sign out returns to disconnected state and clears account session
      request.mockResolvedValueOnce({ status: 200, json: { ok: true } });
      button("Sign out").click();
      await vi.waitFor(() => {
        expect(button("Enable Free Publishing")).toBeDefined();
      });
      expect(savedAccountSession(app, DEFAULT_PUBLISH_ORIGIN)).toBeNull();
      modal.close();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("links an anonymous Free site to a signed-in account via pasted code and starts account checkout", async () => {
    const { open } = setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      const code = "c".repeat(64);
      const sessionToken = `lsa_${"d".repeat(64)}`;
      const freeAccount = {
        id: "acct_free1",
        email: "free@example.com",
        displayName: "Free User",
        providers: ["discord"],
        plan: "free",
        siteCount: 0,
        siteLimit: 1,
        billing: {
          enabled: true,
          status: "",
          interval: "",
          periodEnd: 0,
          cancelAtPeriodEnd: false,
          hasCustomer: false,
        },
      };
      const anonSite = {
        ...site,
        plan: "free" as const,
        linkedAccount: false,
        authProviders: { google: true, discord: true },
        billing: freeAccount.billing,
      };

      request.mockResolvedValueOnce({ status: 200, json: anonSite });
      const { root, button, input, connect, modal } = open();
      await connect();

      // Paste one-time code fallback inside Settings
      recordAuthStartOrigin(origin);
      button("Paste sign-in code").click();
      input("auth-code").value = code;
      request.mockResolvedValueOnce({
        status: 200,
        json: { sessionToken, account: freeAccount, sites: [] },
      });
      button("Complete sign-in").click();
      await vi.waitFor(() => {
        expect(button("Link this site to my account")).toBeDefined();
      });

      // Link current anonymous site to the signed-in account
      const linkedSite = { ...anonSite, linkedAccount: true, account: { ...freeAccount, siteCount: 1 } };
      request
        .mockResolvedValueOnce({
          status: 200,
          json: {
            site: linkedSite,
            account: { ...freeAccount, siteCount: 1 },
            sites: [{ slug: site.slug, url: site.url, title: site.title, published: true, listed: true, updated: 1 }],
          },
        })
        .mockResolvedValueOnce({ status: 200, json: linkedSite });
      button("Link this site to my account").click();
      await vi.waitFor(() => {
        expect(root.textContent).toContain("Account vaults (1 / 1)");
      });

      // Upgrading while signed in uses account-level checkout
      request.mockResolvedValueOnce({ status: 200, json: { url: "https://checkout.stripe.com/c/pay/cs_acct_1" } });
      button("Upgrade · $3/month").click();
      await vi.waitFor(() => {
        expect(request.mock.calls.some(([req]) => req.url === `${origin}/api/account/billing/checkout`)).toBe(true);
      });
      modal.close();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("validates one-time auth code format before calling /api/auth/exchange", async () => {
    const { app } = setup();
    await expect(exchangeAuthCode(app, DEFAULT_PUBLISH_ORIGIN, "not-a-valid-code")).rejects.toThrow(
      "Enter a valid 64-character sign-in code from your browser."
    );
    expect(request).not.toHaveBeenCalled();
  });
});
