---
name: langscape-context-menus
description: Place Langscape actions in the correct Obsidian context menu and section. Use when changing note right-click inserts, vault font choices, table actions, or File Explorer creation actions.
---

# Obsidian context menus

## Note right-click menu (`editor-menu`)

Put Langscape note inserts inside Obsidian's native **Insert** submenu (`selection.insert.*`). Define them in [`src/ui/menus.ts`](../../../src/ui/menus.ts) and register them from [`src/main.ts`](../../../src/main.ts).

- Put non-font inserts such as Syntax tree in `NOTE_INSERT_SECTION` (`selection.insert.langscape`).
- Put loaded vault and custom fonts in `NOTE_INSERT_FONTS_SECTION` (`selection.insert.langscape-fonts`), below the other Langscape inserts.
- Register both section names directly after Obsidian's existing `selection.insert.*` sections. This keeps them inside one native submenu, separated from Obsidian's built-in inserts and from each other.
- Editing an existing element is not an insert. Keep context-sensitive actions such as **Merge cells** and **Split cells** outside the Insert submenu.

## Folder right-click menu (`file-menu`)

Put every Langscape file creation action, such as **New Lexurgy file** and **New recipe**, in the File Explorer's **Langscape** submenu. Its builders live in [`src/ui/menus.ts`](../../../src/ui/menus.ts) and are registered from [`src/desktop.ts`](../../../src/desktop.ts).

Use the [menu tests](../../../tests/unit/menus.test.ts) to verify grouping and ordering changes.
