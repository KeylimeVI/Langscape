// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { Setting, TFile, type WorkspaceLeaf } from "obsidian";
import { DEFAULT_SETTINGS } from "../../src/settings";
import { LangscapeSettingTab } from "../../src/settings-ui";
import { LashView } from "../../src/lash/view";
import { PhonemeStatsView } from "../../src/phonstats/view";
import { SoundChangeTestPanel } from "../../src/soundchange/panel";
import type { LexurgyService } from "../../src/lexurgy/service";
import { LANGSCAPE_DOCS_BASE_URL, langscapeDocsUrl } from "../../src/utils/docs";

function installObsidianDom(root: HTMLElement): void {
  root.innerHTML = "";
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Langscape docs buttons", () => {
  it("builds feature docs URLs on the homepage docs site", () => {
    expect(langscapeDocsUrl("root")).toBe(LANGSCAPE_DOCS_BASE_URL);
    expect(langscapeDocsUrl("lash")).toBe(`${LANGSCAPE_DOCS_BASE_URL}#lash`);
    expect(langscapeDocsUrl("lexurgy")).toBe(`${LANGSCAPE_DOCS_BASE_URL}#lexurgy`);
    expect(langscapeDocsUrl("phoneme-stats")).toBe(`${LANGSCAPE_DOCS_BASE_URL}#phoneme-stats`);
  });

  it("renders a docs button in Langscape settings header", () => {
    const tab = new LangscapeSettingTab({
      app: { vault: { getAbstractFileByPath: vi.fn() } },
      manifest: { id: "langscape", version: "1.0.7" },
      settings: { ...DEFAULT_SETTINGS },
      saveSettings: vi.fn(),
      refreshFonts: vi.fn(),
      fontManager: {
        list: () => [],
        attachDocument: vi.fn(),
        onChange: () => () => undefined,
      },
    } as any);

    const headerDef = tab.getSettingDefinitions()[0] as unknown as { render: (setting: Setting) => void };
    const host = document.createElement("div");
    const setting = new Setting(host);
    headerDef.render(setting);

    const link = host.querySelector<HTMLAnchorElement>('a[data-langscape-docs="root"]');
    expect(link).toBeTruthy();
    expect(link?.getAttribute("href")).toBe(langscapeDocsUrl("root"));
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("renders a Lash docs button in the Lash view mode bar", async () => {
    const view = new LashView(
      {} as WorkspaceLeaf,
      { apply: vi.fn(), getEnvironment: vi.fn() } as unknown as LexurgyService,
      {
        settings: { ...DEFAULT_SETTINGS },
        saveSettings: vi.fn(),
        fontManager: { list: () => [], find: () => undefined },
      } as any
    );
    view.app = {
      vault: {
        on: vi.fn(() => ({})),
        offref: vi.fn(),
        getAbstractFileByPath: vi.fn(),
      },
      workspace: {},
    } as any;
    document.body.appendChild(view.contentEl);
    await view.onOpen();

    const link = view.contentEl.querySelector<HTMLAnchorElement>(
      '.langscape-lash-mode-bar a[data-langscape-docs="lash"]'
    );
    expect(link).toBeTruthy();
    expect(link?.getAttribute("href")).toBe(langscapeDocsUrl("lash"));
    expect(link?.getAttribute("target")).toBe("_blank");
    await view.onClose();
  });

  it("renders a Langscape Lexurgy docs button alongside the Lexurgy manual button", () => {
    const host = document.createElement("div");
    installObsidianDom(host);
    document.body.appendChild(host);

    new SoundChangeTestPanel(host, {
      getSource: () => "",
      getOutline: () => ({
        rules: [],
        features: 0,
        symbols: 0,
        classes: 0,
        elements: 0,
        romanizers: 0,
      }),
      run: vi.fn(),
      getEnvironment: vi.fn(async () => ({
        status: "ready",
        java: { command: "java", source: "path" },
        lexurgy: { kind: "executable", path: "/usr/bin/lexurgy", label: "Lexurgy" },
      })) as any,
      onOpenSettings: vi.fn(),
      onOpenDocs: vi.fn(async () => undefined),
      onWordsChange: vi.fn(),
      initialWords: "",
      traceDefault: false,
    });

    expect(host.querySelector(".langscape-docs-button")).toBeTruthy();
    const link = host.querySelector<HTMLAnchorElement>('a[data-langscape-docs="lexurgy"]');
    expect(link).toBeTruthy();
    expect(link?.getAttribute("href")).toBe(langscapeDocsUrl("lexurgy"));
    expect(link?.getAttribute("target")).toBe("_blank");
  });

  it("renders a phoneme statistics docs button in PhonemeStatsView", async () => {
    const file = new (TFile as unknown as new (path: string) => TFile)("Stats/New.phonstats");
    const app: any = {
      vault: {
        on: vi.fn(() => ({})),
        offref: vi.fn(),
        getAbstractFileByPath: vi.fn(() => file),
        getRoot: () => ({ children: [] }),
      },
      metadataCache: { getFileCache: () => null },
    };
    const view = new PhonemeStatsView({ app } as any);
    view.app = app;
    view.file = file;
    view.requestSave = vi.fn();
    document.body.appendChild(view.contentEl);
    await view.onOpen();
    view.setViewData("", true);

    const link = view.contentEl.querySelector<HTMLAnchorElement>('a[data-langscape-docs="phoneme-stats"]');
    expect(link).toBeTruthy();
    expect(link?.getAttribute("href")).toBe(langscapeDocsUrl("phoneme-stats"));
    expect(link?.getAttribute("target")).toBe("_blank");
    await view.onClose();
  });
});
