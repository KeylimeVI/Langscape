---
name: langscape-homelab-tools
description: Install dependencies and get approval-gated access to sudo or Docker on the Langscape homelab. Use when the DSH sandbox blocks a tool installation, denies Docker access, or Wrangler needs Docker to deploy the Quartz container.
---

# Homelab tools and Docker

- Install needed CLI tools, system libraries, or build/test dependencies inside the container using the standard `bash` tool. For a sandbox denial outside the workspace, retry the exact operation with the narrowest appropriate `sandbox_permissions` and a specific `justification` so DSH can ask the user.
- On the Langscape homelab, test Docker with `sudo -n docker info --format '{{.ServerVersion}}'`. The default sandbox prevents sudo from elevating. If that blocks the test, retry that exact command with `sandbox_permissions: "danger-full-access"` and a justification. A successful check confirms Docker access for that approved operation, not blanket permission for later commands.
- Elevate only the operation that requires it. Do not make the Docker socket world-writable, change its ownership or group, or run all of Wrangler as root just to reach Docker.

## Deploying the Quartz container with Wrangler

- **Symptom:** `wrangler deploy` in `hosting/` fails with `The Docker CLI is needed to build the configured image`, `EROFS` writing to `/home/dsh/.config/.wrangler/logs`, or `EACCES` inside the container build when host files have restrictive modes/ACLs.
- **Cause:** Wrangler invokes `docker` directly without `sudo`, defaults its log directory to a read-only home path under the sandbox, and BuildKit preserves restrictive host file ACLs under `USER node`.
- **Fix:**
  1. Create a tiny executable gitignored wrapper `hosting/.wrangler/docker-sudo.sh` containing `#!/usr/bin/env bash` and `exec sudo -n docker "$@"`.
  2. Run Wrangler from `hosting/` with `XDG_CONFIG_HOME=/projects/Langscape/hosting/.wrangler/config`, `WRANGLER_DOCKER_BIN=/projects/Langscape/hosting/.wrangler/docker-sudo.sh`, and `--config /projects/Langscape/hosting/wrangler.jsonc` using `sandbox_permissions: "danger-full-access"` (so only `docker` elevates via `sudo -n`, while Wrangler stays unprivileged).
  3. Keep `CLOUDFLARE_API_TOKEN` out of git and chat (store in gitignored `hosting/.env` with `chmod 600` and source it in the deploy shell).
  4. In `hosting/runner/Dockerfile`, run `chmod -R u=rwX,go=rX /runner` before `USER node` so `node` can traverse and read copied files without write access.
- **Verify:** `wrangler deploy` passes the in-container `RUN --network=none node --test test/*.test.mjs` step, pushes the image, deploys `langscape`, and `https://langscape.langscape-beta.workers.dev/` returns `HTTP/2 200`.

## Updating `langscape` Worker settings without rebuilding the container

- **Symptom:** Calling `PATCH /accounts/{account_id}/workers/scripts/langscape/settings` to change a plain-text env var (such as `SITES_ORIGIN`) either drops existing bindings when using `{ type: "inherit" }` or strips `script_runtime.containers` from the new Worker version, breaking `QuartzBuilder` builds.
- **Cause:** The Workers script settings PATCH endpoint does not preserve container image attachments in `script_runtime.containers`.
- **Fix:** Inspect the currently deployed version's `resources.script_runtime.containers[0].images.runner` digest via `GET /accounts/{account_id}/workers/scripts/langscape/versions/{version_id}`, then deploy via `wrangler deploy` with `"images": { "runner": { "image": "<existing-registry-digest>" } }` in a temporary config (reusing the already-pushed Cloudflare Registry image with no Docker build needed).
- **Verify:** Check `GET /accounts/{account_id}/workers/scripts/langscape/versions/{new_version_id}` and confirm `resources.script_runtime.containers` still lists `QuartzBuilder` with the `runner` digest alongside the updated bindings.
