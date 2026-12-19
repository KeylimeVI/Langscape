// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strToU8, unzipSync } from "fflate";
import type { RequestUrlParam, TFile } from "obsidian";
import type { FontRecord } from "../../src/fonts/css";
import { connectPublisher, metadataHeader, publishingOrigin, type Site } from "../../src/quartz/publish-client";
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
  const note = "---\npublish: true\n---\nA note";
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
    const connect = async () => {
      if (!input("endpoint").value) {
        input("endpoint").value = origin;
        input("invite").value = token;
      }
      button("Connect").click();
      await vi.waitFor(() => expect(input("title")).not.toBeNull());
    };
    return { root, input, button, connect, modal };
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
    await connectPublisher(app, origin, token);
    expect(secrets.size).toBe(1);
    local.set("langscape-publish-origin", "https://other.example");
    await expect(connectPublisher(app, "https://other.example", "")).rejects.toThrow(/invite token/);
    await expect(connectPublisher(app, "https://host.example:4433", "")).rejects.toThrow(/invite token/);
    expect(request).toHaveBeenCalledTimes(1);
    request.mockResolvedValueOnce({ status: 403, json: { error: "Invalid invitation" } });
    await expect(connectPublisher(app, origin, "bad")).rejects.toThrow("Invalid invitation");
    await connectPublisher(app, origin, "");
    expect(request.mock.calls[2][0].headers?.Authorization).toBe(`Bearer ${token}`);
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
});

