# Aave for Agents + Aave MCP — Product, Tools, and Action Lifecycle

**Sources:** [`aave.com/agents`](https://aave.com/agents), [`aave.com/docs/mcp`](https://aave.com/docs/mcp) (Overview), [`aave.com/docs/mcp/getting-started`](https://aave.com/docs/mcp/getting-started), [`aave.com/docs/mcp/tools`](https://aave.com/docs/mcp/tools), and a **live, read-only** call against `https://mcp.aave.com` (public JSON-RPC endpoint, no auth) and its `/.well-known/mcp/server-card.json`.

## 1. Product framing (`aave.com/agents`)

Positioning: "The Credit Layer for Agentic Finance." The page pitches Aave MCP as giving agents "capabilities other integrations can't match — from earning and borrowing to position swaps and leverage," explicitly contrasting with read-only market-data integrations.

Demonstrated example flow on the page (a terminal-style interactive mock, not a live call):

```
> Put 500 USDC into Aave so I can earn interest.
✓ [get_markets] 19 USDC routes scanned · best available route selected
╭─ Earn · Supply Preview ──────────────────────────────────────╮
│ 500.00 USDC ───▶ AAVE V4 Ethereum ───▶ Bluechip Prime         │
│ APY now 6.03%   Est. return +30.17 USDC/yr   Monthly ~2.51    │
│ ✓ Your 500 USDC is ready to deposit   ~ Interest rate may change│
╰────────────────────────────────────────────────────────────────╯
[Enter] Review Deposit   [E] Edit Amount   [R] Rescan   [?] Help
```

Three-panel "Your agent asks → Aave prepares → Your wallet decides" explainer matches the docs' five-stage Action Lifecycle (below) almost verbatim.

Market tier naming visible on the page: **Core / Plus / Prime** (and "Bluechip Prime" in the example) — Aave V4's new risk-tiered market structure, distinct from V3's single flat market per deployment.

"Aave Skills" section: five named, tested multi-step workflows — **Deleverage, Yield Analysis, Safe Transactions, Account Activity, Tx Confirmation** — framed as composite workflows "for tasks that require more context" than a single tool call.

FAQ highlights (verbatim facts, paraphrased):
- No API key, no account — just point a client at `mcp.aave.com`.
- Non-custodial — "Nothing holds your keys or moves your funds."
- Coverage: **Aave V3 on 21 chains, and V4 on Ethereum and Avalanche**, from the same endpoint.
- Scope: earn, borrow, repay, withdraw, swap, claim rewards, manage collateral, Savings GHO deposits, plus DAO proposal data.

## 2. Docs — Overview (`/docs/mcp`)

> "Aave MCP gives AI agents a single interface to Aave v3 and v4. Compatible clients can discover markets, inspect positions, simulate protocol actions, and prepare transactions for a user's wallet to review and sign."

**Server endpoint:** `https://mcp.aave.com`

**Action Lifecycle**, five stages, explicitly guaranteed order:

1. **Discover** — `get_markets` (optionally filtered by `symbols`) returns reserve ids that every later stage consumes.
2. **Inspect** — `get_reserve_details` (rates/caps/risk params) and `get_user_summary` (wallet position + health factor).
3. **Simulate** — `preview_action` — reports the resulting state and warns if the action cannot succeed. Docs explicitly flag: "Never skip it before a borrow or a withdraw."
4. **Build** — `prepare_action` — returns an unsigned transaction (preceded by an approval step where needed).
5. **Sign** — the user's own wallet signs/submits; `get_transaction_processed` tells the caller when Aave's backend has caught up (important for chaining a dependent follow-up call).

Explicit guarantee: **"Aave MCP never holds private keys or signs transactions."** For swaps specifically, the server can only relay an order *after* the user has signed it.

## 3. Docs — Getting Started

- Zero-install, remote-only: `claude mcp add --transport http aave https://mcp.aave.com` (shown for Claude Code; ChatGPT/Cursor/VS Code/Codex CLI equivalents are listed too).
- **Prompts/workflows exposed as first-class MCP prompts** (for clients that surface them): `check_health`, `best_stablecoin_yield`, `prepare_supply`, `gho_savings`, `review_position` — with argument *completion* support (a client can offer values as the user types).
- Server self-guidance tools: `get_started` (cold-start, no specific ask yet) and `get_aave_guide` (one topic at a time — overview, v3, v4, positions/health-factor, risks, ids/amounts/signing, prices, swaps/gho/governance, tools/docs). Each topic is also readable as an **MCP resource** at `aave://guide/<topic>`.
- **Direct HTTP calling convention:** `POST /` (alias `POST /mcp`) with a standard JSON-RPC 2.0 envelope. `GET /` or `GET /.well-known/mcp/server-card.json` returns the server card; `GET /health` returns `{"name":"aave-mcp","status":"ok","endpoint":"POST https://mcp.aave.com/"}` (verified live, see §5).
- Protocol versioning: supports both the 2025-era and 2026-era MCP spec revisions; a 2026-revision client must send `Mcp-Method` (and `Mcp-Name` on `tools/call`) headers or the request is refused.
- No API key "today," but documented as a shared service — clients are told to cache reads, poll `get_transaction_processed`/`get_order_status` at a sane interval, and handle `401`/`429`.

## 4. Docs — Tools reference

Tool groups per the docs page (cross-checked against the live server card in §5 — the live list has **more tools than the docs page enumerates**, see note below):

| Group | Tools (docs) |
|---|---|
| Markets & Reserves | `get_chains`, `get_markets`, `get_reserve_details`, `get_emode_categories`, `get_apy_history`, `get_protocol_history` (v4), `get_hubs` (v4), `get_hub_assets` (v4) |
| Positions | `get_user_positions`, `get_position_items` (v4), `get_user_summary`, `get_user_summary_history` (v4), `get_user_activity`, `get_transaction_processed` (v4) |
| Actions (builders) | `preview_action`, `prepare_action`, `prepare_set_collateral`, `prepare_set_emode` (v3), `prepare_liquidation` |
| Rewards | `get_user_rewards`, `prepare_claim_rewards` (v4) |
| Swaps/Orders (v4 backend, version-agnostic) | `get_swappable_tokens`, `get_swap_quote`, `prepare_order`, `submit_signed_order`, `get_order_status`, `get_pending_orders`, `prepare_cancel_order`, `cancel_order` |
| Savings GHO | `get_sgho_vault`, `get_sgho_preview`, `prepare_sgho_action`, `prepare_stkgho_migrate` |
| DAO Governance | `search_governance_proposals`, `get_governance_proposal`, `get_proposal_votes`, `get_user_vote`, `get_proposal_payloads` |
| Guidance | `get_started`, `get_aave_guide` |

**Key conventions documented:**
- **Versioning:** most tools take `version: "v3" | "v4" | "all"`.
- **Reserve selectors differ by version:** v4 uses an opaque `reserveId`; v3 uses `market + token + chainId` as three plain values. Both come from `get_markets`.
- **Amounts are always in main/human units** (e.g. `"10.5"` = 10.5 USDC) — never base units, never hex/scientific notation. `max` is valid for a withdraw/repay amount.
- **Response envelope** is uniform: `{ "data": {...}, "next_actions": [...] }`, with optional `warnings[]` tagged `error | warning | info`.
- **`prepare_action`'s `__typename` discriminates the next step:**

  | `__typename` | Meaning |
  |---|---|
  | `TransactionRequest` | Ready to sign/send: `to, from, data, value, chainId` |
  | `Erc20ApprovalRequired` (v4) / `ApprovalRequired` (v3) | Allowance missing; plan carries the approval tx (or a gasless `bySignature` permit to sign instead) |
  | `PreContractActionRequired` | Two transactions in order: a setup `transaction`, then `originalTransaction` (the actual action) — this is the shape used e.g. for supplying a chain's native gas token via a gateway contract |
  | `InsufficientBalanceError` | Sender lacks funds |

  This maps directly onto the on-chain evidence found in `01-frontend-wallet-flow.md` (`approve(router,0)? → approve(router,max) → deposit(...)`), which is architecturally an `Erc20ApprovalRequired`-then-`TransactionRequest` (or `PreContractActionRequired`-shaped) sequence.
- **What can block an action** (four explicit rules): a supply isn't collateral unless `enableCollateral` was passed to `prepare_action`; collateral backing an open borrow can't be withdrawn (health factor floor); debt can't be repaid to exactly zero (`max` is refused if the wallet holds exactly the borrowed amount, since interest accrues in-flight); and the API lags the chain, so callers must poll `get_transaction_processed` rather than assume immediacy.

## 5. Live verification against `mcp.aave.com`

Both calls below were read-only, used no credentials, and did not sign or send anything on-chain.

```bash
curl -s https://mcp.aave.com/health
# {"name":"aave-mcp","status":"ok","endpoint":"POST https://mcp.aave.com/"}

curl -s https://mcp.aave.com/.well-known/mcp/server-card.json
```

The server card (MCP server-card schema v1) returned:
- `name: "com.aave/mcp"`, `version: "1.0.0"`, `serverUrl: "https://mcp.aave.com/"`.
- `remotes[0].supportedProtocolVersions`: `2026-07-28, 2025-11-25, 2025-06-18, 2025-03-26, 2024-11-05, 2024-10-07` — six MCP spec revisions supported simultaneously.
- **53 tools listed** (full names in `01-frontend-wallet-flow.md`'s companion evidence and reproduced here): the docs' "Tools" page groups them into the categories in §4 above, but the live card additionally exposes tools not mentioned on the docs page at the time of this session — `get_wallet_balances`, `get_risk_premium`, `get_spoke_configs`, `get_multichain_asset`, `get_market_history`, `get_asset_history`, `get_reserve_holders`, `get_interest_rate_model`, and a **Vaults** group (`get_vaults`, `get_vault_preview`, `prepare_vault_action`, `get_vault_activity`) plus `get_safety_module`. This suggests the MCP tool surface is ahead of the published docs — the docs page itself says to treat `tools/list` as the authority "whenever it disagrees with this page," which is exactly what happened here.

```bash
curl -s -X POST https://mcp.aave.com/ -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_markets","arguments":{"version":"v3","symbols":["USDC"]}}}'
```

Result (truncated): a `v3.markets[]` array covering USDC reserves across 21 chains (`chainsCovered: [1, 42161, 43114, 8453, 56, 42220, 100, 59144, 1088, 10, 137, 534352, 1868, 146, 324, 9745, 57073, 5000, 4326, 196, 143]`), each entry carrying `market` (Pool proxy address), `chainId`, `name`, and per-reserve `supplyApyPct`/`borrowApyPct`/`availableLiquidity`/`canSupply`/`canBorrow`/cap-reached flags. Ethereum alone lists **four distinct markets for USDC** — `AaveV3EthereumEtherFi`, `AaveV3EthereumLido`, `AaveV3Ethereum` (Core, pool `0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2` — the canonical mainnet Pool proxy, cross-verifying the frontend's `poolAddress` parameter), and `AaveV3EthereumHorizon`. Each has a materially different USDC supply APY (0.48%, 3.42%, 3.85%, 5.18% respectively at capture time) — confirming that "Aave" is not one market per chain but several isolated pool deployments, which is exactly why `get_markets`' `next_actions` field explicitly warns the caller to rank candidates by checking `isFrozen`/`capReached`/liquidity rather than rate alone.

The response also demonstrates the documented **`next_actions`** convention in practice — six guidance strings returned alongside the data, e.g. reminding the caller to check `chainsCovered` before claiming "best rate," to request wrapped-token symbols (WETH not ETH), and to follow up with `preview_action` → `prepare_action` using the `reserveId`/`market+token+chainId` returned by this call — matching the docs' Action Lifecycle exactly.

## 6. Synthesis: how this connects to the frontend findings (file 01)

- The **non-custodial guarantee is identical** on both surfaces: the web app's cross-chain Supply widget and the MCP's `prepare_action` both terminate in "unsigned transaction, your wallet decides."
- The **`PreContractActionRequired` two-step shape documented for MCP** (`transaction` then `originalTransaction`) is structurally the same pattern observed live in the app bundle (`approve` step(s) then the real `deposit`/`supply` action) — strong circumstantial evidence that the MCP's `prepare_action` and the web app's checkout-style Supply widget share the same transaction-construction engine or at least the same design philosophy, even though we could not get byte-for-byte proof (the exact module the MCP server uses server-side is not visible from the client bundle).
- The **Pool proxy address agreement** (`0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2` appearing both as the `vault`/`poolAddress` parameter in the decompiled frontend Supply builder, and as the live `market` field returned by `get_markets` for `AaveV3Ethereum`) is the strongest hard evidence tying the two investigations together — both point at the exact same on-chain Aave V3 Ethereum Core deployment.
