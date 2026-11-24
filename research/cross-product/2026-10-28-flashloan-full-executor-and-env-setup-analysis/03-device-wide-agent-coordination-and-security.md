# 03 — Device-Wide Agent Coordination, Runtime Invocation & Credential Containment

## 1. Centralized Shared Runtime Architecture

All 58 agent installations across the device follow a strict **hub-and-spoke centralized runtime pattern**:
- **Central Engine**: `~/.flashloan-agent/flashloan-skill`
- **Installed Agent Hosts (58 Paths / 57 Physical Directories)**:
  - Global CLIs: `~/.codex/skills/`, `~/.claude/skills/`, `~/.gemini/skills/`, `~/.cursor/skills/`, etc.
  - Workspace Contexts: `biz-team/bd-team/`, `openx/openx-portal/`, `liventy/claude.workspace.engineer/`, etc.
  - IDE Integrations: `~/.gemini/antigravity-ide/skills/flashloan-agent` (symlinked).

## 2. Why Agents Do Not Duplicate `.env` Files

Duplicating `.env` files across 58 agent directories is strictly prohibited for four architectural reasons:
1. **Credential Sprawl & Security Vulnerability**: If 58 copies of operator private keys exist, the risk of accidental exposure in git commits, transcripts, debug logs, or backups increases 58-fold.
2. **Credential Drift & Split Brain**: Updating an executor address or rotating an RPC key in one folder would leave 57 other hosts executing on stale or rollback contracts.
3. **Sandbox Compliance**: Agent sub-processes and LLM tools frequently scan workspace directories. Keeping credentials isolated in `~/.flashloan-agent/flashloan-skill/.env` ensures that workspace reads never leak signing secrets.
4. **Explicit Host Adapter Discipline**: Node 20+ supports explicit environment injection via `--env-file=.env`. Every agent host invokes the shared runtime explicitly:
   ```bash
   cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/cli.js validate-config
   cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/evm/cli.js universe --inventory <mcp.json> --policy <policy.json> --out <out.json>
   cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/liquidity/cli.js evidence-gap-run <request.json>
   ```

## 3. Operational Command Reference for All Agents

| Task | Invocation Command |
|---|---|
| **Config Validation** | `cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/cli.js validate-config` |
| **Sui Config Check** | `cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/sui/cli.js validate-config` |
| **EVM Profiles** | `cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/evm/cli.js profiles` |
| **Universe Probe** | `cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/evm/cli.js universe-probe --lender 0x... --size-usd 1000` |
| **Price-Gap Engine v5.2** | `cd ~/.flashloan-agent/flashloan-skill && node --env-file=.env dist/liquidity/cli.js evidence-gap-run <request.json>` |
