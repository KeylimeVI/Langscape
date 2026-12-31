import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

// GitHub Pages receives only this directory, never the repository or local media.
const root = await realpath(fileURLToPath(new URL("../", import.meta.url)));
const output = join(root, "site-dist");
const previous = await lstat(output).catch((error) => {
  if (error.code === "ENOENT") return null;
  throw error;
});
if (previous && (!previous.isDirectory() || await realpath(output) !== output)) {
  throw new Error(`Refusing to replace a non-directory or symlink: ${output}`);
}

const pages = {
  "site/index.html": "index.html",
  "site/docs/index.html": "docs/index.html",
  "site/docs/lash/index.html": "docs/lash/index.html",
  "site/assets/site.css": "assets/site.css",
  "site/assets/deck.js": "assets/deck.js",
  "site/assets/trailer.js": "assets/trailer.js",
  "site/assets/sand.js": "assets/sand.js",
  "docs/video/langscape-trailer.mp4": "media/langscape-trailer.mp4",
  "docs/video/langscape-trailer-poster.jpg": "media/trailer-poster.jpg",
  "site/vendor/swiper/swiper-bundle.min.css": "assets/swiper.min.css",
  "site/vendor/swiper/swiper-bundle.min.js": "assets/swiper.min.js",
  "site/vendor/swiper/LICENSE": "assets/swiper-LICENSE.txt",
  ...Object.fromEntries([
    "inter.woff2", "inter-OFL.txt", "marcellus.woff2", "marcellus-OFL.txt",
    "ibm-plex-mono.woff2", "ibm-plex-mono-OFL.txt", "lam-alif.svg", "obsidian.svg",
    "grain.webp",
  ].map((name) => [`site/assets/${name}`, `assets/${name}`])),
  ...Object.fromEntries(["writing-systems", "lexurgy", "automations", "syntax-trees"]
    .flatMap((name) => ["mp4", "webp"].map((ext) => [`site/media/${name}.${ext}`, `media/${name}.${ext}`]))),
  "site/media/lash-base-dictionary.webp": "media/lash-base-dictionary.webp",
  "site/media/lash-gloss-surface.webp": "media/lash-gloss-surface.webp",
};

