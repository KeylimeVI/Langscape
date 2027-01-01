import type { Editor, Menu, MenuItem } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";

export const LANGSCAPE_MENU_TITLE = "Langscape";
export const LANGSCAPE_MENU_ICON = "languages";
export const NOTE_INSERT_PREFIX = "selection.insert";
export const NOTE_INSERT_SECTION = "selection.insert.langscape";
export const NOTE_INSERT_FONTS_SECTION = "selection.insert.langscape-fonts";

const TABLE_DISABLED_INSERT_SECTIONS = new Set([
  "selection.insert.basic",
  "selection.insert.advanced",
]);

interface SubmenuCapableMenuItem extends MenuItem {
  setSubmenu?: () => Menu;
}

interface SubmenuConfig {
  title?: string;
  icon?: string;
  disabled?: boolean;
}

interface InternalMenuItem extends MenuItem {
  section?: unknown;
  menu?: InternalMenu;
  submenu?: InternalMenu;
}

interface InternalMenu extends Menu {
  sections?: unknown;
  items?: unknown;
  submenuConfigs?: Record<string, SubmenuConfig | undefined>;
  sort?: () => void;
  select?: (index: number) => void;
  currentSubmenu?: InternalMenu | null;
  closeSubmenu?: () => void;
}

interface MenuSortHooks {
  disableTableBuiltins: boolean;
  nestedSubmenuItems: InternalMenuItem[];
}

const menuSortHooks = new WeakMap<Menu, MenuSortHooks>();
const wrappedSubmenuSelects = new WeakSet<Menu>();

export function isEditorInTableCell(editor: Editor): boolean {
  return Boolean((editor as Editor & { inTableCell?: unknown }).inTableCell);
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
  const candidate = (menu as InternalMenu).sections;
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

function disableTableIncompatibleInsertItems(menu: Menu): void {
  const items = (menu as InternalMenu).items;
  if (!Array.isArray(items)) return;
  for (const entry of items) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Partial<InternalMenuItem>;
    if (
      typeof item.section === "string" &&
      TABLE_DISABLED_INSERT_SECTIONS.has(item.section) &&
      typeof item.setDisabled === "function"
    ) {
      item.setDisabled(true);
    }
  }
}

/**
 * Obsidian disables the entire "Insert" submenu (`selection.insert`) inside
 * Live Preview table cells because its built-in inserts (Footnote, Table,
 * Callout, Horizontal rule, Code block, Math block) are block-level. When
 * Langscape has loaded fonts to offer, re-enable the submenu while disabling
 * those incompatible built-in items so font spans can be inserted in table
 * cells just like anywhere else in a note.
 */
function registerMenuSortHook(menu: Menu): MenuSortHooks {
  let hooks = menuSortHooks.get(menu);
  if (hooks) return hooks;
  hooks = { disableTableBuiltins: false, nestedSubmenuItems: [] };
  menuSortHooks.set(menu, hooks);

  const internal = menu as InternalMenu;
  if (typeof internal.sort === "function") {
    const originalSort = internal.sort;
    internal.sort = function (this: Menu): void {
      const active = menuSortHooks.get(this);
      if (active?.disableTableBuiltins) {
        disableTableIncompatibleInsertItems(this);
      }
      originalSort.call(this);
      if (active && active.nestedSubmenuItems.length > 0) {
        rebindNestedSubmenuItems(this, active.nestedSubmenuItems);
      }
    };
  }
  return hooks;
}

/**
 * When Obsidian groups section-prefixed items (like `selection.insert.langscape`)
 * into a generated parent submenu (`Insert`), it moves the `MenuItem` into the
 * submenu's `items` array without updating `item.menu`. Rebinding `item.menu`
 * lets clicking (desktop) or tapping (mobile sheet) a nested submenu item open
 * its submenu normally, and closing it when another sibling is selected.
 */
