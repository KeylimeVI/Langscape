// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { Menu, type Editor } from "obsidian";
import { TFile } from "../mocks/obsidian";
import LangscapePlugin from "../../src/main";
import type { FontRecord } from "../../src/fonts/css";
import { AddPropertyModal } from "../../src/ui/property-modal";
import {
  LANGSCAPE_MENU_TITLE,
  NOTE_INSERT_FONTS_SECTION,
  NOTE_INSERT_PREFIX,
  NOTE_INSERT_SECTION,
  addLangscapeFileMenu,
  addLangscapeNoteMenu,
  formatFontMenuTitle,
  isEditorInTableCell,
} from "../../src/ui/menus";

const gothicFont: FontRecord = {
  id: "gothic",
  family: "Noto Sans Gothic",
  displayName: "Noto Sans Gothic",
  nickname: "gothic",
  className: "langscape-font-gothic",
  source: "vault",
  path: "Fonts/NotoSansGothic-Regular.ttf",
};

const plainFont: FontRecord = {
  id: "tengwar",
  family: "Tengwar Annatar",
  displayName: "Tengwar Annatar",
  className: "langscape-font-tengwar",
  source: "vault",
  path: "Fonts/tengwar.ttf",
};

const matchingNicknameFont: FontRecord = {
  id: "runes",
  family: "Runes",
  displayName: "Runes",
  nickname: "runes",
  className: "langscape-font-runes",
  source: "vault",
  path: "Fonts/runes.ttf",
};

