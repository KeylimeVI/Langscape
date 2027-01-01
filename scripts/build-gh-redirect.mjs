import { lstat, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TARGET_ORIGIN = "https://langscape.dev";
const LEGACY_PREFIX = "/Langscape";

const root = await realpath(fileURLToPath(new URL("../", import.meta.url)));
const output = join(root, "gh-pages-redirect");
const previous = await lstat(output).catch((error) => {
  if (error.code === "ENOENT") return null;
  throw error;
});
if (previous && (!previous.isDirectory() || await realpath(output) !== output)) {
  throw new Error(`Refusing to replace a non-directory or symlink: ${output}`);
}

function redirectPage(targetPath, title) {
  const canonical = `${TARGET_ORIGIN}${targetPath}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${title} · Moved to langscape.dev</title>
  <link rel="canonical" href="${canonical}">
  <meta http-equiv="refresh" content="0; url=${canonical}">
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
      background: #050607; color: #e5ded0;
      font: 400 15px/1.6 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    main {
      max-width: 460px; width: 100%; padding: 28px 30px;
      background: #0a0b0c; border: 1px solid rgba(196, 176, 139, 0.28); border-radius: 3px;
    }
    p { margin: 0 0 12px; color: #a4a8a5; }
    h1 { margin: 0 0 10px; font: 400 1.4rem/1.25 Georgia, serif; color: #e5ded0; }
    a { color: #e4d7bc; text-underline-offset: 3px; }
  </style>
  <script>
    (function () {
      var target = ${JSON.stringify(canonical)};
      var path = location.pathname || "";
      if (path.indexOf(${JSON.stringify(LEGACY_PREFIX)}) === 0) {
        var rest = path.slice(${LEGACY_PREFIX.length}) || "/";
        if (rest.charAt(0) !== "/") rest = "/" + rest;
        target = ${JSON.stringify(TARGET_ORIGIN)} + rest;
      }
      location.replace(target + (location.search || "") + (location.hash || ""));
    })();
  </script>
</head>
<body>
  <main>
    <h1>Langscape has moved</h1>
    <p>Redirecting you to <a href="${canonical}">${canonical}</a>…</p>
  </main>
</body>
</html>
`;
}

if (previous) await rm(output, { recursive: true });

const files = {
  "index.html": redirectPage("/", "Langscape"),
  "docs/index.html": redirectPage("/docs/", "Langscape Documentation"),
  "docs/lash/index.html": redirectPage("/docs/lash/", "Lash Code Reference"),
  "404.html": redirectPage("/", "Langscape"),
  ".nojekyll": "",
};

for (const [rel, content] of Object.entries(files)) {
  const full = join(output, rel);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content, "utf8");
}

console.log(`Built ${Object.keys(files).length} redirect files in ${output}`);
