# Robinhood blockers: what is actually broken

The failure is integration coverage, not proof that Robinhood has no profitable trades.

| Layer | Result | Practical meaning |
|---|---|---|
| MCP mover discovery | Works; latest captured scan returned FOBO, POTATCHI, Hood | Discovery leads, not qualified candidate ranking |
| MCP candidate research | Robinhood research disabled; requires a proven snapshot | Cannot provide a qualified ranking; local analysis remains a separate option |
| Inventory-to-local-skill bridge | 23/23 opaque v4 references rejected as `NOT_EVM_CONTRACT` | Needs a manager/PoolKey resolver, not a renamed address |
| Native ETH quotes | `CLMM_UNSUPPORTED_V4_STATE` | Quote engine is static-fee, ERC20, no-hook v4 only |
| Native ETH preparation | `UNSUPPORTED_TRADE_PROTOCOL` | Preparation explicitly rejects zero-address currencies |
| Deployed execution | Rejects zero-address swap tokens; ERC20-only settlement | Native markets require a compatible contract/codec, or verified ERC20-only alternatives |
| Deployment artifacts | Historical `3aec463` builds match all three contracts | Earlier current-artifact mismatch is explained, not evidence of wrong owner |
| Acceptance inputs | Missing config and reviewed proof bundle in inspected directories | Real execution cannot begin through `acceptance` |
| Policy translation | Prompt and runner disagree | Minimal-solvency/split/default-cap settings are not enforced by prose |

**Corrections:** `tradingAdmission: not-admitted` in deployment output is a static label. The active execution gates are `loadAdmissionEvidence`, runtime admission validation, code/owner checks, fresh simulation, and budgets. `runAcceptance` does not call `verifyRuntime`; the latter failure affects deployment/status checks and the custom preflight previously used.

**Verification:** 36 focused tests passed after allowing localhost fixture servers. Historical live code-read evidence is retained with block identities; this audit did not submit a transaction or refresh market prices.

See [the detailed audit](01-detailed-blocker-audit.md) and [proposed remediation](02-remediation-plan.md).
