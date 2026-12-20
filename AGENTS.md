# Langscape Agent Instructions

## Git & Branch Workflow

- **Always push to `beta` whenever you make any change.**
  - Do your work on the `beta` branch (fast-forwarding `beta` from `main` first if `beta` is behind `main`).
  - After verifying your changes, commit them on `beta` and push to `origin/beta` (`git push origin beta`).
  - Do not leave changes uncommitted or only on `main`. (`main` is reserved for releases and GitHub Pages deploys.)

## Safe Vault Traversal (Avoid `Obsidian Vault/Obsidian Vault/...` Loops)

- **Never call `app.vault.getFiles()` directly** (or recursively walk `TFolder.children` without symlink/nested-vault guards) when listing files or folders in a vault.
- **Always use the shared helpers in `src/utils/vault.ts`**:
  - `listVaultFiles(vault, filter?)`
  - `listVaultFolders(vault)`
  - `getVaultDisk(vault)`
- **Why**: Some user vaults contain a symlink or Windows junction pointing back to the vault root (e.g., `Obsidian Vault/Obsidian Vault/...`) or contain nested Obsidian vaults (subdirectories with `.obsidian` / `vault.configDir`). Calling `vault.getFiles()` directly exposes repeated paths indefinitely and causes files (fonts, recipes, `.lsc` scripts, etc.) to be duplicated endlessly.
- `src/utils/vault.ts` (with lazy desktop-only fs access via `src/utils/vault-disk.ts`) stops at symlinks/junctions (`lstat`), tracks visited `realpath`s to break directory cycles, skips nested vaults, and falls back to `vault.adapter.stat` on mobile without eager Node `require` calls.

## Context Menus (Note "Insert" Submenu & File Explorer "Langscape" Submenu)

- **Note right-click menu (`editor-menu`)**: All Langscape-specific note inserts MUST go inside Obsidian's regular `"Insert"` submenu (`selection.insert.*`, defined in `src/ui/menus.ts` and registered in `src/main.ts`), in Langscape's own sections separated from Obsidian's built-in inserts:
  - Place non-font Langscape inserts (e.g., Syntax tree and any future Langscape inserts) in `NOTE_INSERT_SECTION` (`selection.insert.langscape`).
  - Place loaded vault/custom fonts in `NOTE_INSERT_FONTS_SECTION` (`selection.insert.langscape-fonts`), separated below the other Langscape inserts.
  - Register those section names right after Obsidian's existing `selection.insert.*` sections so Obsidian keeps them inside the single native `"Insert"` submenu with separators.
  - Context-sensitive editing actions on existing elements (such as `Merge cells` / `Split cells` inside a Markdown table) are not inserts and stay outside the inserts submenu.
- **Folder-tree right-click menu (`file-menu`)**: All Langscape-specific file creation actions (e.g., New Lexurgy file, New recipe, and any future Langscape filetypes) MUST go inside the `"Langscape"` submenu in the File Explorer context menu (defined in `src/ui/menus.ts` and registered in `src/desktop.ts`).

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

- You are allowed to install any CLI tools, system libraries, or build/test dependencies you need inside the container (e.g., via `apt-get`, `npm`, `cargo`, etc.).
- When running in DeepSeek Harness (DSH), run installs through the standard `bash` tool call; if the sandbox blocks an install outside the workspace, retry the exact command with the appropriate `sandbox_permissions` escalation and `justification` so DSH prompts the user to approve it rather than giving up.
- On the Langscape homelab, DSH agents can request approval to run commands with `sudo`. The default sandbox blocks `sudo`; if it does, retry the exact command with `sandbox_permissions: "danger-full-access"` and a justification so the user can approve it. For Docker, start with `sudo -n docker info --format '{{.ServerVersion}}'`. Elevate only the command that needs it; do not change the Docker socket permissions or run Wrangler as root just to reach Docker.
