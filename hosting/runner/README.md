# Langscape Quartz runner

Private, single-job HTTP service for the Langscape hosting Worker. **Do not expose it directly**: the caller is responsible for authentication, authorization, rate limiting and serving generated sites on a separate origin. No credentials belong in the image, build requests or process environment.

## Local development

From `hosting/runner/`, use Linux, Node 24 (tested with 24.24.0), npm 11 and Git:

```sh
npm ci
npm run setup
npm test
PORT=8788 npm start
```

Only installation/setup needs internet access. Setup fetches [Quartz 5.5.0](https://github.com/jackyzha0/quartz/tree/ec55051880c91264d6fa1627448aee2d827b83e8) and [Langscape for Quartz](https://github.com/KeylimeVI/langscape-quartz/tree/ee731664e86e73a3bf125c244c2f5da19fa8f61c) at fixed commits into the ignored `.engine/` directory. It installs Quartz's lockfile, uses the plugin's committed distribution and precompiles Quartz once. Do not edit this directory. Use a fresh checkout when changing pins; review the renderer adapter and pinned tree script and rerun the integration tests.

The server defaults to `127.0.0.1:8080`; `HOST` and `PORT` override the listener. With the local command above, use an actual Langscape export ZIP:

```sh
curl -fsS http://127.0.0.1:8788/health
curl -fsS -H 'Content-Type: application/zip' --data-binary @langscape-quartz.zip \
  'http://127.0.0.1:8788/build?baseUrl=127.0.0.1%3A8787%2Fsites%2Fdemo' -o site.zip
```

`baseUrl` is a hostname with optional port and mount, **no scheme or trailing slash**. For a root site use `baseUrl=demo.example.com`. The builder never contacts this address. Use the actual serving mount for each preview and live build: links include the mount. Serve `index.html` at `/`, `words.html` at `/words`, and `grammar/index.html` at `/grammar/`, relative to that mount. Route by the emitted names; Quartz normalizes case, spaces and punctuation.

## Private deployment

Use this directory as the Docker context (`docker build -t langscape-runner .` with BuildKit). The image runs as `node`, listens on port 8080 and tests real builds with networking disabled during image creation. **Disable outbound network at runtime too** (`enableInternet = false` on Cloudflare Containers). For an isolated Docker smoke test:

```sh
docker run -d --name langscape-runner-check --network none --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=128m --memory=1g --cpus=1 --pids-limit=96 langscape-runner
docker exec langscape-runner-check node --test test/runner.test.mjs
docker stop langscape-runner-check
```

Local Node development is **not** a substitute for container isolation. Each request uses a fresh temporary project and process with a 30-second build timeout, a 256 MiB V8 heap limit, restricted filesystem permissions, no inherited credentials, and no child process or worker permission. Native addons are required for Quartz's Lightning CSS. Pinned components use no network features; the child also blocks `fetch` and outbound socket connections. The image must have temporary writable storage and external resource limits. One build at a time is accepted per instance (another receives HTTP 503).

## Export and response

- `GET /health` → `{"ok":true}`. `POST /build?baseUrl=…` takes `application/zip`, maximum **10,000,000 bytes** and **750 files**. Use the plugin's stored (level 0) ZIP, not an archive repacked by a desktop compression tool. Compressed entries, symlinks, metadata extensions, ambiguous paths, configuration files other than the restricted `langscape.json`, and malformed or inconsistent headers are rejected.
- Include `content/index.md` and only Markdown notes explicitly marked `publish: true`, plus their supported local images/audio. Draft, private and password-protected notes are rejected. Only the title and `langscape-font` property are forwarded alongside the publication flag. Don't put private text in a published note. Font files must live below `langscape-fonts/` and match the local `fonts` entries in `langscape.json`, which also selects `treeAlignment` (`left` or `center`).
- The hosted preset renders static content, folder pages, breadcrumbs, Obsidian links/media, tables, writing systems and trees. No user plugins, themes, scripts, styles, aliases, raw active HTML, remote media, analytics, service workers or external fonts. Only a fixed tree-layout script is shipped. Serve with `nosniff` and a restrictive CSP (`script-src 'self'`, no frames, forms, workers or base overrides).
- Success is a **stored ZIP**, maximum **20 MiB and 750 files**, with site-relative paths (no `public/` wrapper). Failures use non-2xx JSON `{ "error": "…" }`. Raw child logs and source contents are not returned.
