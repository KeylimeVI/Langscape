---
name: langscape-hosted-rendering
description: Debug, change, or verify the Quartz renderer used by Langscape publishing and desktop localhost preview, including missing syntax trees, Explorer behavior, homepage selection, and Markdown properties.
---

# Langscape hosted rendering

- **Symptom:** A valid `{tree: ...}` line renders as literal text when prose or an invalid tree shares its Markdown paragraph. A clean standalone test can pass while the real page still fails.
- **Cause:** The pinned Langscape Quartz plugin handles a paragraph as a unit; it skips transformation if another line in that paragraph is not a valid tree.
- **Fix:** `hosting/runner/syntax-trees.mjs` isolates valid top-level tree lines in the renderer's temporary content copy using Markdown node positions and the pinned tree parser. Do not rewrite the user's vault or split fenced code, inline code, or nested Markdown block structure. Leave invalid syntax visible as text.
- **Verify:** Run `npm --prefix hosting/runner test` against the prepared pinned engine. The mixed-paragraph integration test builds real Quartz and checks for both rendered SVG-tree markup and the untouched invalid/code lines. The Docker build runs the same tests offline. After deploying, use an unlisted preview with synthetic notes to check the live image, not just the catalogue status.

Publish options live in `.langscape/publish.json` in the vault. The upload carries only the active `homepage` and a non-default `showProperties` flag in `langscape.json`, not the local exclusions. A custom homepage opens the existing rendered note by its normal slug, so relative links still resolve. The property toggle changes rendering, not the data available to Bases or the contents of the upload.

Desktop preview runs `hosting/local-preview.mjs` with a packaged Node 24 and the same prepared engine as hosting. It installs on the first Preview click from the platform-specific GitHub release asset named by `hosting/preview-release.json`. Check the release's asset and SHA-256 digest if installation fails; change the tag for changes to the shipped runtime and don't replace already published assets in place. The plugin streams one vault ZIP to stdin and holds the pipe open for the preview lifetime. The companion prints a scoped `127.0.0.1` URL only after the build succeeds. A local failure must never fall back to the hosted upload. Run `node --test hosting/tests/local-preview.test.mjs` (with hosting test dependencies and a prepared engine installed) to verify real Quartz paths, scripts, media, and cleanup on EOF; check it did not skip engine-dependent cases.

- If a packaged preview exits before ready, `scripts/smoke-preview-runtime.mjs` retries the build with a synthetic export and captures the child error. The desktop runtime workflow adds that error to the public job annotations; production preview discards child logs so private note text is not reported. Windows completed the Quartz build but failed `Unexpected output path` because `readdir` emits native separators. `sitePath` in `hosting/runner/output.mjs` converts only native separators to `/` before ZIP validation. Verify against both Windows builds in the desktop packaging workflow; a Linux-only build cannot catch this regression.

Use `langscape-homelab-tools` for Docker/Wrangler access. Already published snapshots are static; use a fresh preview or republish to verify a renderer change.