describe("Langscape context submenus", () => {
  it("adds note inserts and fonts to their own sections inside Obsidian's Insert submenu", () => {
    const menu = new Menu();
    (menu as any).sections = [
      "selection.insert.basic",
      "selection.insert.advanced",
      "insert",
      "info.copy",
      "",
      "danger",
    ];
    const onInsertSyntaxTree = vi.fn();
    const onAddProperty = vi.fn();
    const onInsertFont = vi.fn();

    addLangscapeNoteMenu(menu, {
      fonts: [gothicFont, plainFont, matchingNicknameFont],
      onInsertSyntaxTree,
      onAddProperty,
      onInsertFont,
    });

    expect((menu as any).sections).toEqual([
      "selection.insert.basic",
      "selection.insert.advanced",
      NOTE_INSERT_SECTION,
      NOTE_INSERT_FONTS_SECTION,
      "insert",
      "info.copy",
      "",
      "danger",
    ]);

    const items = (menu as any).items;
    expect(items.map((entry: any) => ({ title: entry.title, section: entry.section }))).toEqual([
      { title: "Syntax tree", section: NOTE_INSERT_SECTION },
      { title: "Add property", section: NOTE_INSERT_SECTION },
      { title: "Noto Sans Gothic (gothic)", section: NOTE_INSERT_FONTS_SECTION },
      { title: "Tengwar Annatar", section: NOTE_INSERT_FONTS_SECTION },
      { title: "Runes", section: NOTE_INSERT_FONTS_SECTION },
    ]);

    items[0].handler();
    expect(onInsertSyntaxTree).toHaveBeenCalledTimes(1);

    items[1].handler();
    expect(onAddProperty).toHaveBeenCalledTimes(1);

    items[2].handler();
    expect(onInsertFont).toHaveBeenCalledWith(gothicFont);

    items[3].handler();
    expect(onInsertFont).toHaveBeenCalledWith(plainFont);
  });

  it("omits the font insert section when no fonts are loaded", () => {
    const menu = new Menu();
    (menu as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    addLangscapeNoteMenu(menu, {
      fonts: [],
      onInsertSyntaxTree: vi.fn(),
      onInsertFont: vi.fn(),
    });

    expect((menu as any).sections).toEqual([
      "selection.insert.basic",
      "selection.insert.advanced",
      NOTE_INSERT_SECTION,
      "insert",
    ]);
    const items = (menu as any).items;
    expect(items.map((entry: any) => ({ title: entry.title, section: entry.section }))).toEqual([
      { title: "Syntax tree", section: NOTE_INSERT_SECTION },
    ]);
  });

  it("re-enables the Insert submenu inside a table cell for loaded fonts while disabling block inserts", () => {
    const menu = new Menu();
    (menu as any).sections = [
      "selection.paragraph.list",
      "selection.insert.basic",
      "selection.insert.advanced",
      "insert",
    ];
    (menu as any).submenuConfigs = {
      "selection.paragraph": { title: "Paragraph", disabled: true, icon: "lucide-pilcrow" },
      [NOTE_INSERT_PREFIX]: { title: "Insert", disabled: true, icon: "lucide-list-plus" },
    };
    const originalSort = vi.fn();
    (menu as any).sort = originalSort;

    menu.addItem((item) =>
      item.setSection("selection.insert.basic").setTitle("Footnote").onClick(vi.fn())
    );
    menu.addItem((item) =>
      item.setSection("selection.insert.basic").setTitle("Table").onClick(vi.fn())
    );
    menu.addItem((item) =>
      item.setSection("selection.insert.advanced").setTitle("Code block").onClick(vi.fn())
    );

    const onInsertFont = vi.fn();
    addLangscapeNoteMenu(menu, {
      fonts: [gothicFont, plainFont],
      inTableCell: true,
      onInsertSyntaxTree: vi.fn(),
      onInsertFont,
    });

    // Core plugins (e.g. Bases) can append to selection.insert.advanced after Langscape.
    menu.addItem((item) =>
      item.setSection("selection.insert.advanced").setTitle("New base").onClick(vi.fn())
    );
    (menu as any).sort();

    expect(originalSort).toHaveBeenCalledTimes(1);
    expect((menu as any).submenuConfigs[NOTE_INSERT_PREFIX].disabled).toBe(false);
    expect((menu as any).submenuConfigs["selection.paragraph"].disabled).toBe(true);

    const items = (menu as any).items;
    expect(
      items.map((entry: any) => ({
        title: entry.title,
        section: entry.section,
        disabled: Boolean(entry.disabled),
      }))
    ).toEqual([
      { title: "Footnote", section: "selection.insert.basic", disabled: true },
      { title: "Table", section: "selection.insert.basic", disabled: true },
      { title: "Code block", section: "selection.insert.advanced", disabled: true },
      { title: "Syntax tree", section: NOTE_INSERT_SECTION, disabled: true },
      { title: "Noto Sans Gothic (gothic)", section: NOTE_INSERT_FONTS_SECTION, disabled: false },
      { title: "Tengwar Annatar", section: NOTE_INSERT_FONTS_SECTION, disabled: false },
      { title: "New base", section: "selection.insert.advanced", disabled: true },
    ]);

    items[4].handler();
    expect(onInsertFont).toHaveBeenCalledWith(gothicFont);
  });

  it("keeps the Insert submenu disabled inside a table cell when no fonts are loaded", () => {
    const menu = new Menu();
    (menu as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    (menu as any).submenuConfigs = {
      [NOTE_INSERT_PREFIX]: { title: "Insert", disabled: true, icon: "lucide-list-plus" },
    };
    menu.addItem((item) =>
      item.setSection("selection.insert.basic").setTitle("Table").onClick(vi.fn())
    );

    addLangscapeNoteMenu(menu, {
      fonts: [],
      inTableCell: true,
      onInsertSyntaxTree: vi.fn(),
      onInsertFont: vi.fn(),
    });

    expect((menu as any).submenuConfigs[NOTE_INSERT_PREFIX].disabled).toBe(true);
    const syntaxTreeItem = (menu as any).items.find(
      (entry: any) => entry.section === NOTE_INSERT_SECTION
    );
    expect(syntaxTreeItem.disabled).toBe(true);
  });

  it("detects whether an Obsidian Editor is currently inside a table cell", () => {
    expect(isEditorInTableCell({ inTableCell: true } as unknown as Editor)).toBe(true);
    expect(isEditorInTableCell({ inTableCell: false } as unknown as Editor)).toBe(false);
    expect(isEditorInTableCell({} as unknown as Editor)).toBe(false);
  });

  it("formats font menu titles without duplicating matching nicknames", () => {
    expect(formatFontMenuTitle(gothicFont)).toBe("Noto Sans Gothic (gothic)");
    expect(formatFontMenuTitle(plainFont)).toBe("Tengwar Annatar");
    expect(formatFontMenuTitle(matchingNicknameFont)).toBe("Runes");
  });

  it("groups folder-tree file creation items inside a Langscape submenu", () => {
    const menu = new Menu();
    const onNewLexurgyFile = vi.fn();
    const onNewLashFile = vi.fn();
    const onNewPhonemeStats = vi.fn();

    addLangscapeFileMenu(menu, { onNewLexurgyFile, onNewLashFile, onNewPhonemeStats });

    const topItems = (menu as any).items;
    expect(topItems).toHaveLength(1);
    expect(topItems[0].title).toBe(LANGSCAPE_MENU_TITLE);
    expect(topItems[0].section).toBe("action-primary");
    expect(topItems[0].submenu).toBeInstanceOf(Menu);

    const subItems = topItems[0].submenu.items;
    expect(subItems.map((entry: any) => entry.title)).toEqual([
      "New Lexurgy file",
      "New Lash script",
      "New phoneme statistics",
    ]);

    subItems[0].handler();
    expect(onNewLexurgyFile).toHaveBeenCalledTimes(1);

    subItems[1].handler();
    expect(onNewLashFile).toHaveBeenCalledTimes(1);

    subItems[2].handler();
    expect(onNewPhonemeStats).toHaveBeenCalledTimes(1);
  });

  it("inserts an empty font span without placeholder text and places the cursor inside", () => {
    const plugin = new LangscapePlugin({} as any, { id: "langscape" } as any);
    let value = "Hello ";
    const from = { line: 0, ch: 6 };
    const to = { line: 0, ch: 6 };
    const setSelection = vi.fn();
    const setCursor = vi.fn();
    const focus = vi.fn();
    const editor = {
      getSelection: () => value.slice(from.ch, to.ch),
      getCursor: (which?: "from" | "to") => (which === "to" ? to : from),
      replaceSelection: (text: string) => {
        value = value.slice(0, from.ch) + text + value.slice(to.ch);
      },
      posToOffset: (pos: { line: number; ch: number }) => pos.ch,
      offsetToPos: (offset: number) => ({ line: 0, ch: offset }),
      setSelection,
      setCursor,
      focus,
    };

    plugin.insertFontSpanForRecord(editor as unknown as Editor, gothicFont);
    expect(value).toBe("Hello {gothic: }");
    expect(setSelection).not.toHaveBeenCalled();
    expect(setCursor).toHaveBeenCalledWith({ line: 0, ch: 15 });
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it("wraps selected text with the chosen font and moves the cursor after the span", () => {
    const plugin = new LangscapePlugin({} as any, { id: "langscape" } as any);
    let value = "Word 𐌰𐍆𐌰 here";
    const from = { line: 0, ch: 5 };
    const to = { line: 0, ch: 11 };
    const setCursor = vi.fn();
    const setSelection = vi.fn();
    const focus = vi.fn();
    const editor = {
      getSelection: () => value.slice(from.ch, to.ch),
      getCursor: (which?: "from" | "to") => (which === "to" ? to : from),
      replaceSelection: (text: string) => {
        value = value.slice(0, from.ch) + text + value.slice(to.ch);
      },
      posToOffset: (pos: { line: number; ch: number }) => pos.ch,
      offsetToPos: (offset: number) => ({ line: 0, ch: offset }),
      setSelection,
      setCursor,
      focus,
    };

    plugin.insertFontSpanForRecord(editor as unknown as Editor, plainFont);
    expect(value).toBe("Word {Tengwar-Annatar: 𐌰𐍆𐌰} here");
    expect(setSelection).not.toHaveBeenCalled();
    expect(setCursor).toHaveBeenCalledWith({
      line: 0,
      ch: 5 + "{Tengwar-Annatar: 𐌰𐍆𐌰}".length,
    });
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it("keeps Add property enabled inside a table cell while disabling block inserts", () => {
    const menu = new Menu();
    (menu as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    (menu as any).submenuConfigs = {
      [NOTE_INSERT_PREFIX]: { title: "Insert", disabled: true, icon: "lucide-list-plus" },
    };
    const onAddProperty = vi.fn();
    addLangscapeNoteMenu(menu, {
      fonts: [],
      inTableCell: true,
      onInsertSyntaxTree: vi.fn(),
      onAddProperty,
      onInsertFont: vi.fn(),
    });

    expect((menu as any).submenuConfigs[NOTE_INSERT_PREFIX].disabled).toBe(false);
    const items = (menu as any).items;
    expect(items.map((entry: any) => ({ title: entry.title, disabled: Boolean(entry.disabled) }))).toEqual([
      { title: "Syntax tree", disabled: true },
      { title: "Add property", disabled: false },
    ]);
    items[1].handler();
    expect(onAddProperty).toHaveBeenCalledTimes(1);
  });

  it("invokes Obsidian's native Add file property command or metadataEditor before modal fallback", async () => {
    const file = new TFile("Notes/word.md");
    const executeCommandById = vi.fn().mockReturnValue(true);
    const addProperty = vi.fn();
    const view = { file, metadataEditor: { addProperty } };
    const plugin1 = new LangscapePlugin(
      { workspace: { getActiveViewOfType: () => view }, commands: { executeCommandById } } as any,
      { id: "langscape" } as any
    );
    plugin1.addNoteProperty();
    expect(executeCommandById).toHaveBeenCalledWith("markdown:add-metadata-property");
    expect(addProperty).not.toHaveBeenCalled();

    executeCommandById.mockReturnValue(false);
    plugin1.addNoteProperty();
    expect(addProperty).toHaveBeenCalledTimes(1);

    // Fallback modal opens and writes through fileManager.processFrontMatter
    const frontmatter: Record<string, unknown> = {};
    const processFrontMatter = vi.fn(async (_f: TFile, fn: (fm: Record<string, unknown>) => void) => {
      fn(frontmatter);
    });
    const modal = new AddPropertyModal({ fileManager: { processFrontMatter } } as any, file as any);
    modal.open();
    (modal as any).nameInput.value = "proto";
    (modal as any).valueInput.value = "ama";
    expect(await modal.save()).toBe(true);
    expect(frontmatter).toEqual({ proto: "ama" });
  });

  it("adds Insert > Audio > New recording and Select file submenu and rebinds menu parent after sort", () => {
    const menu = new Menu();
    (menu as any).sections = [
      "selection.insert.basic",
      "selection.insert.advanced",
      "insert",
    ];
    const hideSpy = vi.spyOn(menu, "hide");
    const onRecordAudio = vi.fn();
    const onSelectAudioFile = vi.fn();

    // Simulate Obsidian's Menu.sort() moving selection.insert.* items into an Insert submenu
    let insertSubmenu: any = null;
    const closeSubmenu = vi.fn();
    const selectOriginal = vi.fn();
    (menu as any).sort = function () {
      insertSubmenu = new Menu();
      insertSubmenu.items = [...this.items];
      insertSubmenu.select = selectOriginal;
      insertSubmenu.closeSubmenu = closeSubmenu;
      this.items = [{ title: "Insert", submenu: insertSubmenu }];
    };

    addLangscapeNoteMenu(menu, {
      fonts: [],
      onInsertSyntaxTree: vi.fn(),
      onRecordAudio,
      onSelectAudioFile,
      onAddProperty: vi.fn(),
      onInsertFont: vi.fn(),
    });

    const audioItem = (menu as any).items.find((entry: any) => entry.title === "Audio");
    expect(audioItem).toBeDefined();
    expect(audioItem.section).toBe(NOTE_INSERT_SECTION);
    expect(audioItem.icon).toBe("audio-lines");
    expect(audioItem.submenu.items.map((entry: any) => ({ title: entry.title, icon: entry.icon }))).toEqual([
      { title: "New recording", icon: "mic" },
      { title: "Select file", icon: "file-audio" },
    ]);

    // Trigger sort and verify nested item menu rebinding and sibling selection closing
    (menu as any).sort();
    expect(audioItem.menu).toBe(insertSubmenu);
    insertSubmenu.currentSubmenu = audioItem.submenu;
    insertSubmenu.select(0); // select Syntax tree (non-Audio sibling)
    expect(selectOriginal).toHaveBeenCalledWith(0);
    expect(closeSubmenu).toHaveBeenCalledTimes(1);

    // Clicking submenu actions hides the menu and runs the callback
    audioItem.submenu.items[0].handler();
    expect(hideSpy).toHaveBeenCalledTimes(1);
    expect(onRecordAudio).toHaveBeenCalledTimes(1);

    audioItem.submenu.items[1].handler();
    expect(hideSpy).toHaveBeenCalledTimes(2);
    expect(onSelectAudioFile).toHaveBeenCalledTimes(1);
  });

  it("keeps Audio enabled inside a table cell while disabling block-level inserts", () => {
    const menu = new Menu();
    (menu as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    (menu as any).submenuConfigs = {
      [NOTE_INSERT_PREFIX]: { title: "Insert", disabled: true, icon: "lucide-list-plus" },
    };

    addLangscapeNoteMenu(menu, {
      fonts: [],
      inTableCell: true,
      onInsertSyntaxTree: vi.fn(),
      onRecordAudio: vi.fn(),
      onSelectAudioFile: vi.fn(),
      onInsertFont: vi.fn(),
    });

    expect((menu as any).submenuConfigs[NOTE_INSERT_PREFIX].disabled).toBe(false);
    const items = (menu as any).items;
    expect(items.map((entry: any) => ({ title: entry.title, disabled: Boolean(entry.disabled) }))).toEqual([
      { title: "Syntax tree", disabled: true },
      { title: "Audio", disabled: false },
    ]);
  });

  it("falls back to direct Audio items when MenuItem.setSubmenu is unavailable", () => {
    const menu = new Menu();
    const originalAddItem = menu.addItem.bind(menu);
    menu.addItem = (cb) =>
      originalAddItem((item) => {
        delete (item as any).setSubmenu;
        return cb(item);
      });
    const onRecordAudio = vi.fn();
    const onSelectAudioFile = vi.fn();

    addLangscapeNoteMenu(menu, {
      fonts: [],
      onInsertSyntaxTree: vi.fn(),
      onRecordAudio,
      onSelectAudioFile,
      onInsertFont: vi.fn(),
    });

    const titles = (menu as any).items.map((entry: any) => entry.title);
    expect(titles).toEqual(["Syntax tree", "Insert audio recording", "Insert audio file"]);
    (menu as any).items[1].handler();
    (menu as any).items[2].handler();
    expect(onRecordAudio).toHaveBeenCalledTimes(1);
    expect(onSelectAudioFile).toHaveBeenCalledTimes(1);
  });

  it("adds Gloss inside NOTE_INSERT_SECTION and disables it in table cells and code blocks", () => {
    const onInsertGloss = vi.fn();
    const normal = new Menu();
    (normal as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    addLangscapeNoteMenu(normal, {
      fonts: [],
      onInsertSyntaxTree: vi.fn(),
      onInsertGloss,
      onInsertFont: vi.fn(),
    });
    const glossItem = (normal as any).items.find((entry: any) => entry.title === "Gloss");
    expect(glossItem).toBeDefined();
    expect(glossItem.section).toBe(NOTE_INSERT_SECTION);
    expect(glossItem.icon).toBe("align-left");
    expect(Boolean(glossItem.disabled)).toBe(false);
    glossItem.handler();
    expect(onInsertGloss).toHaveBeenCalledTimes(1);

    const inCode = new Menu();
    (inCode as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    addLangscapeNoteMenu(inCode, {
      fonts: [],
      inCodeBlock: true,
      onInsertSyntaxTree: vi.fn(),
      onInsertGloss,
      onInsertFont: vi.fn(),
    });
    const disabledInCode = (inCode as any).items.find((entry: any) => entry.title === "Gloss");
    expect(disabledInCode.disabled).toBe(true);

    const inTable = new Menu();
    (inTable as any).sections = ["selection.insert.basic", "selection.insert.advanced", "insert"];
    addLangscapeNoteMenu(inTable, {
      fonts: [],
      inTableCell: true,
      onInsertSyntaxTree: vi.fn(),
      onInsertGloss,
      onInsertFont: vi.fn(),
    });
    const disabledInTable = (inTable as any).items.find((entry: any) => entry.title === "Gloss");
    expect(disabledInTable.disabled).toBe(true);
  });
});