const LASH_EMBEDDED_VAR = /\$\d+|\$[a-zA-Z_][a-zA-Z_0-9]*|\*/g;
const LASH_STANDALONE_VAR = /^(?:\$\d+|\$[a-zA-Z_][a-zA-Z_0-9]*|\*)$/;
const LASH_KEYWORDS = new Set(["lexer", "font", "print"]);
const LASH_DELIMITERS = /[\s#{}(),:;<>+"`]/;

function unescapeHtml(text) {
  return text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function tokenizeLashLine(line) {
  const tokens = [];
  const push = (from, to, tag) => { if (to > from) tokens.push({ from, to, tag }); };
  const pushWithVars = (from, to, baseTag) => {
    const slice = line.slice(from, to);
    let offset = 0;
    for (const match of slice.matchAll(LASH_EMBEDDED_VAR)) {
      const idx = match.index ?? 0;
      if (idx > offset) push(from + offset, from + idx, baseTag);
      push(from + idx, from + idx + match[0].length, "variable");
      offset = idx + match[0].length;
    }
    if (offset < slice.length) push(from + offset, to, baseTag);
  };
  let i = 0;
  let afterColon = false;
  while (i < line.length) {
    const ch = line[i];
    if (ch === " " || ch === "\t") { i++; continue; }
    if (ch === "#") { push(i, line.length, "comment"); break; }
    if (ch === '"') {
      const start = i++;
      while (i < line.length) {
        if (line[i] === "\\") { i += Math.min(2, line.length - i); continue; }
        if (line[i] === '"') { i++; break; }
        i++;
      }
      push(start, i, "string");
      afterColon = false;
      continue;
    }
    if (line.startsWith("><<", i)) { push(i, i + 3, "operator"); i += 3; afterColon = false; continue; }
    if (line.startsWith("<<", i) || line.startsWith(">>", i)) { push(i, i + 2, "operator"); i += 2; afterColon = false; continue; }
    if (ch === ">" || ch === "<" || ch === "+") { push(i, i + 1, "operator"); i++; afterColon = false; continue; }
    if ("{}(),;:".includes(ch)) { push(i, i + 1, "punctuation"); afterColon = ch === ":"; i++; continue; }
    if (ch === "`") {
      const start = i++;
      while (i < line.length && line[i] !== "`") i++;
      const closed = i < line.length && line[i] === "`";
      if (closed) i++;
      if (afterColon) { push(start, i, "property"); afterColon = false; }
      else {
        const inner = line.slice(start + 1, closed ? i - 1 : i);
        pushWithVars(start, i, /\.(?:lsc|lash)$/i.test(inner) ? "stage" : "path");
      }
      continue;
    }
    const start = i;
    while (i < line.length && !LASH_DELIMITERS.test(line[i])) i++;
    if (i === start) { i++; continue; }
    const word = line.slice(start, i);
    if (afterColon) { push(start, i, "property"); afterColon = false; }
    else if (LASH_KEYWORDS.has(word)) { push(start, i, "keyword"); }
    else if (LASH_STANDALONE_VAR.test(word)) { push(start, i, "variable"); }
    else { pushWithVars(start, i, /\.(?:lsc|lash)$/i.test(word) ? "stage" : "path"); }
  }
  return tokens;
}

function highlightLashCode(code) {
  return code
    .split("\n")
    .map((line) => {
      const tokens = tokenizeLashLine(line);
      if (tokens.length === 0) return escapeHtml(line);
      let out = "";
      let pos = 0;
      for (const tok of tokens) {
        if (tok.from > pos) out += escapeHtml(line.slice(pos, tok.from));
        out += `<span class="lash-tok-${tok.tag}">${escapeHtml(line.slice(tok.from, tok.to))}</span>`;
        pos = tok.to;
      }
      if (pos < line.length) out += escapeHtml(line.slice(pos));
      return out;
    })
    .join("\n");
}

function highlightLashBlocks(html) {
  return html.replace(
    /<code class="language-lash">([\s\S]*?)<\/code>/g,
    (_match, inner) => `<code class="language-lash">${highlightLashCode(unescapeHtml(inner))}</code>`
  );
}
const mark = await readFile(join(root, "site/assets/lam-alif.svg"), "utf8");
const outline = mark.match(/<path\s+[^>]*\bd="([\s\S]+?)"/)?.[1];
if (!outline || !/^[\da-z\s,.-]+$/i.test(outline)) throw new Error("Could not read the Langscape mark");
// Inline the instrument so its moving layers share the page's reduced-motion rules.
const dial = (await readFile(join(root, "site/assets/astrolabe.svg"), "utf8"))
  .replace("<!-- monogram -->", `<path id="monogram" pathLength="100" d="${outline}"/>`);

if (previous) await rm(output, { recursive: true });
await Promise.all(["assets", "docs", "docs/lash", "media"].map((dir) => mkdir(join(output, dir), { recursive: true })));
// Pages can cache HTML and assets separately. Give changed CSS/JS new URLs so
// an updated page never picks up styling or behavior from an earlier deployment.
const fingerprints = new Map();
for (const [input, target] of Object.entries(pages)) {
  const ext = extname(target);
  if (ext !== ".css" && ext !== ".js") continue;
  const content = await readFile(join(root, input));
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 12);
  const versioned = `${target.slice(0, -ext.length)}.${hash}${ext}`;
  fingerprints.set(target, versioned);
  await writeFile(join(output, versioned), content);
}
await Promise.all(Object.entries(pages).map(async ([input, target]) => {
  if (fingerprints.has(target)) return;
  if (!target.endsWith(".html")) return copyFile(join(root, input), join(output, target));
  let html = await readFile(join(root, input), "utf8");
  html = html.replace("<!-- astrolabe -->", dial);
  html = highlightLashBlocks(html);
  for (const [original, versioned] of fingerprints) html = html.replaceAll(`${original}\"`, `${versioned}\"`);
  await writeFile(join(output, target), html);
}));
await writeFile(join(output, "assets/icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#101213"/><rect x="3.5" y="3.5" width="57" height="57" rx="5.5" fill="none" stroke="#c4b08b" stroke-opacity=".35"/><path fill="#cbb78f" transform="translate(14.85 6.83) scale(.69)" d="${outline.replace(/\s+/g, " ")}"/></svg>\n`);
console.log(`Built ${Object.keys(pages).length + 1} files in ${output}`);
