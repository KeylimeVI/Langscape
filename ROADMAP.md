# Langscape Roadmap

Persistent backlog of future goals and planned features for Langscape.

> **For agents:** Keep this file updated as roadmap items are added, started, or completed. Use any built-in/session task list only for temporary per-turn implementation steps—not as a replacement for this file.

## Release 1.1

- [ ] Tutorial/showcase video
- [ ] Static site service
  - [x] Verify the [Langscape Quartz plugin](https://github.com/KeylimeVI/langscape-quartz) on a real Quartz site.
  - [x] [Export for Quartz](docs/quartz.md) — local ZIP of supported vault files with vault-wide exclusions, plus a settings-only option.
  - [x] [Publish with Langscape](docs/quartz.md#publish-with-langscape) from Obsidian Settings, with a homepage picker, configurable property visibility, previews, publish/update, unpublish and an opt-in public catalogue. Hosted pages support Explorer, Search, Dark mode, Obsidian Bases (`.base`), interactive `.phonstats`, read-only `.lash`, and `.lsc` sound changes.
  - [x] [One-click local desktop preview](docs/quartz.md#desktop-preview) using an automatically cached Quartz runtime; hosted previews are explicit on desktop and the only option on mobile.
  - [x] Deploy the [beta hosting service](hosting/README.md) to Cloudflare.
  - [ ] Collect feedback from beta publishers.
  - [ ] Finish Stripe Live Mode cutover — Google & Discord OAuth accounts (10 vaults on Pro), `api.langscape.dev`, Obsidian multi-vault UI, and Stripe Test Mode ($3/month & $24/year) are live; awaiting Stripe Live Mode switch.
- [x] [New trailer](site/media/keynote/trailer.mp4) — v1.1 film and six interactive homepage previews.

## Backlog

- [ ] Built-in Aligner
- [ ] Automatically pull IPA audio from Wikipedia
- [ ] Lisc sound change applier (Rust WASM)
- [ ] Built-in word generator
- [ ] Historical language timeline
- [ ] Vault template

## In Progress

<!-- Move items here while actively being built. -->

## Done

- [x] Phoneme statistics viewer — dedicated `.phonstats` file type with a horizontal-axis frequency bar chart + hover tooltips, single compact summary strip, three-dots menu for views/extra positional stats/table/exports, dropdown input selector defaulting to a multiline word list (supporting all Lash input sources), custom phoneme groups (Consonants/Vowels by default), and Lexurgy `.lsc` feature/class selection with auto-assigned group & feature-tensor colors and single-group filtering.
- [x] Quick audio recorder & audio file insert — **Insert → Audio → New recording** (simple microphone recorder popup with playback preview and one-click insert) and **Insert → Audio → Select file** (search/preview vault audio files or import from device), plus matching commands.
- [x] [Lash scripting language](docs/automation-language.md) — desktop Code editor (syntax highlighting, IDE autocomplete) + recursive Visual builder (multi-load/multi-save, per-block code view, undo/redo), batch bindings, `><<` in-place transforms, Markdown constructors and merges, dictionary lexer, Lexurgy and callable `.lash` script stages, sequential pipelines, file-explorer Run button, and preview/apply/undo.
