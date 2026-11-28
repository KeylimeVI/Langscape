import type { Menu, MenuItem } from "obsidian";
import type { FontRecord } from "../fonts/css";

export const LANGSCAPE_MENU_TITLE = "Langscape";
export const LANGSCAPE_MENU_ICON = "languages";
export const NOTE_INSERT_SECTION = "selection.insert.langscape";
export const NOTE_INSERT_FONTS_SECTION = "selection.insert.langscape-fonts";

interface SubmenuCapableMenuItem extends MenuItem {
  setSubmenu?: () => Menu;
}

interface SectionOrderedMenu extends Menu {
  sections?: unknown;
}

/** Open or retrieve the Obsidian submenu attached to a MenuItem. */
export function getItemSubmenu(item: MenuItem): Menu | null {
  const candidate = item as SubmenuCapableMenuItem;
  return typeof candidate.setSubmenu === "function" ? candidate.setSubmenu() : null;
}

/**
 * Place custom sections immediately after existing sections sharing `prefix`
 * (for example `selection.insert.basic` / `selection.insert.advanced`) so
 * Obsidian groups them into the same submenu instead of appending a second
 * submenu later in the menu when another submenu (such as `info.copy`) follows.
 */
function insertSectionsAfter(menu: Menu, prefix: string, newSections: readonly string[]): void {
  const candidate = (menu as SectionOrderedMenu).sections;
  if (!Array.isArray(candidate)) return;
  const sections = candidate as unknown[];
  let insertAt = -1;
  for (let i = 0; i < sections.length; i++) {
    const value = sections[i];
    if (typeof value === "string" && (value === prefix || value.startsWith(`${prefix}.`))) {
      insertAt = i + 1;
    }
  }
  if (insertAt < 0) return;
  for (const section of newSections) {
    if (sections.includes(section)) continue;
    sections.splice(insertAt, 0, section);
    insertAt++;
  }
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
 * Populate Langscape's note inserts inside Obsidian's regular "Insert" submenu
 * (`selection.insert.*`). Non-font Langscape inserts live in their own section
 * below a separator (`selection.insert.langscape`), and loaded fonts live in a
 * dedicated section below another separator (`selection.insert.langscape-fonts`).
 */
export function addLangscapeNoteMenu(menu: Menu, actions: NoteMenuActions): void {
  const sectionsToRegister =
    actions.fonts.length > 0
      ? [NOTE_INSERT_SECTION, NOTE_INSERT_FONTS_SECTION]
      : [NOTE_INSERT_SECTION];
  insertSectionsAfter(menu, "selection.insert", sectionsToRegister);

  menu.addItem((item) => {
    item
      .setTitle("Syntax tree")
      .setIcon("lucide-network")
      .setSection(NOTE_INSERT_SECTION)
      .onClick(() => actions.onInsertSyntaxTree());
  });
  menu.addItem((item) => {
    item
      .setTitle("Table")
      .setIcon("table-2")
      .setSection(NOTE_INSERT_SECTION)
      .onClick(() => actions.onInsertTable());
  });

  for (const font of actions.fonts) {
    menu.addItem((item) => {
      item
        .setTitle(formatFontMenuTitle(font))
        .setIcon("type")
        .setSection(NOTE_INSERT_FONTS_SECTION)
        .onClick(() => actions.onInsertFont(font));
    });
  }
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
