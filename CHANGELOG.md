# Changelog

## 1.1.0

- **Lash scripting & visual pipeline builder (`.lash`):** Automate vault-wide sound changes, word generation, and lexicon updates with a visual node builder, live preview, undoable runs, and one-click File Explorer run buttons.
- **Interlinear glosses (`gloss` / `ngloss`):** Live Preview interactive gloss editor and Reading View renderer with custom vault font support and automatic coexistence with `ling-gloss`.
- **Phoneme distribution analysis (`.phonstats`):** Interactive phoneme frequency charts and corpus analysis directly inside Obsidian.
- **Quick audio recording & file picker:** Record pronunciation clips or insert existing vault audio directly from the editor Insert menu.
- **Langscape Publish & Catalogue:** Publish vaults to `langscape.dev` with Google/Discord sign-in, multi-site management, local desktop preview, custom themes (including Atreides), and the community Catalogue.
- **Obsidian 1.16 compatibility:** Full desktop and mobile compatibility verified on Obsidian 1.16.2.

## 1.0.10

- Address Obsidian store automated review findings: replace `innerHTML` in gloss rendering with `parse5` `parseFragment` + Obsidian DOM helpers, remove inline style assignments and `execCommand` fallback in Lash visual controls, upgrade `parse5` to `8.1.1`, use Obsidian `createEl`/`createSvg` helpers and `window` timers, tighten TypeScript types and `Platform.isDesktop` guards, rename the publish command ID to `publish-site`, and remove `:has()` and `!important` from `styles.css`.

## 1.0.9

- Pre-1.1.0 compatibility release for Obsidian 1.16 (desktop and mobile): switch esbuild bundle target to browser so third-party libraries do not emit top-level Node built-in `require()` calls on Obsidian Mobile, avoid synchronous scroll dispatch during CodeMirror editor updates, handle `FileManager#trashFile()` boolean returns, and upgrade `obsidian` API typings to `1.16.0`.

## 1.0.8

- Add a `...` options menu to each font in **Settings → Langscape → Fonts** with a **Disable bolding in headers** toggle so single-weight custom fonts render at normal weight in Markdown headings across Reading View and Live Preview.

## 1.0.7

- Address Obsidian store automated review findings: move syntax tree feature subtext input height into CSS, remove the deprecated settings `display()` override in favor of `getSettingDefinitions()`, use Obsidian DOM helpers for the floating Bases font preview, replace regex lookbehind in Markdown table cell escaping for older iOS compatibility, bind patched table widget methods, guard desktop `node:*` imports with `Platform.isDesktop`, and tighten TypeScript type checks.

## 1.0.6

- Move note inserts (Syntax tree and loaded custom fonts) into Obsidian's native **Insert** submenu, group file creation actions into a **Langscape** File Explorer submenu, and enable the font insert submenu inside Markdown table cells.
- Add plaintext font editing with a live custom-font preview popover across Live Preview notes, Markdown table cells, and Obsidian Bases property cells (including the **Insert font text** command in Bases).
- Add `[]` feature subtext and hover controls to syntax tree nodes.
- Localize Langscape across 33 Obsidian locales.
- Allow merged Markdown table cells to span across the header row and fix rectangular drag selection across merged cells in Live Preview.

## 1.0.5

- Add declarative setting definitions (`getSettingDefinitions`) so Langscape settings appear in Obsidian's settings search.
- Address Obsidian store review warnings: use Obsidian DOM helpers (`createEl`/`createDiv`/`createSpan`/`createSvg`/`createFragment`), remove `!important` and `:has()` from plugin styles, guard desktop-only `node:*` imports behind `Platform.isDesktopApp`, use cross-window `.instanceOf(...)` checks, and tighten TypeScript type narrowing.
- Move the Remotion trailer project to a dedicated `trailer` branch.

## 1.0.4

- Enable a mobile reading preview for vault fonts, syntax trees, and merged tables. The Lexurgy workbench and sound-change recipes remain desktop-only.
- Fix vault font discovery repeatedly listing fonts under symlinked directories or nested `.obsidian` vaults.
- Rebuild font loading to register vault fonts from binary `ArrayBuffer` data across all windows (fixing Settings font previews in Obsidian 1.15), update open notes live on font or nickname changes, pick valid preview glyphs from each font's `cmap`, surface font decode errors inline, and allow deleting vault fonts from Settings.

## 1.0.3

- Fix IPA and accented characters turning into question marks in Lexurgy results and rule traces on systems with a non-UTF-8 console.

## 1.0.2

- Remove the duplicate plugin-name heading in settings.

## 1.0.1

- Register vault fonts without injecting stylesheets, including in popout windows.
- Render Lexurgy documentation without assigning remote HTML to the DOM.
- Preserve tab placement on unload and save tree alignment and workbench width per vault.
- Use Obsidian settings headings and stylesheet rules for tree editing.
- Attest the three plugin release assets. The beta installer still uses the repository ZIP.

## 1.0.0 — first stable release

- Custom writing-system fonts discovered anywhere in the vault, with inline
  `{nickname: text}` spans, note-level `langscape-font` frontmatter, Live
  Preview, Reading view, exported HTML, and Bases support.
- Font-aware clipboard: copying rendered font text includes the inline font
  markup so pasting it back into a note keeps the font.
- Merged Markdown table cells with `<`, `^`, and `>` markers, rectangular
  drag/Shift selections, native merge/split menus, and a Source-mode command
  menu.
- Table-cell font rendering while editing, including after leaving a cell.
- Syntax trees rendered and edited in Live Preview, with font labels, drag and
  drop, sibling insertion, alignment, and horizontal scrolling.
- Lexurgy integration with a native `.lsc` editor, syntax highlighting, live
  validation, test bench, and rule traces. Install the official Lexurgy CLI separately or keep using an existing installation.
- Native `.recipe` cards for applying ordered Lexurgy changes to a property on
  Markdown notes and saving or refreshing copies in a separate folder.
- Guided starter vault with a demo recipe, font, syntax tree, and Lexurgy
  changes.
- Desktop-only Obsidian 1.15+ build; package, install, and headless test scripts.

## 0.1.0

- Initial development release.
