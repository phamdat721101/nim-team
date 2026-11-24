# 01 — Source Code Context

Exact inventory, verified by reading the files directly (not assumed), of what already exists
and what this package's script is the first thing to actually wire together.

## Already exists, real, reusable as-is

| Piece | Path | State |
|---|---|---|
| `HyperMoveInstructionSender.sol` | `services/tee-extension/extension-examples/extension-scaffold/contracts/InstructionSender.sol` | Complete. `sendFinancialAction(opCommand, message)` and `sendGenericAgentTask(message)`, both `payable`, forwarding to `TeeExtensionRegistry.sendInstructions()`. Never deployed to any live network yet. |
| `tee-node` / `tee-proxy` (Go) | `services/tee-extension/{tee-node,tee-proxy}` | Cloned from Flare's real repos (`github.com/flare-foundation/{tee-node,tee-proxy}`), pinned to tagged releases. Builds and unit-tests locally; never run against a live network end-to-end. |
| `extension-scaffold` (Go, customized) | `services/tee-extension/extension-examples/extension-scaffold` | Renamed from the Hello World scaffold; `processFinancialAction`/`processGenericAgentTask` are honest, tested stubs (`internal/extension/extension.go`). Deployment scripts (`pre-build.sh`, `start-services.sh`, `post-build.sh`, `test.sh`, `e2e.sh`) exist and are documented in `docs/deployment-steps.md`, but have never been run against Coston2 in this codebase's history — only locally. |
| `flare.instruct.dispatch` (MCP tool) | `src/lib/mcp/flare-instruct.ts` | Real code: builds the `viem` wallet client, encodes `FinancialActionMessage`/`GenericAgentTaskMessage` via `encodeAbiParameters`, calls `sendFinancialAction`/`sendGenericAgentTask`, polls `ext-proxy`. Currently always resolves to `not_configured` in practice, because no `EXT_PROXY_URL`/`FLARE_INSTRUCTION_SENDER_ADDRESS` has ever pointed at a real deployment. |
| `n-payment` SDK | external dependency, already used elsewhere in this workspace (`payment-skill`, `agent-payment`) | Ships `xrpl_pay`, `xrpl_trust_line`, `xrpl_balance`, `xrpl_vault`, `xrpl_oracle` tools — real, documented, already covers exactly what Segment C needs. The `xrpl-rlusd-merchant` skill documents the auto-trustline flow this package reuses. |
| `hypermove-fce-extension` (TypeScript) | `services/hypermove-fce-extension/` | A parallel rewrite of the extension-tee's `/action` handler that calls real HyperMove MCP tools for `GENERIC_AGENT_TASK` commands (SEARCH, NEWS_DIGEST, etc). **Not used by this package** — the user selected the Go scaffold for the tee-extension leg, specifically to exercise the on-chain registration flow this TS rewrite does not cover. |

## What does NOT exist yet — the actual net-new work in this package

1. **The orchestrator script itself** — nothing in this codebase currently runs
   deploy → register → start-local-stack → tunnel → submit → poll → settle-XRPL as one
   sequence. Every piece above is independently real but has never been composed.
2. **Any record of `HyperMoveInstructionSender` being deployed to a live network.** All
   `deployed-addresses.json` files in the repo (`config/coston/`, `config/coston2/`) are from
   the *upstream Flare scaffold's* own example deployments, not HyperMove's. This package's
   Segment A produces the first real HyperMove deployment record.
3. **Any code path that reads a `FinancialActionMessage`'s `chain`/`amount` fields back out
   after the fact and acts on them.** `flare-instruct.ts` encodes and sends; nothing today
   decodes a sent message to drive a *different* system (n-payment). This decode-and-drive
   step is new, isolated to the orchestrator script — it does not require changes to
   `flare-instruct.ts` or `extension.go`.
4. **`nim-skill` harness wiring for a multi-segment infra script.** Existing `runHarnessed()`
   usage in this codebase (`confidential.ts`, `flare-instruct.ts`) wraps a single API call each.
   This package's script wraps three independent segments, each as its own `SkillDef` — a new
   pattern (segment-per-skill), not a new primitive.

## Known blockers this package accepts, does not attempt to resolve

- **T1 (indexer-DB credentials):** unchanged from the prior package. `ext-proxy` cannot start
  against Coston2 without them. Contact path: Flare support / `@FlareDevs`.
- **T2 (PMW's unpublished third-party interface):** unchanged. Segment C is this package's
  answer to "how do we still demonstrate a real settlement without waiting on T2" — not a
  resolution of T2 itself.

## Security context specific to this session

The user supplied a Coston2 deployer private key directly in a chat message during planning.
That value:
- Must never appear in this PRD package, the resulting script, any `.env.example`, any log
  file, or any commit.
- Was flagged to the user as compromised-by-exposure; the user was advised to rotate it.
- The user separately, explicitly accepted the risk of using the original key as-is and asked
  that it specifically never be persisted to disk/logs. This package complies by never
  containing the value in the first place — every reference is `DEPLOYMENT_PRIVATE_KEY` (an
  env var name), matching the existing `.env.<chain>` convention documented in
  `docs/deployment-steps.md`.
- The actual value must be supplied directly by the user to whatever execution session runs
  the script, via a local, gitignored `.env.coston2` file — never re-pasted into any chat.
