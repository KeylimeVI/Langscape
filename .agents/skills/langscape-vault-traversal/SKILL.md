---
name: langscape-vault-traversal
description: Safely list or scan Obsidian vault files and folders in Langscape. Use for file pickers, font or recipe discovery, publishing selections, and other code that traverses a vault or needs desktop filesystem access.
---

# Safe vault traversal

Use the shared async helpers in [`src/utils/vault.ts`](../../../src/utils/vault.ts):

- `listVaultFiles(vault, matchFile?)` lists files and optionally filters them.
- `listVaultFolders(vault)` lists folders.
- `getVaultDisk(vault)` gets the desktop disk helper when available; handle `undefined`.

Do not call `app.vault.getFiles()` directly or introduce a recursive `TFolder.children` walk without the same guards. A symlink or Windows junction can point back to the vault root, producing paths like `Obsidian Vault/Obsidian Vault/...` and repeated fonts, recipes, or `.lsc` files. A nested vault with its own `.obsidian` or configured vault settings directory must also be skipped.

Keep desktop filesystem access lazy through [`src/utils/vault-disk.ts`](../../../src/utils/vault-disk.ts). The desktop walk uses `lstat` to avoid symlinks and junctions and tracks visited real paths to prevent cycles. The mobile fallback uses `vault.adapter.stat` to detect nested vaults without loading Node filesystem APIs.
