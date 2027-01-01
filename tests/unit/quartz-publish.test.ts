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
  clearAccountSession,
  connectAccountSite,
  createWebHandoffUrl,
  disconnectPublisher,
  exchangeAuthCode,
  exchangeWebHandoffCode,
  hasSavedConnection,
  metadataHeader,
  publishSettingsUrl,
  publishingOrigin,
  saveAccountSession,
  savedAccountSession,
  savedAccountSiteSlug,
  savedEndpoint,
  type AccountSummary,
  type Site,
  type UploadProgress,
} from "../../src/quartz/publish-client";
import { handlePublishAuthProtocol, recordAuthStartOrigin } from "../../src/quartz/auth-bridge";
import type { LocalPreview } from "../../src/quartz/local-preview";
import { PublishModal } from "../../src/quartz/publish-modal";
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
const sessionToken = `lsa_${"a".repeat(64)}`;
const account: AccountSummary = {
  id: "acct_1",
  email: "user@example.com",
  displayName: "User",
  providers: ["google"],
  plan: "free",
  siteCount: 1,
  siteLimit: 1,
};
const site: Site = {
  slug: "atlas", url: "https://atlas.example/", published: false, limit: 10_000_000, title: "Atlas",
  description: "", tags: [], listed: false, account,
};
const accountSites = [
  { slug: "atlas", url: "https://atlas.example/", title: "Atlas", published: true, listed: true, updated: 1 },
];
const font: FontRecord = {
  id: "atlas", source: "vault", path: "Fonts/Atlas.ttf", family: "Atlas", displayName: "Atlas",
  nickname: "at", className: "atlas", direction: "vertical-rl", loadStatus: "loaded",
};

const openModals: PublishModal[] = [];

