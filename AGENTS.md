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

## Context Menus ("Langscape" Submenu)

- **Note right-click menu (`editor-menu`)**: All Langscape-specific note inserts MUST go inside the `"Langscape"` submenu (defined in `src/ui/menus.ts` and registered in `src/main.ts`), not at the top level or inside Obsidian's built-in `Insert` (`selection.insert.*`) submenu.
  - Place non-font Langscape inserts (e.g., Syntax tree, Table, and any future Langscape inserts) in the top group of the `"Langscape"` submenu.
  - Place loaded vault/custom fonts in a second group below a separator (`submenu.addSeparator()`).
  - Context-sensitive editing actions on existing elements (such as `Merge cells` / `Split cells` inside a Markdown table) are not inserts and stay outside the inserts submenu.
- **Folder-tree right-click menu (`file-menu`)**: All Langscape-specific file creation actions (e.g., New Lexurgy file, New recipe, and any future Langscape filetypes) MUST go inside the `"Langscape"` submenu in the File Explorer context menu (defined in `src/ui/menus.ts` and registered in `src/desktop.ts`).

## Verification & Packaging

- Run `npm run test:release` (`npm run verify && npm run package:release`) before committing and pushing to `beta`, so `main.js` and `dist/langscape-*.zip` are both up to date for testers using `scripts/install-from-homelab.sh`.
