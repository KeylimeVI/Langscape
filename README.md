# Langscape

**A conlanger's toolkit for Obsidian.** Write in your own scripts, gloss examples, build syntax trees, evolve sounds, analyze phonology, and publish your vault—all without leaving Obsidian.

[Install in Obsidian](https://obsidian.md/plugins?id=langscape) · [Documentation](https://keylimevi.github.io/Langscape/docs/) · [Catalogue](https://api.langscape.dev/catalogue) · [GitHub releases](https://github.com/KeylimeVI/Langscape/releases) · [Changelog](CHANGELOG.md)

[![Langscape trailer: click to watch](docs/video/langscape-trailer-poster.jpg)](docs/video/langscape-trailer.mp4)

[Watch the trailer](docs/video/langscape-trailer.mp4) · [Visual credits](https://github.com/KeylimeVI/Langscape/blob/trailer/trailer/README.md#visual-credits)

## Features

| Custom fonts | Interlinear glosses |
| --- | --- |
| ![Custom Tengwar and Gothic fonts rendered in Obsidian](docs/screenshots/writing-systems.webp) | ![Aligned interlinear gloss in Obsidian](docs/screenshots/glosses.webp) |
| Drop any `.ttf`, `.otf`, `.woff`, or `.woff2` font into your vault, set its writing direction (LTR, RTL, or vertical) in settings, and insert it via **Insert → [your font]**—including inside tables, trees, glosses, and Obsidian Bases. | Right-click and choose **Insert → Gloss** to edit aligned tiers, translations, and custom fonts right in Live Preview. Uses the same format as mijyuoon’s **Interlinear Glossing** plugin (disable it to use Langscape’s gloss UI). |

| Syntax trees | Lexurgy workbench |
| --- | --- |
| ![A Quenya syntax tree with grammatical subtext](docs/screenshots/syntax-trees.webp) | ![Lexurgy editor and test bench with rule-by-rule trace](docs/screenshots/lexurgy.webp) |
| Choose **Insert → Syntax tree** and edit directly in Live Preview: click labels to rename, hover to add children or grammatical subtext, drag subtrees to reorder, and use custom fonts in labels. | Edit `.lsc` files on desktop with syntax highlighting, live validation, an in-app Lexurgy manual, and a **Test bench** with rule-by-rule tracing. Runs locally via your own Lexurgy install. |

| Lash automations | Phoneme statistics |
| --- | --- |
| ![Lash visual automation builder and workbench](docs/screenshots/lash.webp) | ![Phoneme distribution chart grouped by Lexurgy phonology](docs/screenshots/phoneme-stats.webp) |
| Build `.lash` scripts visually or in [code](docs/automation-language.md) on desktop to batch-run sound changes on a Base dictionary, convert glossed sentences to surface forms, apply fonts, and more—with **Preview**, **Apply**, and **Undo**. | Create `.phonstats` files to inspect phoneme frequencies, positions, bigrams, and word lengths from word lists or vault notes using custom groups or a Lexurgy `.lsc` phonology, with Markdown and CSV export. |

| Publish your vault | Langscape Catalogue |
| --- | --- |
| ![Published Quenya Field Archive website with the Atreides theme](docs/screenshots/publishing.webp) | ![Public Langscape Catalogue listing conlang vaults](docs/screenshots/catalogue.webp) |
| Turn your vault into a website with fonts, trees, glosses, audio, Bases, and stats—no Git or Node.js required. Preview locally on desktop for free, publish online with Free or Pro tiers, or [export for Quartz](docs/quartz.md). | Published sites are unlisted by default. Opt in from Publish settings to share your vault in the public [Langscape Catalogue](https://api.langscape.dev/catalogue) with tags, banners, and stars. |

**Also included:**
- **Audio recordings:** Right-click and choose **Insert → Audio → New recording** to record pronunciation from your microphone, or **Select file** to embed an existing clip.
- **Merged table cells:** Select cells in a Markdown table and right-click **Merge cells** or **Split cells** while keeping your note plain Markdown.

## Get started

1. In **Obsidian 1.15.0 or later**, open **Settings → Community plugins**, search for **Langscape**, then install and enable it.
2. Run **Langscape: Create starter vault** from the command palette to add a `Langscape Demo` folder with sample notes, a font, a syntax tree, and (on desktop) a Lexurgy file and Lash script.
3. Fonts, glosses, trees, audio, phoneme statistics, tables, and publishing work on both desktop and mobile. For **Lexurgy** and **Lash** on desktop, install [Java 17+](https://adoptium.net/temurin/releases/) and the [official Lexurgy CLI](https://github.com/def-gthill/lexurgy/releases), set their paths in **Settings → Langscape → Lexurgy** if needed, and click **Test**.

See the [full documentation](https://keylimevi.github.io/Langscape/docs/) for details on every feature. For manual installation, download `main.js`, `manifest.json`, and `styles.css` from [GitHub Releases](https://github.com/KeylimeVI/Langscape/releases) and place them in `<vault>/.obsidian/plugins/langscape/`.

## Contributions

Langscape is open source under the [MIT license](LICENSE), but I accept pull requests only rarely. GitHub gets a lot of low-effort AI-generated contributions, and I want to keep Langscape focused rather than let it grow bloated. Please [open an issue](https://github.com/KeylimeVI/Langscape/issues) before starting a patch. Small, tested fixes for an agreed problem are more likely to be accepted than unsolicited features or rewrites.

## Privacy

Langscape has no telemetry. Fonts, glosses, trees, audio, phoneme statistics, and tables stay completely local. On desktop, Lexurgy and Lash run against local processes; the in-app Lexurgy **Docs** tab fetches public manual pages from [lexurgy.com](https://www.lexurgy.com/sc/docs) and examples from `raw.githubusercontent.com`.

Desktop publishing **Preview** downloads the pinned Quartz preview runtime from Langscape’s GitHub releases without uploading your vault. Online **Publish with Langscape** is optional—it signs in via Google or Discord, stores your session in Obsidian’s Secret Storage, and only contacts `api.langscape.dev` when you open **Publish settings** or click **Update**.
