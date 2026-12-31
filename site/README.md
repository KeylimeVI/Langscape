# Langscape website

The site uses plain HTML, CSS, and JavaScript. The homepage plays six silent excerpts from the v1.1 trailer in sequence, loading each clip only when needed. Reduced-motion and data-saving visitors start on stills. The full trailer loads only when requested. The build packages the media from `site/media/keynote/` and bundled fonts, and fingerprints CSS and JavaScript. The output doesn't use analytics or a hosted font service.

Full trailer music: [Shadows and Dust by Scott Buckley](https://www.scottbuckley.com.au/library/shadows-and-dust/) — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), excerpt 2:11–3:11. Keep the attribution with the player.

## Preview

With Node.js 22 or newer, from the repository root:

```sh
npm run build:site
npx serve site-dist
```

Open the URL printed by the preview server. Do not serve or upload the entire repository; publish only the contents of `site-dist/`.

## Deploy to GitHub Pages

1. Push the site source and the [Pages workflow](<../.github/workflows/pages.yml>) to `main` in the Langscape repository.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Go to **Actions → Deploy website → Run workflow**, select `main`, and run it. The job shows the deployed URL (normally `https://keylimevi.github.io/Langscape/`). After pushing updates, start a new run with **Run workflow**. **Re-run jobs** uses the old commit.

All site links use relative paths so the same build works under `/Langscape/` and at the root of a custom domain. **Docs** lives at `/docs/` relative to the site root.