function rebindNestedSubmenuItems(menu: Menu, nestedItems: readonly InternalMenuItem[]): void {
  const topItems = (menu as InternalMenu).items;
  if (!Array.isArray(topItems)) return;

  for (const topEntry of topItems) {
    if (!topEntry || typeof topEntry !== "object") continue;
    const parentSubmenu = (topEntry as InternalMenuItem).submenu;
    if (!parentSubmenu || !Array.isArray(parentSubmenu.items)) continue;
    const childItems = parentSubmenu.items as unknown[];
    let reboundAny = false;
    for (const nested of nestedItems) {
      if (childItems.includes(nested)) {
        nested.menu = parentSubmenu;
        reboundAny = true;
      }
    }
    if (
      reboundAny &&
      typeof parentSubmenu.select === "function" &&
      !wrappedSubmenuSelects.has(parentSubmenu)
    ) {
      wrappedSubmenuSelects.add(parentSubmenu);
      const originalSelect = parentSubmenu.select;
      parentSubmenu.select = function (this: InternalMenu, index: number): void {
        originalSelect.call(this, index);
        const openSubmenu = this.currentSubmenu;
        if (!openSubmenu || !Array.isArray(this.items)) return;
        const selectedItem = this.items[index] as InternalMenuItem | undefined;
        if (selectedItem?.submenu !== openSubmenu) {
          this.closeSubmenu?.();
        }
      };
    }
  }
}

function enableInsertSubmenuForTableCell(menu: Menu): void {
  const internal = menu as InternalMenu;
  const configs = internal.submenuConfigs;
  const insertConfig = configs?.[NOTE_INSERT_PREFIX];
  if (insertConfig && insertConfig.disabled) {
    configs[NOTE_INSERT_PREFIX] = { ...insertConfig, disabled: false };
  }
  disableTableIncompatibleInsertItems(menu);

  // Core plugins (e.g. Bases) or other listeners registered after Langscape
  // may still append to `selection.insert.basic` / `selection.insert.advanced`
  // before Obsidian sorts the menu on show.
  registerMenuSortHook(menu).disableTableBuiltins = true;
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
  inTableCell?: boolean;
  inCodeBlock?: boolean;
  onInsertSyntaxTree: () => void;
  onInsertGloss?: () => void;
  onRecordAudio?: () => void;
  onSelectAudioFile?: () => void;
  onAddProperty?: () => void;
  onInsertFont: (font: FontRecord) => void;
}

/**
 * Populate Langscape's note inserts inside Obsidian's regular "Insert" submenu
 * (`selection.insert.*`). Non-font Langscape inserts live in their own section
 * below a separator (`selection.insert.langscape`), and loaded fonts live in a
 * dedicated section below another separator (`selection.insert.langscape-fonts`).
 */
