// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strToU8, unzipSync } from "fflate";
import type { RequestUrlParam, TFile } from "obsidian";
import type { FontRecord } from "../../src/fonts/css";
import { DEFAULT_SETTINGS } from "../../src/settings";
import { LangscapeSettingTab } from "../../src/settings-ui";
import {
  DEFAULT_PUBLISH_ORIGIN,
  claimPublisher,
  connectPublisher,
  disconnectPublisher,
  metadataHeader,
  publishingOrigin,
  savedEndpoint,
  type Site,
  type UploadProgress,
} from "../../src/quartz/publish-client";
import { PublishModal } from "../../src/quartz/publish-modal";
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
  const open = () => {
    const modal = new PublishModal(app, [font], "left");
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
    return { root, input, button, connect, addExclusion, modal };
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
    await expect(client.upload("preview", new Uint8Array(4), site)).rejects.toThrow(/3-byte/);
    for (const invalid of [{ title: " " }, { title: "x".repeat(81) }, { description: "x".repeat(401) },
      { tags: Array(9).fill("a") }, { tags: ["a".repeat(31)] }, { folders: ["/"] },
      { folders: Array(13).fill("Words") }, { folders: ["a".repeat(161)] },
      { folders: Array.from({ length: 12 }, (_, i) => `${i}${"字".repeat(120)}`) }]) {
      expect(() => metadataHeader({ ...site, listed: true, ...invalid })).toThrow();
    }
    expect(request).toHaveBeenCalledTimes(1);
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
  it("defaults to all files, excludes picked entries, previews, publishes and confirms deletion", async () => {
    const { app, open, local } = setup();
    const { root, input, button, connect, addExclusion, modal } = open();
    expect(input("endpoint").value).toBe(DEFAULT_PUBLISH_ORIGIN);
    expect(input("invite").type).toBe("password");
    expect(request).not.toHaveBeenCalled();
    await connect();
    expect(input("only")).toBeNull();
    expect(input("include")).toBeNull();
    expect(input("exclude")).toBeNull();
    expect(input("font")).toBeNull();
    expect(input("view")).toBeNull();
    expect(root.querySelector("ul")).toBeNull();
    expect(root.querySelector(".langscape-publish-info")?.textContent).toContain("Files: 8");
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
    expect(confirm.mock.calls[0][1].body).toContain((preview.body as ArrayBuffer).byteLength.toLocaleString());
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
    const { root, input, button, modal } = open();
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

    button("Disconnect").click();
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
    await connect();
    const before = root.querySelector(".langscape-publish-info")?.textContent ?? "";
    await app.vault.create("New.md", "New note");
    button("Rescan").click();
    await vi.waitFor(() => {
      expect(root.querySelector(".langscape-publish-info")?.textContent).not.toBe(before);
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
    await vi.waitFor(() => expect(root.textContent).toContain("100-byte"));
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

  it("locks theme customization on free sites and bundles paid preset, colors, vault background, custom CSS, watermark, and custom slug", async () => {
    const { app, open } = setup();
    await app.vault.create("Media/parchment.png", "PNGDATA");

    // Free plan locks customization and never bundles langscape-theme.json
    const freeModal = open();
    await freeModal.connect();
    expect(freeModal.root.querySelector(".langscape-publish-plan")?.textContent).toBe("Free tier");
    expect(freeModal.root.querySelector(".langscape-theme-locked")).not.toBeNull();
    expect(freeModal.root.querySelector('[name="themePreset"]')).toBeNull();
    freeModal.modal.close();

    // Paid plan enables presets, accent color, vault background image, custom CSS, watermark toggle, and custom slug
    const paidSite: Site = {
      ...site,
      plan: "paid",
      canCustomSlug: true,
      limit: 1_073_741_824,
      maxFiles: 10_000,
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
    expect(paidModal.root.querySelector(".langscape-publish-quota")?.textContent).toContain("1 GB");
    expect(paidModal.input("slug").value).toBe("atlas");
    expect(paidModal.input("themePreset", "vellum-codex").checked).toBe(true);
    expect(paidModal.input("accentEnabled").checked).toBe(true);
    expect(paidModal.input("accentColor").value).toBe("#7c2d12");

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
    paidModal.input("themePreset", "celestial-observatory").click();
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
});
