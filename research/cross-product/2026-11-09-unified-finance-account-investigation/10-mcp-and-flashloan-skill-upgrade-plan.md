# Build OpenX Finance as an existing MCP and skill upgrade

Recommendation: extend the current HyperMove flashloan MCP and the installed flashloan-agent runtime with a capability-gated **Finance mode**. Keep the current arbitrage and prediction lanes. The first useful feature is “inspect my loan and prepare a debt-reduction action”, not a new wallet, bridge, protocol or universal profit bot.

Status: implementation design only. No product source, installed package, executor, operator profile or transaction was changed. Proposed tool/command/schema names below do not exist yet.

## What was verified

The connected MCP returned `flashloan.public.v3`, request `10e9fc45-db0d-4aab-beb0-135cd2c0e263`, on 2026-11-09. Raw evidence: [capabilities capture](../../../.nim/finance-mcp-skill-upgrade-2026-11-09/capabilities.json).

| Network | Actual connected service response | Consequence for this upgrade |
|---|---|---|
| Arbitrum | discovery, snapshot, quote and research true; native_simulation and execution false | Reuse research; require native local simulation/admission before any execution. |
| Base | discovery, snapshot, quote and research true; native_simulation and execution false | Reuse research and the existing local EVM lane; do not equate public simulation with native fidelity. |
| Robinhood | discovery and identity resolution true; research/snapshot/quote false; verification_required true | Registry/deployment and operation admission are a prerequisite, not a UI checkbox. A reviewed V4 manager entry alone has not enabled research. |
| XRPL native | Named in networks and has discovery/simulation operation names, but no XRPL row in chain_capabilities | Add explicit per-operation XRPL capabilities. Do not invent execution support or native flash lending. |

Global response: `execution=false`, `can_execute=false`, `chain_native_verified=false`. Preserve the public research-only boundary. The capability response describes the connected service, not every local runtime feature.

The installed package at `~/.flashloan-agent/flashloan-skill` identifies itself as `flashloan-agent-skill`, with CLI binary `flashloan-agent`; `flashloan-skill` is the install-directory shorthand, not a verified shell command. Installed git identity was `d8fc9d5` (2026-11-07). The sibling source checkout is `/Users/phamdat/openx/rollover-skill`; it must be compared with the installed distribution before packaging. Package version `0.1.0` alone is not a sufficient release identity.

## Keep the existing responsibility split

```mermaid
flowchart TD
  APP[Small account and action UI] --> GW[Existing HyperMove MCP gateway]
  AGENT[AI assistant] --> GW
  GW --> WORKER[Research worker and owner-scoped artifacts]
  WORKER --> READ[Position and market adapters]
  WORKER --> PLAN[Unsigned evidence-backed action plan]
  PLAN --> LOCAL[Installed skill verifies plan and local policy]
  LOCAL --> REVIEW[Explicit wallet or operator approval]
  REVIEW --> EVM[Existing native EVM execution lane]
  REVIEW --> XRP[Separate native XRPL submission adapter]
  LOCAL --> PRED[Existing prediction runtime and independent authority]
  EVM --> REC[Receipt and position reconciliation]
  XRP --> REC
  PRED --> REC
```

MCP discovers, reads, compares and prepares. The local skill verifies state, policy, executor/program bindings and exact simulation, then requests the required authority and reconciles outcomes. An MCP tool response, a research payment or a plan hash is never signing authority. The app is a thin interface over those same contracts.

## 1. Upgrade the MCP through existing seams

Source root: `/Users/phamdat/hypermove/hypermove-app`.

| Existing seam | Proposed change |
|---|---|
| `src/lib/mcp/flashloan/contracts.ts` | Add independently versioned finance inputs and outputs beside the existing strict operation schemas. Preserve all old request shapes. |
| `src/lib/mcp/flashloan/tools.ts` and `src/lib/mcp/tools.ts` | Register authenticated finance tools behind a default-off flag using the existing ToolDef/gateway integration. No second MCP server. |
| `src/lib/mcp/flashloan/worker.ts` | Dispatch finance reads/plans as owned jobs using current cancellation, timeout, strict enforcement and knowledge hooks. |
| `src/lib/mcp/flashloan/engine.ts` | Compose admitted account/position readers and action planners; keep flash arbitrage sizing intact. |
| `src/lib/mcp/flashloan/storage.ts` | Reuse owner-scoped jobs/artifacts and idempotency. Add explicit finance artifact kinds/state transitions rather than a parallel storage system. |
| `src/lib/mcp/flashloan/public-contracts.ts` | Preserve the public stateless research API. Do not expose private positions or owner actions merely by adding a public tool. |
| `services/flashloan/server.ts` | Reuse the authenticated loopback worker transport and deployment configuration. Do not add private keys or a public execution endpoint. |

