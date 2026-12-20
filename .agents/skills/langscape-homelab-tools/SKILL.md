---
name: langscape-homelab-tools
description: Install dependencies and get approval-gated access to sudo or Docker on the Langscape homelab. Use when the DSH sandbox blocks a tool installation, denies Docker access, or Wrangler needs Docker to deploy the Quartz container.
---

# Homelab tools and Docker

- Install needed CLI tools, system libraries, or build/test dependencies inside the container using the standard `bash` tool. For a sandbox denial outside the workspace, retry the exact operation with the narrowest appropriate `sandbox_permissions` and a specific `justification` so DSH can ask the user.
- On the Langscape homelab, test Docker with `sudo -n docker info --format '{{.ServerVersion}}'`. The default sandbox prevents sudo from elevating. If that blocks the test, retry that exact command with `sandbox_permissions: "danger-full-access"` and a justification. A successful check confirms Docker access for that approved operation, not blanket permission for later commands.
- Elevate only the operation that requires it. Do not make the Docker socket world-writable, change its ownership or group, or run all of Wrangler as root just to reach Docker.
