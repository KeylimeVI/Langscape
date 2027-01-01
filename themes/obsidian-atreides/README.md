# Atreides — an Obsidian theme for Langscape

A standalone Obsidian theme built to the House Atreides & Caladan Imperial Charter
visual standard used across Langscape. It is fully offline: no `@import`, no remote
fonts, and no network assets.

- **Dark theme — "House Atreides":** near-obsidian charcoal (`#050607`), elevated slate
  surfaces (`#0a0b0c` / `#0f1112`), deep pine-teal (`#1a3129` / `#234237`), burnished
  champagne gold (`#c4b08b` / `#e4d7bc`), warm ivory ink (`#e5ded0` / `#d3cec3`), muted
  stone (`#9fa4a0`), and gold hairline borders.
- **Light theme — "Caladan":** parchment (`#f3efe6` / `#faf7f0` / `#ece6d9`), pine-teal
  (`#1d4538`), antique gold (`#876d3f` / `#a68852`), and ink (`#141716` / `#252b28`).

## Installation

1. In your Obsidian vault, create the theme folder if it does not exist:

   ```text
   <vault>/.obsidian/themes/Atreides/
   ```

2. Copy `manifest.json` and `theme.css` into that folder:

   ```text
   <vault>/.obsidian/themes/Atreides/manifest.json
   <vault>/.obsidian/themes/Atreides/theme.css
   ```

3. Open **Settings → Appearance → Themes**, click the reload button if the theme list was
   already open, and select **Atreides**.
4. Switch between Obsidian's **Dark** and **Light** base modes to choose **House Atreides**
   (dark) or **Caladan** (light).

## Typefaces

The theme prefers **Marcellus** for display headings, **Inter** for interface and body
text, and **IBM Plex Mono** for registers, labels, and code. If those fonts are not
installed on your system, it falls back to Georgia, the system sans, and the system
monospace respectively. Nothing is downloaded.

## Langscape compatibility

Atreides is designed to sit beside the Langscape plugin:

- It never sets `font-family` on `.langscape-font` or `.langscape-note-font`, and it does
  not override Langscape's `disableHeaderBold` option. Font choices made in Langscape or
  Obsidian's own editor settings remain in control of note, gloss, and syntax-tree text.
- Syntax trees, interlinear glosses, the Lexurgy sound-change workbench, LASH, and
  Phonstats cards, tables, chips, buttons, and tooltips are restyled with the charter
  surfaces and gold hairlines.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Obsidian theme manifest. |
| `theme.css` | The complete dark and light theme. |
| `README.md` | Installation and palette notes. |