describe("Publishing from Obsidian", () => {
  it("reviews the exact selection, previews, publishes, updates visibility and confirms deletion", async () => {
    const { open, local } = setup();
    const { root, input, button, connect, modal } = open();
    expect(input("endpoint").value).toBe("");
    expect(input("invite").type).toBe("password");
    expect(request).not.toHaveBeenCalled();
    await connect();
    expect(input("font").checked).toBe(false);
    expect(input("listed").checked).toBe(false);
    input("only").click();
    expect(button("Publish").disabled).toBe(true);
    input("include", "Language").click();
    input("exclude", "Language/Hidden").click();
    input("font").click();
    input("listed").click();
    expect([...root.querySelectorAll<HTMLInputElement>("[name=highlight]")].map((box) => box.value))
      .toEqual(["Language", "Language/Words"]);
    expect(root.querySelector("[name=highlight]:checked")).toBeNull();
    input("highlight", "Language/Words").click();
    input("description").value = "A language directory";
    input("tags").value = "IPA, test, IPA";
    input("title").value = "ᚠ · Atlas";
    const files = root.querySelector("ul")!.textContent;
    expect(files).toContain("Audio/clip.webm");
    expect(files).toContain("Fonts/Atlas.ttf");
    expect(files).not.toMatch(/Home|Private|Hidden/);
    button("Preview online").click();
    await vi.waitFor(() => expect(root.querySelector("a")?.href).toBe("https://preview.example/test"));
    const preview = request.mock.calls[1][0];
    expect(preview).toMatchObject({ method: "POST", url: `${origin}/api/preview`, contentType: "application/zip" });
    const archive = unzipSync(new Uint8Array(preview.body as ArrayBuffer));
    expect(Object.keys(archive).sort()).toEqual(["content/Audio/clip.webm", "content/Language/Words/Test.md",
      "content/index.md", "langscape-fonts/Fonts/Atlas.ttf", "langscape.json"]);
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
    const reopened = open();
    expect(reopened.input("endpoint").value).toBe(origin);
    expect(reopened.input("invite").value).toBe("");
    await reopened.connect();
    expect(reopened.input("include", "Language").checked).toBe(true);
    expect(reopened.input("exclude", "Language/Hidden").checked).toBe(true);
    expect(reopened.input("font").checked).toBe(true);
  });

  it("cancels previews without sending files and lets an existing site unpublish with no selected notes", async () => {
    const { open } = setup();
    const { root, input, button, connect } = open();
    request.mockResolvedValueOnce({ status: 200, json: { ...site, published: true, listed: true, folders: ["Language"] } });
    await connect();
    expect(input("listed").checked).toBe(true);
    expect(input("highlight", "Language").checked).toBe(true);
    confirm.mockResolvedValueOnce(false);
    button("Preview online").click();
    await vi.waitFor(() => expect(root.querySelector("fieldset")!.disabled).toBe(false));
    expect(confirm.mock.calls[0][1].body).toContain("30 minutes");
    expect(request).toHaveBeenCalledTimes(1);
    input("only").click();
    expect(button("Update site").disabled).toBe(true);
    button("Unpublish").click();
    await vi.waitFor(() => expect(button("Publish")).toBeDefined());
    expect(request.mock.calls[1][0].method).toBe("DELETE");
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

  it("allows opting in .base, .phonstats, and .lash views and remembers view choices across sessions", async () => {
    const { app, open } = setup();
    await app.vault.create("Dictionary.base", "views:\n  - type: table\n    name: Words\n");
    await app.vault.create("Stats/Velari.phonstats", '{"inputs":[{"kind":"text","value":"aba"}]}');
    await app.vault.create("Scripts/Evolve.lash", '"apa" > print\n');
    const { input, button, connect, modal } = open();
    await connect();
    expect(input("view", "Dictionary.base").checked).toBe(false);
    input("view", "Dictionary.base").click();
    input("view", "Stats/Velari.phonstats").click();
    button("Publish").click();
    await vi.waitFor(() => expect(button("Update site")).toBeDefined());
    const archive = unzipSync(new Uint8Array(request.mock.calls[1][0].body as ArrayBuffer));
    expect(archive["content/Dictionary.base"]).toBeDefined();
    expect(archive["content/Stats/Velari.phonstats"]).toBeDefined();
    expect(archive["content/Scripts/Evolve.lash"]).toBeUndefined();
    modal.close();
    const reopened = open();
    await reopened.connect();
    expect(reopened.input("view", "Dictionary.base").checked).toBe(true);
    expect(reopened.input("view", "Stats/Velari.phonstats").checked).toBe(true);
    expect(reopened.input("view", "Scripts/Evolve.lash").checked).toBe(false);
  });

  it("locks theme customization on free sites and bundles paid preset, colors, vault background, custom CSS, and watermark option", async () => {
    const { app, open } = setup();
    await app.vault.create("Media/parchment.png", "PNGDATA");

    // Free plan locks customization and never bundles langscape-theme.json
    const freeModal = open();
    await freeModal.connect();
    expect(freeModal.root.querySelector(".langscape-publish-plan")?.textContent).toBe("Free tier");
    expect(freeModal.root.querySelector(".langscape-theme-locked")).not.toBeNull();
    expect(freeModal.root.querySelector('[name="themePreset"]')).toBeNull();
    freeModal.modal.close();

    // Paid plan enables presets, accent color, vault background image, custom CSS, and watermark toggle
    request.mockResolvedValueOnce({
      status: 200,
      json: {
        ...site,
        plan: "paid",
        theme: {
          preset: "vellum-codex",
          accentColor: "#7c2d12",
          backgroundColor: "",
          backgroundImage: "",
          customCss: "",
          hideWatermark: false,
        },
      },
    });
    const paidModal = open();
    await paidModal.connect();
    expect(paidModal.root.querySelector(".langscape-publish-plan.is-paid")?.textContent).toBe("Pro tier");
    expect(paidModal.input("themePreset", "vellum-codex").checked).toBe(true);
    expect(paidModal.input("accentEnabled").checked).toBe(true);
    expect(paidModal.input("accentColor").value).toBe("#7c2d12");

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

    expect(paidModal.root.querySelector("ul")!.textContent).toContain("Media/parchment.png");
    paidModal.button("Publish").click();
    await vi.waitFor(() => expect(paidModal.button("Update site")).toBeDefined());

    const archive = unzipSync(new Uint8Array(request.mock.calls[2][0].body as ArrayBuffer));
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
});
