# Langscape Agent Instructions

## Working in DSH

- **You are running inside DeepSeek Harness (DSH), including when you are Gemini Neon.** Use the tools exposed in your current DSH session (for example `read`, `grep`, `glob`, `bash`, `apply_patch`, `skill`, and `progress_update`) and follow DSH's working-directory and file-access rules.
- Do not call tools from other harnesses (Claude Code, Codex, Gemini CLI) or assume their tool names, namespaces, or paths—those calls fail here. If a tool call fails, check the tools actually available in this session before retrying.

## Git & Branch Workflow

- **Always push to `beta` whenever you make any change.**
  - Do your work on the `beta` branch (fast-forwarding `beta` from `main` first if `beta` is behind `main`).
  - After verifying your changes, commit them on `beta` and push to `origin/beta` (`git push origin beta`).
  - Do not leave changes uncommitted or only on `main`. (`main` is reserved for releases and GitHub Pages deploys.)

## Website Previews

- After every website change, run `npm run build:site` and share [the live Tailscale preview](http://100.124.248.85:4173/) with the user. If the user asks to review before pushing, wait for approval before committing or pushing.
- Reuse the running preview: it reads the rebuilt `site-dist` directly. If it is stopped, start this command from the repository root as a managed background job and leave it running for review. Serve only `site-dist` and bind only to the Tailscale IP, never all interfaces.

  ```sh
  node --input-type=module -e 'import { preview } from "vite"; const server = await preview({ configFile: false, build: { outDir: "site-dist" }, appType: "mpa", preview: { host: "100.124.248.85", port: 4173, strictPort: true } }); server.printUrls()'
  ```

- Before sharing, verify the served homepage matches the new build (`curl -fsS --noproxy '*' http://100.124.248.85:4173/ | cmp - site-dist/index.html`) and check the changed pages or assets. If unavailable, report the blocker rather than giving an unverified link.

## Web UI Design Standard (Atreides Theme)

- **Every web page, dashboard, landing page, or web app created for Langscape must follow the Atreides visual theme** (matching `hosting/runner/themes/atreides.mjs` and the main Langscape website):
  - **Palette (dark-first):** near-obsidian charcoal canvas (`#050607`), elevated dark slate surfaces (`#0a0b0c` / `#0f1112`), deep House Atreides pine-teal (`#1a3129` / `#234237`), burnished champagne gold (`#c4b08b` / `#e4d7bc`), warm ivory ink (`#e5ded0` / `#d3cec3`), muted stone secondary text (`#9fa4a0`), and crisp gold hairline borders (`rgba(196, 176, 139, 0.21)`). Use Atreides gold (never red/oxblood) for the top gradient trim and banner flanking bars. When providing a light mode toggle, use the Caladan parchment counterpart (`#f3efe6`, `#faf7f0`, `#1d4538`, `#876d3f`).
  - **Typography & geometry:** classic serif display headings (`Marcellus` / `Georgia`, serif), clean sans body (`Inter` / system sans), and uppercase tracked monospace (`IBM Plex Mono` / monospace) for section registers, badges, and metadata; crisp architectural corners (`2px–4px` radius), restrained motion, and top heraldic pine-teal/gold accent trim.

## Vault Safety

- **Never call `app.vault.getFiles()` directly or walk `TFolder.children` without symlink and nested-vault guards.** Use the shared helpers in `src/utils/vault.ts`.

## Project Skills

DSH discovers `.agents/skills/<name>/SKILL.md` from the repository root. Load the relevant skill before working on its topic; if your harness does not discover it, read the linked file directly.

- [`langscape-vault-traversal`](.agents/skills/langscape-vault-traversal/SKILL.md): scanning a vault, listing files and folders, and keeping desktop filesystem access mobile-safe.
- [`langscape-context-menus`](.agents/skills/langscape-context-menus/SKILL.md): adding or editing Obsidian note and File Explorer context menu items.
- [`langscape-homelab-tools`](.agents/skills/langscape-homelab-tools/SKILL.md): installing tools and using approval-gated sudo or Docker from DSH.
- [`langscape-hosted-rendering`](.agents/skills/langscape-hosted-rendering/SKILL.md): debugging and verifying hosted Quartz rendering and publish options.

When you solve a time-consuming problem future agents are likely to hit, **capture the verified solution in a skill** before wrapping up. Update an existing skill if it fits; otherwise create a `SKILL.md` with a kebab-case `name` and a `description` that says when to use it, then link it here. Include the symptom, cause, fix, and how to verify it. Leave out secrets and one-off debugging notes.

## Verification & Packaging

- Run `npm run test:release` (`npm run verify && npm run package:release`) before committing and pushing to `beta`, so `main.js` and `dist/langscape-*.zip` are both up to date for testers using `scripts/install-from-homelab.sh`.

## Persistent Roadmap & Backlog

- Long-term project goals, feature ideas, and backlog items live in `ROADMAP.md` at the repository root.
- Do **not** rely on an agent's ephemeral built-in/session task list (`todo_write` or equivalent) to store persistent roadmap items—reserve that strictly for per-turn implementation steps, since later tasks overwrite it and it does not persist across sessions.
- When the user asks to add, reprioritize, or complete roadmap/backlog goals (or when you finish a roadmap feature), update `ROADMAP.md` and commit it to `beta`.

## Subagents

- Use subagents when they can help with independent, well-scoped work such as research, review, or testing. Work directly on small tasks; when delegating, usually use one or two subagents and no more than three at a time.
- Prefer a lower-cost model such as Gemini Helium or GPT 6.2 Sol when available and suited to the task. If neither is available, use a comparable low-cost model or work directly.
- Keep parallel edits in separate files or worktrees. The lead agent reviews and verifies the combined result before committing.

## Container Tools & Dependencies

- Agents may install needed dependencies inside the container. On the Langscape homelab, DSH agents can request user approval for `sudo`; a denial in the default sandbox does not mean host access is unavailable. Load `langscape-homelab-tools` for the approval and Docker workflow.
