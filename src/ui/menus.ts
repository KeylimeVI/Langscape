import type { Menu, MenuItem } from "obsidian";
import type { FontRecord } from "../fonts/css";

export const LANGSCAPE_MENU_TITLE = "Langscape";
export const LANGSCAPE_MENU_ICON = "languages";

interface SubmenuCapableMenuItem extends MenuItem {
  setSubmenu?: () => Menu;
}

/** Open or retrieve the Obsidian submenu attached to a MenuItem. */
export function getItemSubmenu(item: MenuItem): Menu | null {
  const candidate = item as SubmenuCapableMenuItem;
  return typeof candidate.setSubmenu === "function" ? candidate.setSubmenu() : null;
}

export function formatFontMenuTitle(font: FontRecord): string {
  const nickname = font.nickname?.trim();
  if (nickname && nickname.toLowerCase() !== font.displayName.toLowerCase()) {
    return `${font.displayName} (${nickname})`;
  }
  return font.displayName;
}

export interface NoteMenuActions {
  fonts: readonly FontRecord[];
  onInsertSyntaxTree: () => void;
  onInsertTable: () => void;
  onInsertFont: (font: FontRecord) => void;
}

/**
 * Populate the right-click "Langscape" submenu for Markdown notes.
 * Non-font Langscape inserts belong in the top group; loaded fonts belong in
 * the second group below a separator.
 */
export function addLangscapeNoteMenu(menu: Menu, actions: NoteMenuActions): void {
  menu.addItem((item) => {
    item
      .setTitle(LANGSCAPE_MENU_TITLE)
      .setIcon(LANGSCAPE_MENU_ICON)
      .setSection("insert");
    const submenu = getItemSubmenu(item);
    if (!submenu) return;

    submenu.addItem((sub) => {
      sub
        .setTitle("Syntax tree")
        .setIcon("lucide-network")
        .onClick(() => actions.onInsertSyntaxTree());
    });
    submenu.addItem((sub) => {
      sub
        .setTitle("Table")
        .setIcon("table-2")
        .onClick(() => actions.onInsertTable());
    });

    if (actions.fonts.length > 0) {
      submenu.addSeparator();
      for (const font of actions.fonts) {
        submenu.addItem((sub) => {
          sub
            .setTitle(formatFontMenuTitle(font))
            .setIcon("type")
            .onClick(() => actions.onInsertFont(font));
        });
      }
    }
  });
}

export interface FileMenuActions {
  onNewLexurgyFile: () => void;
  onNewRecipe: () => void;
}

/**
 * Populate the right-click "Langscape" submenu for creating Langscape files in
 * the File Explorer folder tree.
 */
export function addLangscapeFileMenu(menu: Menu, actions: FileMenuActions): void {
  menu.addItem((item) => {
    item
      .setTitle(LANGSCAPE_MENU_TITLE)
      .setIcon(LANGSCAPE_MENU_ICON)
      .setSection("action-primary");
    const submenu = getItemSubmenu(item);
    if (!submenu) return;

    submenu.addItem((sub) => {
      sub
        .setTitle("New Lexurgy file")
        .setIcon("languages")
        .onClick(() => actions.onNewLexurgyFile());
    });
    submenu.addItem((sub) => {
      sub
        .setTitle("New recipe")
        .setIcon("book-open")
        .onClick(() => actions.onNewRecipe());
    });
  });
}
