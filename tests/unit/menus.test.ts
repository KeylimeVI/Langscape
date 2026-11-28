import { describe, expect, it, vi } from "vitest";
import { Menu, type Editor } from "obsidian";
import LangscapePlugin from "../../src/main";
import type { FontRecord } from "../../src/fonts/css";
import {
  LANGSCAPE_MENU_TITLE,
  NOTE_INSERT_FONTS_SECTION,
  NOTE_INSERT_SECTION,
  addLangscapeFileMenu,
  addLangscapeNoteMenu,
  formatFontMenuTitle,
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
    const onInsertTable = vi.fn();
    const onInsertFont = vi.fn();

    addLangscapeNoteMenu(menu, {
      fonts: [gothicFont, plainFont, matchingNicknameFont],
      onInsertSyntaxTree,
      onInsertTable,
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
      { title: "Table", section: NOTE_INSERT_SECTION },
      { title: "Noto Sans Gothic (gothic)", section: NOTE_INSERT_FONTS_SECTION },
      { title: "Tengwar Annatar", section: NOTE_INSERT_FONTS_SECTION },
      { title: "Runes", section: NOTE_INSERT_FONTS_SECTION },
    ]);

    items[0].handler();
    expect(onInsertSyntaxTree).toHaveBeenCalledTimes(1);

    items[1].handler();
    expect(onInsertTable).toHaveBeenCalledTimes(1);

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
      onInsertTable: vi.fn(),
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
      { title: "Table", section: NOTE_INSERT_SECTION },
    ]);
  });

  it("formats font menu titles without duplicating matching nicknames", () => {
    expect(formatFontMenuTitle(gothicFont)).toBe("Noto Sans Gothic (gothic)");
    expect(formatFontMenuTitle(plainFont)).toBe("Tengwar Annatar");
    expect(formatFontMenuTitle(matchingNicknameFont)).toBe("Runes");
  });

  it("groups folder-tree file creation items inside a Langscape submenu", () => {
    const menu = new Menu();
    const onNewLexurgyFile = vi.fn();
    const onNewRecipe = vi.fn();

    addLangscapeFileMenu(menu, { onNewLexurgyFile, onNewRecipe });

    const topItems = (menu as any).items;
    expect(topItems).toHaveLength(1);
    expect(topItems[0].title).toBe(LANGSCAPE_MENU_TITLE);
    expect(topItems[0].section).toBe("action-primary");
    expect(topItems[0].submenu).toBeInstanceOf(Menu);

    const subItems = topItems[0].submenu.items;
    expect(subItems.map((entry: any) => entry.title)).toEqual([
      "New Lexurgy file",
      "New recipe",
    ]);

    subItems[0].handler();
    expect(onNewLexurgyFile).toHaveBeenCalledTimes(1);

    subItems[1].handler();
    expect(onNewRecipe).toHaveBeenCalledTimes(1);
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
});
