# Publish Langscape notes with Quartz

**Langscape: Export for Quartz** saves a local copy of the notes you choose to publish. The [Langscape plugin for Quartz](https://github.com/KeylimeVI/langscape-quartz) renders writing systems, syntax trees, merged tables, WebM audio, phoneme statistics (`.phonstats`), read-only Lash scripts (`.lash`), and Lexurgy sound changes (`.lsc`) alongside Quartz's built-in Explorer folder tree, Search, and Obsidian Bases (`.base`) dictionaries. You can preview the result without opening a hosting account.

Have an invitation to Langscape hosting? Skip Git and Node.js and use [Publish with Langscape](#publish-with-langscape-invite-only) instead.

## 1. Choose your pages in Obsidian

Add a checkbox property named `publish` to each page you want to share and check it. In Markdown source, a minimal page looks like this:

```markdown
---
publish: true
---

# Greetings

{tree: S(NP, VP)}
```

Use a published `index.md` at the top of your vault for a custom homepage. Otherwise, Langscape adds a homepage to the ZIP listing public notes by **file path**. It doesn't change your vault's notes.

Open the command palette and run **Langscape: Export for Quartz**. Expand **Review files**, check the names, select only fonts licensed for web distribution, then click **Export ZIP**. Look for `langscape-quartz.zip` at the top of the vault. Repeat exports get a number instead of overwriting earlier files.

### What leaves the vault?

Langscape doesn't upload anything. Your usual vault sync or backup service may copy the export. Before sharing it, check the following:

- **Notes:** Only `publish: true` (a boolean, not quoted text) qualifies. `draft: true` or `private: true` excludes a note. Links and transclusions don't opt other notes in. Each included Markdown file is copied in full, including properties, comments, link targets and any private text within it.
- **Media:** Direct local embeds resolved by Obsidian are included for audio (MP3, WAV, WebM, OGG, M4A, FLAC, 3GP) and images (PNG, JPEG, GIF, WebP, AVIF, BMP). Inspect these files and their metadata too. External links remain in the Markdown.
- **Bases, phoneme stats & scripts:** `.base`, `.phonstats`, `.lash`, and `.lsc` files are opt-in checkboxes in the export/publish dialog (files linked or embedded from published notes start checked; uncheck any you want to keep private). Exclusions always win.
- **Fonts:** No fonts are selected initially. Only selected vault fonts are bundled, not remote fonts. Visitors can download the fonts your site serves.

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

## Publish with Langscape (invite-only)

Langscape hosting is an invite-only test. With an invitation, Obsidian sends the same files as **Export for Quartz** to a Langscape server. The server builds the site with Quartz and the Langscape plugin. You don't need Git, Node.js or a hosting account.

1. Run **Langscape: Publish with Langscape**. Enter the server address and personal token from your invitation, then click **Connect**. Obsidian keeps the token in Secret Storage for that server. Connecting doesn't upload anything.
2. Enter a site title. Under **Choose folders**, you can restrict publishing to some folders or exclude folders. Exclusions always win, including for media and fonts. Select only fonts licensed for web use.
3. Expand **Review files to upload** and check the list. Notes are uploaded in full, including properties, comments and links.
4. Click **Preview online**. Anyone with the preview link can view it for 30 minutes. It doesn't change your live site or catalogue listing.
5. Click **Publish** (or **Update site**). Each publish replaces the whole previous version, so pages you remove or exclude go offline.

**Catalogue:** Sites are unlisted by default. Check **List this site in the public catalogue** to add a title, description, tags and up to 12 highlighted folders. Unlisted sites and unhighlighted folders can still be viewed by anyone with the URL. To keep a page offline, exclude it or uncheck `publish`.

**Appearance & tiers:** Free hosted sites use Light and Dark mode (with a top-right theme toggle) and display a small **Made with Langscape** link beneath the vault title. Pro sites unlock **Appearance & theme** in the publish modal: 10 curated theme presets (with open-license fonts, artwork, and subtle UI motion), custom accent color, solid background color or vault background image (up to 4 MB), sanitized custom CSS (up to 16 KB, with `@import` and external `url()` directives stripped), and the option to hide the Langscape link.

**Unpublish** takes the site offline and removes its listing. Your vault doesn't change.

Limits during the test: one site per invitation, an upload of at most 10 MB, a built site of at most 20 MiB and 750 files, and 12 builds per hour. Sites can't run their own scripts, external CSS imports, or arbitrary Quartz plugins.
