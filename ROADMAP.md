# Langscape Roadmap

Persistent backlog of future goals and planned features for Langscape.

> **For agents:** Keep this file updated as roadmap items are added, started, or completed. Use any built-in/session task list only for temporary per-turn implementation steps—not as a replacement for this file.

## Backlog

- [ ] Built-in Aligner
- [ ] Automatically pull IPA audio from Wikipedia
- [ ] Lisc sound change applier (Rust WASM)
- [ ] Built-in word generator
- [ ] Tutorial/showcase video
- [ ] Static site service
- [ ] Historical language timeline

## In Progress

<!-- Move items here while actively being built. -->

## Done

- [x] Phoneme statistics viewer — dedicated `.phonstats` file type borrowing Lash GUI input chips (folder properties, folder titles, note properties, note text, or word lists), supporting custom phonemes/digraphs/trigraphs with greedy longest-match or pulling phonology directly from a Lexurgy `.lsc` file (`Symbol`, `Diacritic`, `Class`), showing frequency bars, word coverage, initial/medial/final positions, bigrams, word lengths, unused/unmatched indicators, and Markdown/CSV copy.
- [x] Quick audio recorder & audio file insert — **Insert → Audio → New recording** (simple microphone recorder popup with playback preview and one-click insert) and **Insert → Audio → Select file** (search/preview vault audio files or import from device), plus matching commands.
- [x] [Lash scripting language](docs/automation-language.md) — desktop Code editor (syntax highlighting, IDE autocomplete) + recursive Visual builder (multi-load/multi-save, per-block code view, undo/redo), batch bindings, `><<` in-place transforms, Markdown constructors and merges, dictionary lexer, Lexurgy and callable `.lash` script stages, sequential pipelines, file-explorer Run button, and preview/apply/undo.