function setup() {
  const note = "A note";
  const { app, api, values } = vault({
    "Home.md": note, "Language/Words/Test.md": `${note} ![[Audio/clip.webm]]`,
    "Language/Hidden/Draft.md": note, "Private.md": "private", "Audio/clip.webm": "clip",
    "Fonts/Atlas.ttf": "font", "Assets/backdrop.png": "png-bytes",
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
    openModals.push(modal);
    const root = modal.contentEl;
    document.body.appendChild(root);
    modal.open();
    const button = (text: string) => [...root.querySelectorAll("button")].find((el) => el.textContent === text)!;
    return { root, button, modal };
  };
  return { app, api, values, local, secrets, open };
}

beforeEach(() => {
  request.mockReset().mockImplementation(async ({ url, method }) => ({
    status: 200,
    json: method === "GET" ? { ...site } : method === "DELETE" ? { ok: true } :
      { url: url.endsWith("preview") ? "https://preview.example/test" : site.url },
  }));
  confirm.mockReset().mockResolvedValue(true);
});
afterEach(() => {
  while (openModals.length) openModals.pop()!.close();
  document.body.replaceChildren();
});

describe("Publishing client", () => {
  it("allows HTTPS origins and local development only", () => {
    expect(publishingOrigin("https://HOST.example:443/")).toBe(origin);
    expect(publishingOrigin("http://localhost:8787")).toBe("http://localhost:8787");
    for (const unsafe of ["", "http://host.example", "http://localhost.example", "https://me@host.example",
      "https://host.example/foo", `${origin}?x`, `${origin}#x`, "data:text/plain,hello"]) {
      expect(() => publishingOrigin(unsafe)).toThrow(/HTTPS/);
    }
  });

  it("binds a saved account session to its origin and ignores legacy site tokens", async () => {
    const { app, local, secrets } = setup();
    expect(savedEndpoint(app)).toBe(DEFAULT_PUBLISH_ORIGIN);
    // Legacy token-only SecretStorage entry is ignored
    secrets.set("langscape-publisher", JSON.stringify({ endpoint: origin, token: "f".repeat(64) }));
    expect(hasSavedConnection(app, origin)).toBe(false);
    expect(savedAccountSiteSlug(app, origin)).toBeNull();

    saveAccountSession(app, origin, sessionToken);
    await connectAccountSite(app, origin, "atlas");
    expect(savedEndpoint(app)).toBe(origin);
    expect(hasSavedConnection(app, origin)).toBe(true);
    local.set("langscape-publish-origin", "https://other.example");
    await expect(connectAccountSite(app, "https://other.example", "atlas")).rejects.toThrow(/Sign in/);
    await expect(connectAccountSite(app, "https://host.example:4433", "atlas")).rejects.toThrow(/Sign in/);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0].headers?.Authorization).toBe(`Bearer ${sessionToken}`);
    expect(request.mock.calls[0][0].headers?.["X-Langscape-Site"]).toBe("atlas");
    disconnectPublisher(app);
    clearAccountSession(app);
    expect(savedEndpoint(app)).toBe("https://other.example");
  });

  it("rejects redirects, unsafe response links and errors containing the session token", async () => {
    const { app } = setup();
    saveAccountSession(app, origin, sessionToken);
    request.mockResolvedValueOnce({ status: 307, json: {} });
    await expect(connectAccountSite(app, origin, "atlas")).rejects.toThrow(/307/);
    request.mockResolvedValueOnce({ status: 200, json: { ...site, url: "javascript:alert(1)" } });
    await expect(connectAccountSite(app, origin, "atlas")).rejects.toThrow(/unexpected response/);
    request.mockResolvedValueOnce({ status: 400, json: { error: `Session ${sessionToken}` } });
    await expect(connectAccountSite(app, origin, "atlas")).rejects.toThrow(/HTTP 400/);
  });

  it("checks encoded header and ZIP limits before sending a request", async () => {
    const { app } = setup();
    saveAccountSession(app, origin, sessionToken);
    request.mockResolvedValueOnce({
      status: 200,
      json: {
        ...site,
        limit: 3,
        folders: ["Legacy/Folder"],
        include: ["Language/"],
        hasSource: true,
        bannerUrl: "https://cdn.example/banner.png",
        starCount: 7,
        account: { ...account, proGrantedUntil: 1_900_000_000_000 },
      },
    });
    const client = await connectAccountSite(app, origin, "atlas");
    expect((client.site as Site & { folders?: string[] }).folders).toBeUndefined();
    expect(client.site.include).toEqual(["Language/"]);
    expect(client.site.hasSource).toBe(true);
    expect(client.site.bannerUrl).toBe("https://cdn.example/banner.png");
    expect(client.site.starCount).toBe(7);
    expect(client.site.account?.proGrantedUntil).toBe(1_900_000_000_000);

    await expect(client.upload("preview", new Uint8Array(4), site)).rejects.toThrow(/3 B/);
    for (const invalid of [{ title: " " }, { title: "x".repeat(81) }, { description: "x".repeat(401) },
      { tags: Array(9).fill("a") }, { tags: ["a".repeat(31)] }]) {
      expect(() => metadataHeader({ ...site, listed: true, ...invalid })).toThrow();
    }
    const encoded = metadataHeader({
      title: "Atlas",
      description: "Desc",
      tags: ["conlang"],
      listed: true,
      ...({ folders: ["Legacy/Folder"] } as object),
    });
    expect(JSON.parse(decodeURIComponent(encoded))).toEqual({
      title: "Atlas",
      description: "Desc",
      tags: ["conlang"],
      listed: true,
    });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("formats publish sizes with compact units", () => {
    expect(formatBytes(999)).toBe("999 B");
    expect(formatBytes(10_000_000)).toBe("10 MB");
    expect(formatBytes(1_500_000)).toBe("1.5 MB");
    expect(formatBytes(1_000_000_000)).toBe("1 GB");
    expect(formatBytes(1_073_741_824)).toBe("1.07 GB");
  });

  it("renames a Paid custom slug via PATCH /api/site", async () => {
    const { app } = setup();
    saveAccountSession(app, origin, sessionToken);
    const paidSite: Site = {
      ...site,
      plan: "paid",
      canCustomSlug: true,
      limit: 1_073_741_824,
      maxFiles: 10_000,
    };
    request.mockResolvedValueOnce({ status: 200, json: paidSite });
    const client = await connectAccountSite(app, origin, "atlas");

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
    expect(savedAccountSiteSlug(app, origin)).toBe("velari-grammar");
  });

  it("supports Paid tier > 10 MB limits and chunked R2 uploads when payload exceeds chunkSize", async () => {
    const { app } = setup();
    saveAccountSession(app, origin, sessionToken);
    const paidSite: Site = {
      ...site,
      plan: "paid",
      limit: 1_073_741_824,
      chunkSize: 100,
      maxFiles: 10_000,
    };
    request.mockResolvedValueOnce({ status: 200, json: paidSite });
    const client = await connectAccountSite(app, origin, "atlas");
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

  it("builds publish settings URLs, exchanges account web handoff codes, and rejects legacy site-mode handoffs", async () => {
    const { app } = setup();
    expect(publishSettingsUrl()).toBe(`${DEFAULT_PUBLISH_ORIGIN}/publish`);
    expect(publishSettingsUrl(`${origin}/`)).toBe(`${origin}/publish`);

    // Disconnected createWebHandoffUrl falls back directly to /publish without network calls
    await expect(createWebHandoffUrl(app, origin)).resolves.toBe(`${origin}/publish`);
    expect(request).not.toHaveBeenCalled();

    // Account-mode handoff exchange stores session + chosen site slug
    const handoffCode = "a".repeat(64);
    const handoffSession = `lsa_${"b".repeat(64)}`;
    request.mockResolvedValueOnce({
      status: 200,
      json: {
        mode: "account",
        slug: "proto-vault",
        sessionToken: handoffSession,
        account: {
          id: "acct_1",
          email: "user@example.com",
          displayName: "User",
          providers: ["google"],
          plan: "paid",
          siteCount: 1,
          siteLimit: 10,
          billing: { enabled: true, status: "active", interval: "month", periodEnd: 0, cancelAtPeriodEnd: false, hasCustomer: true },
        },
        sites: [{ slug: "proto-vault", url: "https://langscape.dev/sites/proto-vault/", title: "Proto", published: true, listed: false, updated: 1 }],
      },
    });
    const acctRes = await exchangeWebHandoffCode(app, origin, handoffCode);
    expect(acctRes.mode).toBe("account");
    expect(savedAccountSession(app, origin)).toBe(handoffSession);
    expect(savedAccountSiteSlug(app, origin)).toBe("proto-vault");

    // Legacy site-mode handoff payload is rejected
    const siteToken = "c".repeat(64);
    request.mockResolvedValueOnce({
      status: 200,
      json: { mode: "site", siteToken, site },
    });
    await expect(exchangeWebHandoffCode(app, origin, "d".repeat(64))).rejects.toThrow(/unexpected response/);
  });
});

describe("Compact Publish panel in Obsidian", () => {
  it("shows only status, Publish settings button, and disabled Update button when disconnected", async () => {
    const { open } = setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      const { root, button, modal } = open();
      expect(root.querySelectorAll("button").length).toBe(2);
      expect(button("Publish settings")).toBeDefined();
      expect(button("Update")).toBeDefined();
      expect(button("Update").disabled).toBe(true);
      expect(root.querySelector("a.langscape-publish-compact-link")).toBeNull();
      expect(root.textContent).toContain("No site connected yet");

      button("Publish settings").click();
      await vi.waitFor(() => {
        expect(openSpy).toHaveBeenCalledWith(
          `${DEFAULT_PUBLISH_ORIGIN}/publish`,
          "_blank",
          "noopener,noreferrer"
        );
      });
      modal.close();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("allows local desktop previews without signing in or contacting any publishing server", async () => {
    const { app, open } = setup();
    await app.vault.adapter.write(".langscape/publish.json", JSON.stringify({
      title: "Offline Grammar",
      exclude: ["Language/Hidden"],
      homepage: "Home.md",
      showProperties: false,
    }));
    const launch = vi.fn().mockResolvedValue("http://127.0.0.1:45678/preview/11111111-2222-3333-4444-555555555555/");
    const localPreview = { launch, stop: vi.fn() } as unknown as LocalPreview;
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      const { root, button, modal } = open(localPreview);
      expect([...root.querySelectorAll("button")].map((b) => b.textContent)).toEqual([
        "Publish settings",
        "Preview",
        "Update",
      ]);
      expect(button("Preview").disabled).toBe(false);
      expect(button("Update").disabled).toBe(true);

      button("Preview").click();
      await vi.waitFor(() => {
        expect(launch).toHaveBeenCalledTimes(1);
        expect(openSpy).toHaveBeenCalledWith(
          "http://127.0.0.1:45678/preview/11111111-2222-3333-4444-555555555555/",
          "_blank",
          "noopener,noreferrer"
        );
      });

      const [zipBytes, title, tier] = launch.mock.calls[0];
      expect(title).toBe("Offline Grammar");
      expect(tier).toBe("free");
      const files = unzipSync(zipBytes);
      expect(files["content/Home.md"]).toBeDefined();
      expect(files["content/Language/Hidden/Draft.md"]).toBeUndefined();
      expect(JSON.parse(new TextDecoder().decode(files["langscape.json"]))).toMatchObject({
        homepage: "Home.md",
        showProperties: false,
      });
      expect(root.textContent).toContain("Preview ready:");
      expect(request).not.toHaveBeenCalled();
      modal.close();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("shows the published site link, opens authenticated web handoff with vault manifest, and updates using server settings", async () => {
    const { app, local, secrets, open } = setup();
    await app.vault.create("Scripts/Shift.lsc", "lenition:\n  p => b\n");
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      local.set("langscape-publish-origin", origin);
      secrets.set("langscape-account", JSON.stringify({ endpoint: origin, sessionToken }));
      secrets.set("langscape-publisher", JSON.stringify({ endpoint: origin, slug: "atlas" }));

      const serverSite: Site = {
        ...site,
        published: true,
        plan: "paid",
        title: "Atreides Grammar",
        description: "Conlang atlas",
        tags: ["conlang"],
        listed: true,
        homepage: "Home.md",
        showProperties: false,
        exclude: ["Language/Hidden", "Private.md"],
        settingsUpdated: 1_700_000_000_000,
        theme: {
          preset: "atreides",
          accentColor: "#c4b08b",
          backgroundColor: "",
          backgroundImage: "Assets/backdrop.png",
          customCss: "h1 { letter-spacing: 0.04em; }",
          hideWatermark: true,
          defaultMode: "dark",
        },
      };

      request
        .mockResolvedValueOnce({ status: 200, json: { account, sites: accountSites } })
        .mockResolvedValueOnce({ status: 200, json: serverSite });
      const { root, button, modal } = open();

      await vi.waitFor(() => {
        const link = root.querySelector<HTMLAnchorElement>("a.langscape-publish-compact-link");
        expect(link?.href).toBe(site.url);
        expect(button("Update").disabled).toBe(false);
      });
      expect(root.querySelectorAll("button").length).toBe(2);

      // Clicking Publish settings creates a web handoff with the current vault manifest
      request.mockResolvedValueOnce({
        status: 200,
        json: { url: `${origin}/publish?handoff=${"e".repeat(64)}` },
      });
      button("Publish settings").click();
      await vi.waitFor(() => {
        expect(openSpy).toHaveBeenCalledWith(
          `${origin}/publish?handoff=${"e".repeat(64)}`,
          "_blank",
          "noopener,noreferrer"
        );
      });
      const handoffCall = request.mock.calls[2][0];
      expect(handoffCall.url).toBe(`${origin}/api/web/handoff`);
      const handoffBody = JSON.parse(String(handoffCall.body));
      expect(handoffBody.vaultManifest.notes).toContain("Home.md");
      expect(handoffBody.vaultManifest.views).toEqual(["Scripts/Shift.lsc"]);
      expect(handoffBody.vaultManifest.folders).toContain("Language/Words");
      expect(handoffBody.vaultManifest.images).toContain("Assets/backdrop.png");

      // Clicking Update refreshes site settings, syncs manifest, packages with server settings, and publishes
      request
        .mockResolvedValueOnce({ status: 200, json: serverSite })
        .mockResolvedValueOnce({ status: 200, json: { ok: true } })
        .mockResolvedValueOnce({ status: 200, json: { url: "https://atlas.example/updated/" } });

      button("Update").click();
      await vi.waitFor(() => {
        expect(root.querySelector<HTMLAnchorElement>("a.langscape-publish-compact-link")?.href)
          .toBe("https://atlas.example/updated/");
      });

      const manifestCall = request.mock.calls[4][0];
      expect(manifestCall.url).toBe(`${origin}/api/site/manifest`);
      expect(manifestCall.method).toBe("PUT");
      expect(JSON.parse(String(manifestCall.body)).views).toEqual(["Scripts/Shift.lsc"]);

      const publishCall = request.mock.calls[5][0];
      expect(publishCall.url).toBe(`${origin}/api/publish`);
      const files = unzipSync(new Uint8Array(publishCall.body as ArrayBuffer));
      expect(files["content/Home.md"]).toBeDefined();
      expect(files["content/Language/Words/Test.md"]).toBeDefined();
      expect(files["content/Language/Hidden/Draft.md"]).toBeUndefined();
      expect(files["content/Private.md"]).toBeUndefined();
      expect(files["langscape-theme/bg.png"]).toBeDefined();
      expect(JSON.parse(new TextDecoder().decode(files["langscape-theme.json"]))).toMatchObject({
        preset: "atreides",
        defaultMode: "dark",
      });
      expect(JSON.parse(new TextDecoder().decode(files["langscape.json"]))).toMatchObject({
        homepage: "Home.md",
        showProperties: false,
      });

      const sentMeta = JSON.parse(
        decodeURIComponent(publishCall.headers!["X-Langscape-Metadata"])
      );
      expect(sentMeta).toEqual({
        title: "Atreides Grammar",
        description: "Conlang atlas",
        tags: ["conlang"],
        listed: true,
      });

      modal.close();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("falls back to legacy .langscape/publish.json when web settings have not been saved yet", async () => {
    const { app, local, secrets, open } = setup();
    local.set("langscape-publish-origin", origin);
    secrets.set("langscape-account", JSON.stringify({ endpoint: origin, sessionToken }));
    secrets.set("langscape-publisher", JSON.stringify({ endpoint: origin, slug: "atlas" }));
    await app.vault.adapter.write(".langscape/publish.json", JSON.stringify({
      title: "Legacy Title",
      exclude: ["Language/Hidden"],
      homepage: "Home.md",
      showProperties: false,
    }));

    const unconfiguredSite: Site = { ...site, title: "", settingsUpdated: 0 };
    request
      .mockResolvedValueOnce({ status: 200, json: { account, sites: accountSites } })
      .mockResolvedValueOnce({ status: 200, json: unconfiguredSite })
      .mockResolvedValueOnce({ status: 200, json: unconfiguredSite })
      .mockResolvedValueOnce({ status: 200, json: { ok: true } })
      .mockResolvedValueOnce({ status: 200, json: { url: site.url } });

    const { root, button, modal } = open();
    await vi.waitFor(() => expect(button("Update").disabled).toBe(false));
    button("Update").click();
    await vi.waitFor(() => expect(root.textContent).toContain("Published site updated."));

    const publishCall = request.mock.calls[4][0];
    const files = unzipSync(new Uint8Array(publishCall.body as ArrayBuffer));
    expect(files["content/Language/Hidden/Draft.md"]).toBeUndefined();
    expect(JSON.parse(new TextDecoder().decode(files["langscape.json"]))).toMatchObject({
      homepage: "Home.md",
      showProperties: false,
    });
    modal.close();
  });

  it("switches between multiple sites in the same vault and uploads only the active site's visible files", async () => {
    const { app, local, secrets, open } = setup();
    await app.vault.create("ConlangA/word.md", "A ![[Audio/clip.webm]]");
    await app.vault.create("ConlangB/other.md", "B");
    await app.vault.create("Audio/unused.mp3", "unused");
    await app.vault.create("Scripts/shift.lsc", "p => b");
    const origCache = app.metadataCache.getFileCache;
    app.metadataCache.getFileCache = (file: TFile) => file.path === "ConlangA/word.md"
      ? { frontmatter: { publish: true }, embeds: [{ link: "Audio/clip.webm" }] as never }
      : origCache(file);

    local.set("langscape-publish-origin", origin);
    secrets.set("langscape-account", JSON.stringify({ endpoint: origin, sessionToken }));
    secrets.set("langscape-publisher", JSON.stringify({ endpoint: origin, slug: "conlang-a" }));

    const paidAccount: AccountSummary = { ...account, plan: "paid", siteCount: 2, siteLimit: 10 };
    const sitesList = [
      { slug: "conlang-a", url: "https://langscape.example/sites/conlang-a/", title: "Conlang A", published: true, listed: false, updated: 1 },
      { slug: "conlang-b", url: "https://langscape.example/sites/conlang-b/", title: "Conlang B", published: false, listed: false, updated: 2 },
    ];
    const siteA: Site = {
      ...site,
      slug: "conlang-a",
      url: sitesList[0].url,
      title: "Conlang A",
      published: true,
      plan: "paid",
      include: ["ConlangA/"],
      exclude: [],
      settingsUpdated: 1_700_000_000_000,
      account: paidAccount,
    };
    const siteB: Site = {
      ...site,
      slug: "conlang-b",
      url: sitesList[1].url,
      title: "Conlang B",
      published: false,
      plan: "paid",
      include: ["ConlangB/"],
      exclude: [],
      settingsUpdated: 1_700_000_000_000,
      account: paidAccount,
    };

    request
      .mockResolvedValueOnce({ status: 200, json: { account: paidAccount, sites: sitesList } })
      .mockResolvedValueOnce({ status: 200, json: siteA });

    const { root, button, modal } = open();
    await vi.waitFor(() => {
      const select = root.querySelector<HTMLSelectElement>("select.langscape-publish-compact-select");
      expect(select).not.toBeNull();
      expect(select?.value).toBe("conlang-a");
      expect([...select!.options].map((o) => o.textContent)).toEqual([
        "Conlang A (/sites/conlang-a)",
        "Conlang B (/sites/conlang-b)",
      ]);
    });

    // Switch active site to conlang-b
    request.mockResolvedValueOnce({ status: 200, json: siteB });
    const select = root.querySelector<HTMLSelectElement>("select.langscape-publish-compact-select")!;
    select.value = "conlang-b";
    select.dispatchEvent(new Event("change"));
    await vi.waitFor(() => {
      expect(savedAccountSiteSlug(app, origin)).toBe("conlang-b");
      expect(root.querySelector<HTMLAnchorElement>("a.langscape-publish-compact-link")?.href)
        .toBe(siteB.url);
    });

    // Publish conlang-b: only ConlangB/other.md + registered vault font, manifest includes views
    request
      .mockResolvedValueOnce({ status: 200, json: siteB })
      .mockResolvedValueOnce({ status: 200, json: { ok: true } })
      .mockResolvedValueOnce({ status: 200, json: { url: siteB.url } });
    button("Update").click();
    await vi.waitFor(() => expect(root.textContent).toContain("Published site updated."));

    const manifestB = request.mock.calls[4][0];
    expect(manifestB.headers?.["X-Langscape-Site"]).toBe("conlang-b");
    expect(JSON.parse(String(manifestB.body)).views).toEqual(["Scripts/shift.lsc"]);

    const publishB = request.mock.calls[5][0];
    expect(publishB.headers?.["X-Langscape-Site"]).toBe("conlang-b");
    const filesB = unzipSync(new Uint8Array(publishB.body as ArrayBuffer));
    expect(filesB["content/ConlangB/other.md"]).toBeDefined();
    expect(filesB["content/ConlangA/word.md"]).toBeUndefined();
    expect(filesB["content/Audio/clip.webm"]).toBeUndefined();
    expect(filesB["content/Audio/unused.mp3"]).toBeUndefined();
    expect(filesB["langscape-fonts/Fonts/Atlas.ttf"]).toBeDefined();

    // Switch back to conlang-a and verify embedded media is preserved
    request
      .mockResolvedValueOnce({ status: 200, json: siteA })
      .mockResolvedValueOnce({ status: 200, json: siteA })
      .mockResolvedValueOnce({ status: 200, json: { ok: true } })
      .mockResolvedValueOnce({ status: 200, json: { url: siteA.url } });
    const selectAgain = root.querySelector<HTMLSelectElement>("select.langscape-publish-compact-select")!;
    selectAgain.value = "conlang-a";
    selectAgain.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(savedAccountSiteSlug(app, origin)).toBe("conlang-a"));

    button("Update").click();
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(10));
    const publishA = request.mock.calls[9][0];
    expect(publishA.headers?.["X-Langscape-Site"]).toBe("conlang-a");
    const filesA = unzipSync(new Uint8Array(publishA.body as ArrayBuffer));
    expect(filesA["content/ConlangA/word.md"]).toBeDefined();
    expect(filesA["content/Audio/clip.webm"]).toBeDefined();
    expect(filesA["content/Audio/unused.mp3"]).toBeUndefined();
    expect(filesA["content/ConlangB/other.md"]).toBeUndefined();
    expect(filesA["langscape-fonts/Fonts/Atlas.ttf"]).toBeDefined();

    modal.close();
  });

  it("mounts the compact Publishing section directly inside LangscapeSettingTab", () => {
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
    const buttons = [...host!.querySelectorAll("button")].map((btn) => btn.textContent);
    expect(buttons).toEqual(["Publish settings", "Update"]);
    tab.hide();

    const css = readFileSync(resolve(process.cwd(), "styles.css"), "utf8");
    expect(css).toContain(".langscape-publish-compact");
  });

  it("handles obsidian://langscape-auth web handoff and refreshes the mounted compact panel", async () => {
    const { app, open } = setup();
    const { root, button, modal } = open();
    expect(button("Update").disabled).toBe(true);

    const handoffCode = "f".repeat(64);
    const handoffSession = `lsa_${"9".repeat(64)}`;

    // Untrusted origin is rejected without calling API
    const blocked = await handlePublishAuthProtocol(app, { handoff: handoffCode, origin: "https://evil.example" });
    expect(blocked).toBeNull();
    expect(request).not.toHaveBeenCalled();

    // Trusted handoff exchanges code, stores account session + slug, and refreshes the compact panel
    recordAuthStartOrigin(DEFAULT_PUBLISH_ORIGIN);
    const connectedSite: Site = { ...site, url: "https://langscape.dev/sites/atlas/", published: true };
    request
      .mockResolvedValueOnce({
        status: 200,
        json: {
          mode: "account",
          slug: "atlas",
          sessionToken: handoffSession,
          account,
          sites: [{ slug: "atlas", url: "https://langscape.dev/sites/atlas/", title: "Atlas", published: true, listed: false, updated: 1 }],
        },
      })
      .mockResolvedValueOnce({
        status: 200,
        json: {
          account,
          sites: [{ slug: "atlas", url: "https://langscape.dev/sites/atlas/", title: "Atlas", published: true, listed: false, updated: 1 }],
        },
      })
      .mockResolvedValueOnce({ status: 200, json: connectedSite });

    const res = await handlePublishAuthProtocol(app, { handoff: handoffCode, origin: DEFAULT_PUBLISH_ORIGIN });
    expect(res).toMatchObject({ account: { id: "acct_1" } });

    await vi.waitFor(() => {
      expect(root.querySelector<HTMLAnchorElement>("a.langscape-publish-compact-link")?.href)
        .toBe("https://langscape.dev/sites/atlas/");
      expect(button("Update").disabled).toBe(false);
    });
    modal.close();
  });

  it("validates one-time auth code format before calling /api/auth/exchange", async () => {
    const { app } = setup();
    await expect(exchangeAuthCode(app, DEFAULT_PUBLISH_ORIGIN, "not-a-valid-code")).rejects.toThrow(
      "Enter a valid 64-character sign-in code from your browser."
    );
    expect(request).not.toHaveBeenCalled();
  });
});