Proposed tools:

- `finance_get_capabilities_v1`: per network/protocol/operation read, prepare, simulation and admission status, with reasons and source times.
- `finance_get_positions_v1`: owned or explicitly watch-only account positions, debts, balances and coverage gaps.
- `finance_compare_actions_v1`: compare hold, ordinary repayment and eligible debt-reduction options with before/after state and complete cost evidence.
- `finance_prepare_action_v1`: return a typed unsigned action plan, required permissions and immutable evidence references.
- `finance_get_action_status_v1`: reconcile prepared plans and explicitly supplied local execution evidence without turning the server into a signer.
- `finance_watch_position_v1`: opt-in authenticated monitoring with bounded budgets; no automatic authority escalation.

Add one versioned contract source, bundle generated JSON schemas/types into the worker and skill distribution, and check contract digests in CI. Avoid two independently maintained schema definitions and avoid introducing a new required runtime package solely for contracts. Existing public proof envelopes protect provenance and content integrity; they do not prove correct economics or native simulation fidelity.

## 2. Upgrade the installed skill with a separate Finance lane

Implement in the source checkout, test/package it, then update the installed distribution. Do not hot-patch only `~/.flashloan-agent/flashloan-skill`; the next install could overwrite the change.

Proposed new lane: `src/finance/cli.ts`, with a bundled `schemas/finance-v1.schema.json` and a Finance section in the installed skill instructions. Put native helpers next to the existing EVM/XRPL boundaries where possible; create only the new entry point/contracts that isolation requires.

Proposed commands: `capabilities`, `positions`, `compare`, `prepare`, `simulate`, `execute`, `reconcile` and `watch`. These are a design contract, not commands to run today.

The current flash-run-request/1 and prompt-v6 prefix are pinned and reject unknown keys. Do not append lending/prediction fields to those packets or silently repurpose the current arbitrage solver. A debt action has a different objective and permissions from a profitable closed swap cycle. Preserve existing arbitrage profit floors; define an independently owner-approved cost/risk policy for debt reduction rather than weakening the old floor to admit it.

Example proposed input, not an existing runtime request:

```json
{
  "schemaVersion": "finance-intent/1",
  "requestId": "owner-generated-id",
  "network": "arbitrum",
  "accountRef": "verified-account-reference",
  "intent": "reduce-debt-risk",
  "positionRef": "protocol-and-market-qualified-position",
  "mode": "prepare",
  "policyRef": "owner-approved-profile-hash"
}
```

The request does not grant authority. `execute` would additionally require a current admitted plan, exact native simulation, correct signer/executor binding, owner authority and reconciliation support. Keep the installed runtime self-contained: neither packaging nor operational code should import `bd-team/scripts`.

## 3. Add position-aware planning before flash execution

The existing scanner and route solver know market liquidity. A lending action also needs the actual debt position, collateral owner, allowances/delegations, health/loan semantics and exact protocol operations. Add a narrow position adapter before presenting “repay with collateral”.

An arbitrage executor that checks operator `owner()` does not automatically control a user’s loan or collateral. Decide the supported position-ownership model explicitly: user-signed transactions, a compatible smart-account/delegation path, or a separately authorized operator-owned position. Verify protocol withdrawal/repayment authority before building the action. Start with one controlled account and one market; do not assume a single operator key can manage arbitrary users.

For a reviewed EVM collateral-funded repayment, the conceptual flow is flash-borrow debt asset → repay the selected debt → withdraw authorized collateral → swap only the permitted collateral amount → repay flash principal and fee → return residuals → assert debt/collateral/cost postconditions. The exact ordering and achievable risk change depend on the protocol and wallet model. Existing closed-cycle swap calldata is not sufficient evidence that this recipe works.

First support ordinary repayment and unsigned previews. Admit one flash-assisted recipe only after a protocol-specific builder, deployed executor or compatible account route, captured live-state simulation and owner-authorized pilot verify it. No cross-chain flashloan; multi-chain transfers need separate settlement and recovery.

## 4. Roll out the four networks honestly

