# Langscape

**A conlanger's toolkit for Obsidian.** Use your own writing systems, build syntax trees, and run sound changes without leaving your vault.

[Install in Obsidian](https://obsidian.md/plugins?id=langscape) · [GitHub releases](https://github.com/KeylimeVI/Langscape/releases) · [Changelog](CHANGELOG.md)

[![Langscape trailer: click to watch](docs/video/langscape-trailer-poster.jpg)](docs/video/langscape-trailer.mp4)

[Watch the trailer](docs/video/langscape-trailer.mp4) · [Visual credits](https://github.com/KeylimeVI/Langscape/blob/trailer/trailer/README.md#visual-credits)

## Features

| Writing systems | Lexurgy workbench |
| --- | --- |
| ![Tengwar rendered directly in an Obsidian note](docs/screenshots/writing-systems.webp) | ![The Lexurgy test bench showing input, output, and a rule-by-rule trace](docs/screenshots/lexurgy.webp) |
| Drop a font into your vault, configure its writing direction (LTR, RTL, or top-to-bottom), and apply it inline, across multi-line paragraphs with `{nickname: text}` (`Shift+Enter` for newlines), or to the whole note with `langscape-font`. | Edit `.lsc` files with syntax highlighting and live validation. Test words and see which rules changed them. Lexurgy runs locally. |

| Lash automations | Syntax trees |
| --- | --- |
| ![A recipe and the note it generated in the Later forms folder](docs/screenshots/automations.webp) | ![A Quenya sentence tree with four Tengwar leaves](docs/screenshots/syntax-trees.webp) |
| Build [Lash scripts](docs/automation-language.md) visually or in code to batch-run Lexurgy, copy or update notes, and look up glosses—with preview diffs and undo. Existing `.recipe` files still work and offer one-click conversion to `.lash`. | Create and edit syntax trees directly in your notes with `{tree: S(NP, VP)}`. Labels can use custom fonts too. |

You can also **merge and split cells in Markdown tables** without converting the table to HTML.

Use **Langscape: Create phoneme statistics** (or right-click a folder → **Langscape → New phoneme statistics**) to create a `.phonstats` file that analyzes phoneme frequencies, positions, bigrams, and word lengths from your notes using custom phonemes/digraphs or a Lexurgy `.lsc` phonology.

On desktop, use **Langscape: Create Lash script** (or right-click a folder → **Langscape → New Lash script**) to create a `.lash` automation script.

Use **[Langscape: Export for Quartz](docs/quartz.md)** to prepare a website from your vault files. Everything portable is included by default; exclude paths in `.langscape/publish.json` or from the Publishing settings list. The export runs locally and doesn't upload your vault.

**[Langscape: Publish with Langscape](docs/quartz.md#publish-with-langscape)** uploads the same selection to a Langscape hosting server and publishes it as a website. Hosting is optional and isn't required for any other feature.

## Get started

1. On desktop Obsidian **1.15.0 or later**, open **Settings → Community plugins**, search for **Langscape**, then install and enable it.
2. Run **Langscape: Create starter vault** from the command palette to try a demo. Java and Lexurgy aren't needed for fonts, trees, or tables.
3. To run sound changes, install [Java 17+](https://adoptium.net/temurin/releases/) and extract the [official Lexurgy distribution](https://github.com/def-gthill/lexurgy/releases). In **Settings → Langscape → Lexurgy → Advanced**, set the Lexurgy path if it isn't detected, then click **Test**. Langscape doesn't bundle or install Lexurgy.

For manual installation, download `main.js`, `manifest.json`, and `styles.css` from [GitHub Releases](https://github.com/KeylimeVI/Langscape/releases) and place them in `<vault>/.obsidian/plugins/langscape/` (or your vault's custom configuration folder).

## Contributions

Langscape is open source under the [MIT license](LICENSE), but I accept pull requests only rarely. GitHub gets a lot of low-effort AI-generated contributions, and I want to keep Langscape focused rather than let it grow bloated. Please [open an issue](https://github.com/KeylimeVI/Langscape/issues) before starting a patch. Small, tested fixes for an agreed problem are more likely to be accepted than unsolicited features or rewrites.

## Privacy

Langscape checks local paths for Java and Lexurgy, including locations outside your vault, and runs them as local processes. Rules and words are passed to Lexurgy locally, not uploaded. The in-app Docs tab fetches public manual pages from [lexurgy.com](https://www.lexurgy.com/sc/docs) and examples from `raw.githubusercontent.com`. Vault fonts load locally; older font entries configured with a URL still load from that host. Langscape has no telemetry.

**Publish with Langscape** requires signing in with Google or Discord in Publish Settings before uploading. Your account session is stored in Obsidian's Secret Storage and only contacts the publishing server when you open **Publish settings** or click **Update**. Local desktop **Preview** runs directly on your machine without an account and does not upload your vault.