export function addLangscapeNoteMenu(menu: Menu, actions: NoteMenuActions): void {
  const inTableCell = Boolean(actions.inTableCell);
  const hasAudioActions = Boolean(actions.onRecordAudio || actions.onSelectAudioFile);
  const sectionsToRegister =
    actions.fonts.length > 0
      ? [NOTE_INSERT_SECTION, NOTE_INSERT_FONTS_SECTION]
      : [NOTE_INSERT_SECTION];
  insertSectionsAfter(menu, NOTE_INSERT_PREFIX, sectionsToRegister);

  if (
    inTableCell &&
    (actions.fonts.length > 0 || Boolean(actions.onAddProperty) || hasAudioActions)
  ) {
    enableInsertSubmenuForTableCell(menu);
  }

  menu.addItem((item) => {
    item
      .setTitle(t("menus.syntaxTree"))
      .setIcon("lucide-network")
      .setSection(NOTE_INSERT_SECTION)
      .onClick(() => actions.onInsertSyntaxTree());
    if (inTableCell) item.setDisabled(true);
  });

  if (actions.onInsertGloss) {
    const insertGloss = actions.onInsertGloss;
    menu.addItem((item) => {
      item
        .setTitle(t("menus.gloss"))
        .setIcon("align-left")
        .setSection(NOTE_INSERT_SECTION)
        .onClick(insertGloss);
      if (inTableCell || actions.inCodeBlock) item.setDisabled(true);
    });
  }

  if (hasAudioActions) {
    let needsSelectFallback = false;
    menu.addItem((item) => {
      item.setSection(NOTE_INSERT_SECTION);
      const submenu = getItemSubmenu(item);
      if (submenu) {
        item.setTitle(t("menus.audio")).setIcon("audio-lines");
        registerMenuSortHook(menu).nestedSubmenuItems.push(item as InternalMenuItem);
        const closeAndRun = (callback: () => void) => {
          menu.hide?.();
          callback();
        };
        if (actions.onRecordAudio) {
          const onRecordAudio = actions.onRecordAudio;
          submenu.addItem((sub) => {
            sub
              .setTitle(t("menus.audioNewRecording"))
              .setIcon("mic")
              .onClick(() => closeAndRun(onRecordAudio));
          });
        }
        if (actions.onSelectAudioFile) {
          const onSelectAudioFile = actions.onSelectAudioFile;
          submenu.addItem((sub) => {
            sub
              .setTitle(t("menus.audioSelectFile"))
              .setIcon("file-audio")
              .onClick(() => closeAndRun(onSelectAudioFile));
          });
        }
        return;
      }

      if (actions.onRecordAudio) {
        const onRecordAudio = actions.onRecordAudio;
        item
          .setTitle(t("commands.recordAudio"))
          .setIcon("mic")
          .onClick(() => onRecordAudio());
        needsSelectFallback = Boolean(actions.onSelectAudioFile);
      } else if (actions.onSelectAudioFile) {
        const onSelectAudioFile = actions.onSelectAudioFile;
        item
          .setTitle(t("commands.selectAudioFile"))
          .setIcon("file-audio")
          .onClick(() => onSelectAudioFile());
      }
    });
    if (needsSelectFallback && actions.onSelectAudioFile) {
      const onSelectAudioFile = actions.onSelectAudioFile;
      menu.addItem((item) => {
        item
          .setTitle(t("commands.selectAudioFile"))
          .setIcon("file-audio")
          .setSection(NOTE_INSERT_SECTION)
          .onClick(() => onSelectAudioFile());
      });
    }
  }

  if (actions.onAddProperty) {
    const onAddProperty = actions.onAddProperty;
    menu.addItem((item) => {
      item
        .setTitle(t("menus.addProperty"))
        .setIcon("lucide-list-plus")
        .setSection(NOTE_INSERT_SECTION)
        .onClick(() => onAddProperty());
    });
  }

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
  onNewLexurgyFile?: () => void;
  onNewLashFile?: () => void;
  onNewPhonemeStats?: () => void;
}

/**
 * Populate the right-click "Langscape" submenu for creating Langscape files in
 * the File Explorer folder tree.
 */
export function addLangscapeFileMenu(menu: Menu, actions: FileMenuActions): void {
  if (!actions.onNewLexurgyFile && !actions.onNewLashFile && !actions.onNewPhonemeStats) return;
  menu.addItem((item) => {
    item
      .setTitle(LANGSCAPE_MENU_TITLE)
      .setIcon(LANGSCAPE_MENU_ICON)
      .setSection("action-primary");
    const submenu = getItemSubmenu(item);
    if (!submenu) return;

    if (actions.onNewLexurgyFile) {
      const handler = actions.onNewLexurgyFile;
      submenu.addItem((sub) => {
        sub
          .setTitle(t("menus.newLexurgyFile"))
          .setIcon("languages")
          .onClick(() => handler());
      });
    }
    if (actions.onNewLashFile) {
      const handler = actions.onNewLashFile;
      submenu.addItem((sub) => {
        sub
          .setTitle(t("lash.newScript"))
          .setIcon("terminal")
          .onClick(() => handler());
      });
    }
    if (actions.onNewPhonemeStats) {
      const handler = actions.onNewPhonemeStats;
      submenu.addItem((sub) => {
        sub
          .setTitle(t("phonstats.newFile"))
          .setIcon("bar-chart-2")
          .onClick(() => handler());
      });
    }
  });
}
