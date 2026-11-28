import { describe, expect, it, vi } from "vitest";
import { Menu, type Editor } from "obsidian";
import LangscapePlugin from "../../src/main";
import type { FontRecord } from "../../src/fonts/css";
import {
  LANGSCAPE_MENU_TITLE,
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
  it("groups note inserts and fonts below a separator inside a Langscape submenu", () => {
    const menu = new Menu();
    const onInsertSyntaxTree = vi.fn();
    const onInsertTable = vi.fn();
    const onInsertFont = vi.fn();

    addLangscapeNoteMenu(menu, {
      fonts: [gothicFont, plainFont, matchingNicknameFont],
      onInsertSyntaxTree,
      onInsertTable,
      onInsertFont,
    });

    const topItems = (menu as any).items;
    expect(topItems).toHaveLength(1);
    expect(topItems[0].title).toBe(LANGSCAPE_MENU_TITLE);
    expect(topItems[0].section).toBe("insert");
    expect(topItems[0].submenu).toBeInstanceOf(Menu);

    const subItems = topItems[0].submenu.items;
    expect(subItems.map((entry: any) => (entry === "separator" ? "---" : entry.title))).toEqual([
      "Syntax tree",
      "Table",
      "---",
      "Noto Sans Gothic (gothic)",
      "Tengwar Annatar",
      "Runes",
    ]);

    subItems[0].handler();
    expect(onInsertSyntaxTree).toHaveBeenCalledTimes(1);

    subItems[1].handler();
    expect(onInsertTable).toHaveBeenCalledTimes(1);

    subItems[3].handler();
    expect(onInsertFont).toHaveBeenCalledWith(gothicFont);

    subItems[4].handler();
    expect(onInsertFont).toHaveBeenCalledWith(plainFont);
  });

  it("omits the separator in the note submenu when no fonts are loaded", () => {
    const menu = new Menu();
    addLangscapeNoteMenu(menu, {
      fonts: [],
      onInsertSyntaxTree: vi.fn(),
      onInsertTable: vi.fn(),
      onInsertFont: vi.fn(),
    });

    const subItems = (menu as any).items[0].submenu.items;
    expect(subItems.map((entry: any) => (entry === "separator" ? "---" : entry.title))).toEqual([
      "Syntax tree",
      "Table",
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

  it("inserts a font span and selects placeholder text when nothing is selected", () => {
    const plugin = new LangscapePlugin({} as any, { id: "langscape" } as any);
    let value = "Hello ";
    let from = { line: 0, ch: 6 };
    let to = { line: 0, ch: 6 };
    let selectionRange: [{ line: number; ch: number }, { line: number; ch: number }] | null = null;
    const focus = vi.fn();
    const editor = {
      getSelection: () => value.slice(from.ch, to.ch),
      getCursor: (which?: "from" | "to") => (which === "to" ? to : from),
      replaceSelection: (text: string) => {
        value = value.slice(0, from.ch) + text + value.slice(to.ch);
      },
      posToOffset: (pos: { line: number; ch: number }) => pos.ch,
      offsetToPos: (offset: number) => ({ line: 0, ch: offset }),
      setSelection: (
        anchor: { line: number; ch: number },
        head: { line: number; ch: number }
      ) => {
        selectionRange = [anchor, head];
      },
      setCursor: vi.fn(),
      focus,
    };

    plugin.insertFontSpanForRecord(editor as unknown as Editor, gothicFont);
    expect(value).toBe("Hello {gothic: text}");
    expect(selectionRange).toEqual([
      { line: 0, ch: 15 },
      { line: 0, ch: 19 },
    ]);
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
