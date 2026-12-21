# Publish Langscape notes with Quartz

**Langscape: Export for Quartz** saves a local copy of the notes you choose to publish. The [Langscape plugin for Quartz](https://github.com/KeylimeVI/langscape-quartz) renders writing systems, syntax trees, merged tables, WebM audio, phoneme statistics (`.phonstats`), read-only Lash scripts (`.lash`), and Lexurgy sound changes (`.lsc`) alongside Quartz's built-in Explorer folder tree, Search, and Obsidian Bases (`.base`) dictionaries. You can preview the result without opening a hosting account.

Want Langscape to host your site? Use [Publish with Langscape](#publish-with-langscape) instead. Publishing and online previews don't require Git or Node.js.

## 1. Choose your pages in Obsidian

Every portable file in the vault is included by default. To leave something out, add its path to the hidden file `.langscape/publish.json`:

```json
{
  "exclude": ["Private/", "Notes/secret.md", "Fonts/Unlicensed.woff2"]
}
```

A trailing slash excludes a folder and its contents; any other entry excludes one exact file. The Publishing section under **Settings → Langscape** edits this list for you. Hidden files, `.obsidian`, `node_modules`, and nested vaults are never included.

Use a published `index.md` at the top of your vault for a custom homepage. Otherwise, Langscape adds a homepage to the ZIP listing public notes by **file path**. It doesn't change your vault's notes.

Open the command palette and run **Langscape: Export for Quartz**. Expand **Review files**, check the names, then click **Export ZIP**. Look for `langscape-quartz.zip` at the top of the vault. Repeat exports get a number instead of overwriting earlier files.

### What leaves the vault?

Langscape doesn't upload anything. Your usual vault sync or backup service may copy the export. Before sharing it, check the following:

- **Notes:** Every Markdown file is included. Frontmatter is preserved safely (except control properties Quartz manages), and each file is copied in full, including properties, comments, link targets and any private text within it.
- **Media and other files:** Audio, images, `.base`, `.phonstats`, `.lash`, `.lsc`, fonts, and other portable vault files are included and downloadable by default. Use `.langscape/publish.json` to exclude any of them.
- **Fonts:** All vault font files are included, including fonts not configured for inline rendering, so visitors can download them. Remote fonts are not fetched.

The ZIP limit is **64 MiB of source files** because the archive is assembled in memory. This isn't a hosting quota.

## 2. Set up Quartz once

Use a project folder **outside your vault**. For a new site, install Git, Node.js 24 and npm 11, then run the following commands. Replace `example.com` with your site hostname when you have one.

```sh
git clone --depth 1 --branch v5.5.0 https://github.com/jackyzha0/quartz.git quartz
cd quartz
npm ci
npx quartz create --template obsidian --strategy new --baseUrl example.com
```

If you already have a Quartz 5 site, skip the commands above. From the project root, install the companion plugin if it isn't already installed:

```sh
npx quartz plugin add github:KeylimeVI/langscape-quartz
npx quartz plugin install
```

## 3. Preview and publish

Extract the ZIP **beside** `quartz.config.yaml`, replacing the sample homepage on a new site. Check the layout before building:

```text
quartz.config.yaml
langscape.json             # exported settings
langscape-fonts/           # only if you selected fonts
content/
  index.md
  ...                      # your pages and media
```

Keep `langscape.json` and `langscape-fonts/` **outside** `content/`. Quartz can serve files inside `content/` directly, including settings files. Never copy your `.obsidian` folder or plugin data into the site. Quartz can also discover fonts already in `content/`, so check for unrelated files on existing sites.

In Quartz 5.5 the plugin's `treeAlignment` option defaults to `center` and overrides the exported setting. For left-aligned trees, set `treeAlignment: left` under the Langscape plugin's existing `options:` in `quartz.config.yaml`.

```sh
npx quartz build --serve
```

Open the local address printed by Quartz. Check page links, scripts, trees and recordings. To publish, stop the preview, run `npx quartz build` and deploy **only the generated `public/` folder** to a static host. The ZIP is source material, not the finished site. A public Git repository would also expose source files and their history.

**Updating or removing a page:** Uncheck `publish` in Obsidian and export again. Replace the previous export's files instead of merging the two snapshots: old pages, media and fonts otherwise stay in the project. Preserve any unrelated site files. Rebuild, redeploy the complete output and check that the old URL is gone.

## Settings only

Already maintaining a site by hand? **Export settings (JSON)** saves `langscape.json` without copying notes, media or font binaries. It includes tree alignment and the selected fonts' vault-relative paths, family names, nicknames, directions and heading preferences. Place it at the Quartz project root, rename any numbered copy to `langscape.json`, and supply the selected fonts at those paths relative to the project root or edit the paths to match your site.

## Publish with Langscape

Langscape hosting builds your site with Quartz and the Langscape plugin. You don't need Git, Node.js or a hosting account.

1. Open **Settings → Langscape → Publishing** or run **Langscape: Publish with Langscape**. Enable a Free site or connect an existing site with its token. Obsidian stores the token in Secret Storage. Connecting doesn't upload anything.
2. Set the **Site title**, even on a Free site with an assigned address. Pick any included Markdown note as the **Homepage**. It keeps its original URL; visitors to the site root open that note. Without a selection, Langscape uses root `index.md` if included, or generates a list of pages.
3. Under **Except**, exclude individual files or whole folders. Use **Rescan** if you add or rename files while the panel is open. In **⋯**, turn off **Show Markdown properties** if you don't want a properties panel. `title` and `modified` never appear in the panel, and there is no panel if no other properties remain. This affects display only: the upload still includes properties, and Bases can still use them. The homepage, exclusions and property preference are stored in `.langscape/publish.json`.
4. On desktop, click **Preview on this device** and open the `127.0.0.1` link. See [one-time setup](#desktop-preview-setup) below. No preview files are uploaded. For a shareable link, use **⋯ → Preview online**; on mobile, **Preview online** is the only option. Anyone with an online preview link can view it for 30 minutes. Neither preview changes your live site or catalogue listing.
5. Click **Publish** (or **Update site**). Each publish replaces the whole previous version, so pages you remove or exclude go offline.

**Catalogue:** Sites are unlisted by default. Check **List this site in the public catalogue** to add a title, description, tags and up to 12 highlighted folders. Unlisted sites and unhighlighted folders can still be viewed by anyone with the URL. To keep a page offline, add it to `.langscape/publish.json` exclusions.

**Appearance & tiers:** Free hosted sites use Light and Dark mode (with a top-right theme toggle) and display a small **Made with Langscape** link beneath the vault title. Pro sites unlock **Appearance & theme** in the publish modal: 10 curated theme presets (with open-license fonts, artwork, and subtle UI motion), custom accent color, solid background color or vault background image (up to 4 MB), sanitized custom CSS (up to 16 KB, with `@import` and external `url()` directives stripped), and the option to hide the Langscape link. Both tiers honor each vault font's existing header-bold setting.

**Unpublish** takes the site offline and removes its listing. Your vault doesn't change.

Limits: Free sites allow up to 10 MB, 20 MiB built output, and 750 files; Pro sites allow up to 1 GiB, 10,000 files, and themes. Sites can't run their own scripts, external CSS imports, or arbitrary Quartz plugins.

### Desktop preview setup

Install **Git** and **Node.js 24** (with npm 11), then run the following in a folder outside any vault or sync folder. This installs the same pinned Quartz renderer as online publishing. Only this setup needs internet access.

```sh
git clone --branch beta https://github.com/KeylimeVI/Langscape.git Langscape-preview
cd Langscape-preview
npm --prefix hosting/runner ci
npm --prefix hosting/runner run setup
```

In **Settings → Langscape → Publishing → ⋯ → Local preview setup**, enter the absolute path to `Langscape-preview/hosting/local-preview.mjs` from that checkout. Only use a renderer you installed and trust. If Obsidian cannot find Node, enter the absolute path to your Node executable (on Unix, `command -v node`; on Windows, `where.exe node`). These paths are saved on this device, not in the vault. You don't have to start a separate terminal process for each preview.

Preview works without an account. When disconnected, it uses the default Free appearance and limits; when connected, it uses the site's tier and the current selections in the panel. Each preview replaces the previous local preview, and its link expires after 30 minutes or when you close Obsidian. If local rendering fails, Langscape does not switch to online preview or upload anything.