| Network | First addition | Before executing |
|---|---|---|
| Arbitrum | Position report and one debt-reduction preview | Live position authority, executor ABI/code hash, route costs, native simulation, receipts and reconciliation. |
| Base | Same Finance contract with Base adapters | Current canonical-block semantics, Base-specific deployment and fee accounting; do not reuse Arbitrum executor addresses. |
| Robinhood | Discovery plus explicit missing-capability reasons | Resolve the actual registry/deployment/adapter gate that currently leaves snapshot/quote false, then run the same evidence tests. |
| Native XRPL | Explicit capability row; asset/reserve-aware account and loan statements when supported | Separate native transaction/preflight/sign/submission; current amendment/object permissions; validated-ledger result. Never coerce it into EVM calldata. |

XRPL discovery and unsigned simulation are already named MCP operations. Native credit is a different feature. The current official Batch reference excludes loan/vault inner transaction types, and no native flash lender was verified in the preceding investigation. Treat XRPL Finance as native account/payment/credit reporting and separately admitted standalone operations. Fix or replace the previously inspected sign-and-send hardcoded-testnet fallback before considering that wallet helper reusable in a sign-only flow.

## 5. Reuse the existing prediction lane

The installed skill already has `src/prediction/cli.ts`, `PredictionRuntime`, strict JSON request/result contracts and independent ledger/owner authority. Extend the UI/MCP to research or prepare a prediction intent, then hand it to this lane with its existing policy, capital reservations, order lifecycle, cancellation and reconciliation semantics. Do not send prediction orders through the flashloan prompt or executor.

Keep trading capital separate from flash liquidity and loan collateral. Default the account feature to research/watchlists. Any order preparation must preserve venue, collateral, units, fees, eligibility and resolution rules. An acknowledged order is not a fill, a fill is not settlement, and cancellation can leave partial positions. No implicit borrow-to-bet strategy.

## 6. Make onboarding a wrapper over this upgrade

User enters a public wallet → app shows supported positions and missing coverage → user chooses “Understand”, “Repay” or “Reduce risk” → MCP builds the evidence-backed preview → local wallet/skill reviews and approves the exact action → the app tracks native settlement and the resulting position.

A watch-only account is useful before signup. Require authenticated ownership and wallet authority only when they are actually needed. Existing-wallet connection comes before asking the user to fund a new embedded wallet. XRPL setup includes live reserve, issuer/trust-line and destination-tag prerequisites; EVM setup includes actual connected network, fee funds/sponsorship capability and bounded approvals. One review screen can contain multiple required signatures; do not advertise “one click” before the actual flow supports it.

## 7. Suggested implementation sequence and acceptance

1. **Contract/capability release:** explicit XRPL row, finance schema, operation-specific unknown/blocked states and a compatibility flag. Old public API and pinned flash packets remain byte-compatible when disabled.
2. **Read-only Finance release:** one Arbitrum/Base position adapter, private owner isolation, direct protocol reconciliation and accurate missing coverage. Robinhood and XRPL report their actual supported subset.
3. **Prepare/simulate release:** one ordinary repay/deposit path with plan hash binding, chain/account/market identity, fresh fees/state, expiry, explicit approvals and native simulation evidence.
4. **Local execution pilot:** one owner-authorized account/market, exact bytes simulation, receipt-backed outcome, idempotent recovery and halt on UNKNOWN/MISMATCH. No global public execution switch.
5. **Flash-assisted protection:** one separately reviewed same-chain position recipe; preserve existing arbitrage policy and validate risk/cost postconditions.
6. **Prediction integration:** reuse the installed independent lane; add only the account UI and authenticated research/preparation handoff required by the selected scope.

Run the existing affected worker/tool/public-contract tests and type checks, plus skill typecheck and affected EVM/prediction tests. Add focused checks for real captured MCP inventory, missing XRPL capability row, Robinhood discovery-only response, watch-only ownership, wrong-chain plan, expired state, unauthorized collateral, partial result, unknown receipt and disabled-feature compatibility. A fixture-only success does not certify a live adapter. Funded/live acceptance is a separate owner-authorized step.

The first implementation increment should therefore be **capabilities + position report + repay preview**, not broad autonomous execution. It creates a useful product upgrade while reusing the current research and local-runtime investment.

Locked sentence: Add Finance mode to the existing MCP and skill, retain the research-versus-execution split, and admit each native action using real position authority and reconciled outcomes.
