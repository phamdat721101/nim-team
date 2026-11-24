# HyperMove — TEE-Proxy E2E Script (Coston2 registration + local full-loop proof + real RLUSD/XRPL settlement)

**Date:** 2026-07-23
**Trigger:** User asked to (1) analyze the full HyperMove source + update product context,
(2) use the Gstack "Garry Tan" CEO-review skill + AutoResearch's verification discipline to
review a draft plan before finalizing it, and (3) produce one runnable script that exercises
the *full* Flare Confidential Compute pipeline this codebase already designed and partially
built: smart contract → on-chain instruction event → TEE-proxy → TEE-extension → HyperMove MCP
→ final output back to the end user — plus a real settlement leg using RLUSD on XRPL testnet.

**This is not a new architecture.** Every contract, service, and MCP tool this package
operationalizes already exists, built in the prior session's package
(`../2026-07-20-tee-proxy-fcc-extension-token-profile/`). This package's job is to wire those
existing, previously-never-run-together pieces into one script, register the contract on a
real network for the first time, and add one genuinely new capability (real RLUSD settlement
on XRPL testnet, decoupled from the still-unpublished PMW settlement ABI).

## Clarified scope (from this session's Q&A)

- **Network:** Coston2 testnet (chain ID 114), using the Go `extension-scaffold`
  (`services/tee-extension/extension-examples/extension-scaffold`) — not the TypeScript
  `hypermove-fce-extension` rewrite.
- **Both OPTypes** (`FINANCIAL_ACTION` and `GENERIC_AGENT_TASK`) are demonstrated.
- **Segment A (Coston2, real):** contract deploy + `setExtensionId()` + on-chain registration
  only. The script does **not** attempt to start `ext-proxy` against Coston2 — no Flare
  indexer-DB credentials are available (same T1 blocker the prior package named) — and stops
  that segment with an explicit, actionable message rather than faking it.
- **Segment B (local/simulated, real loop):** since Segment A can't reach a live TEE machine,
  the full contract → `ext-proxy` → `extension-tee` → result → MCP loop is proven against the
  scaffold's own documented local Hardhat devnet (`SIMULATED_TEE=true`), fronted by an
  ad-hoc `ngrok` tunnel.
- **`extension.go`'s honest-stub discipline is never modified.** `FINANCIAL_ACTION` still
  returns its real, unmodified "not yet implemented" refusal (PMW's ABI is still unpublished).
- **Segment C (real, new):** the orchestrator script itself — not the Go extension — decodes
  the exact `{action, amount, chain}` message it sent on-chain in Segment B and, when
  `chain === 'xrpl'`, performs a **real** RLUSD payment on XRPL testnet via the **n-payment
  SDK** (`xrpl_trust_line` + `xrpl_pay`), proving a real settlement path that does not depend
  on the blocked PMW interface.
- **Deployer key handling:** the user supplied a private key directly in chat during
  requirements gathering. That key must be treated as compromised — **never written to any
  file, script, log, or this PRD in plaintext.** Every reference below is an env var name
  only. The user explicitly accepted the exposure risk and asked that it never be persisted to
  disk/logs going forward; this package honors that by construction (no value ever appears).
- **Enforcement:** every segment is wrapped in `nim-skill`'s `runHarnessed()`, with
  `nim-workrule`'s WR-01..WR-06 self-check run at the end, following this codebase's existing
  convention (`flare-instruct.ts`, `confidential.ts`).
- **Deliverable:** a single runnable script + an itemized status report from an actual
  execution — this PRD is the spec/record, not the deliverable itself.

## Doc map

| # | File | What it covers |
|---|------|-----------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary — what's real vs blocked vs simulated, and why |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | Exact inventory of what already exists (contract, Go services, MCP tool, n-payment) and what's genuinely new |
| 02 | [`02-review-findings.md`](./02-review-findings.md) | CEO-mode (Garry Tan) review applied to the draft plan: premise challenge, existing-code leverage, implementation alternatives, chosen approach + why |
| 03 | [`03-architecture-and-design.md`](./03-architecture-and-design.md) | Three-segment system diagram, status-report contract, harness/enforcement design |
| 04 | [`04-prd-master.md`](./04-prd-master.md) | Master PRD — problem, scope, requirements, success criteria |
| 05 | [`05-implementation-tasks.md`](./05-implementation-tasks.md) | Ordered task breakdown, file-by-file, with harness config per task |
| 06 | [`06-pre-mortem.md`](./06-pre-mortem.md) | Tigers / Paper Tigers / Elephants — restates T1/T2 status, names new risks specific to this script (key exposure, real-money XRPL leg) |

## Locked sentence

*"Every piece of HyperMove's Flare Confidential Compute pipeline already existed — a
Solidity `InstructionSender`, a Go `ext-proxy`/`extension-tee` pair, and an MCP bridge tool —
but scattered across three services, never run together, and never registered on a live
network. This package wires them into one script that does everything achievable today for
real: it deploys and registers `HyperMoveInstructionSender` on Coston2 for the first time,
proves the full contract-to-MCP loop against the scaffold's own documented local-simulation
path since the real `ext-proxy` still can't start without Flare's indexer-DB credentials, and
settles a real RLUSD payment on XRPL testnet through the n-payment SDK — a genuine on-chain
settlement that sidesteps Protocol Managed Wallets' still-unpublished signing interface rather
than waiting on it. Nothing here fabricates a result Flare's own architecture can't yet
deliver; every blocked step says so by name."*
