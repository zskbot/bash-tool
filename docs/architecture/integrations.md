# Integration architecture

This repository composes independent developer tools without flattening unrelated runtimes into the published `bash-tool` package.

## Repository layout

- `src/`: published `bash-tool` library; its public API and package boundary remain unchanged.
- `apps/okk-studio/`: Next.js browser workspace, Markdown editor, and just-bash terminal.
- `integrations/sources/`: pinned Git submodules for the projects listed in `integrations/catalog.json`.
- `integrations/catalog.json`: machine-readable inventory, source commit pins, ownership, role, and security boundaries.

## Initialize the complete source workspace

```bash
git clone --recurse-submodules https://github.com/zskbot/bash-tool.git
cd bash-tool
git submodule status --recursive
```

If the repository is already cloned:

```bash
git submodule update --init --recursive
```

Each submodule is pinned to an exact commit. Do not use `git submodule update --remote` in CI or release builds. Advance a source pin only through a reviewed change to the gitlink and catalog.

## Integration boundaries

| Project | Integration role | Runtime boundary |
|---|---|---|
| visual-json | JSON editor/visualization packages | Separate upstream workspace; consume published packages or build independently |
| github-tools | Typed GitHub tools for AI agents | Server-side credentials; approval required for writes |
| issue-graph | Issue/PR relationship discovery | CLI/dashboard; default to read-only discovery |
| starters | Starter templates | Template source; do not install every template into the root workspace |
| agent-browser | Browser automation CLI | Native runtime; isolated sessions, domain allowlists, action policy, and explicit approval for sensitive actions |
| reverse-shell-generator | Authorized security lab reference | Do not expose an unrestricted public payload runner or execute generated payloads |
| vscode-shell | VS Code shell extension | Local command execution is privileged; trusted-workspace and explicit user action only |
| openssh-portable | Native SSH source | Independent native build/release; never bundle server binaries into the browser app |
| homebrew-tools | Homebrew distribution tap | Upstream-owned package metadata; no formula publishing from this monorepo |
| code-ollama | Local Ollama coding agent | Requires a local Ollama service; no implicit server-side workspace access |
| autobot | Cloudflare Pages dashboard + Worker API | Separate Preview Worker/D1; keep OAuth and service credentials server-side; read-only repository API until an approval-gated write subsystem is implemented |

## Licensing and provenance

Submodules preserve upstream Git history and make provenance explicit. Every project retains its own license and contribution policy. Review each pinned upstream `LICENSE`, notices, dependencies, and redistribution terms before producing combined release artifacts. External repositories are references only; this project does not claim ownership or write access to them.

## Release policy

1. Validate the root package independently from each application or native tool.
2. Build/test an integration only in its own supported runtime.
3. Never add native CLI dependencies to the browser bundle.
4. Keep credentials server-side and use least-privilege scopes.
5. Require human approval for repository writes, command execution, browser actions, package publishing, and SSH operations.
6. Do not deploy the security-lab reverse-shell tool as an unrestricted public service.
7. No production deployment, DNS change, or upstream repository write is implied by adding a submodule.
