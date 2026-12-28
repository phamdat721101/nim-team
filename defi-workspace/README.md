# defi-workspace

An AI-native DeFi workspace you can run on your laptop. **The model proposes, a deterministic 5-stage pipeline decides, scoped keys limit what can happen, and only mined receipts count as profit.**

It watches real UniswapX orders on Base and Arbitrum, works out whether you could fill them profitably, and writes down why every "no" is a no. **By default it is simulate-only:** there is no wallet and no key, and no transaction or order leaves your machine.

New to DeFi? Start with **[docs/first-week.md](docs/first-week.md)**, a 7-day walkthrough built from real output.

## Quick start (about 10 minutes)

Requires Node 20 or later. No API keys and no wallet: it reads public RPCs by default.

This folder is one component of the [`nim-team`](https://github.com/phamdat721101/nim-team) workspace. Fetch only this folder, without cloning the whole repo:

```bash
npx degit phamdat721101/nim-team/defi-workspace my-desk
cd my-desk
npm install
npm test                               # 44 checks, offline
npm run ws:policy -- init              # creates config/USER_POLICY.yaml at LEVEL_1_DRAFT (simulate only)
npm run ws:policy -- lock --note "first policy"   # your approval of that file
npm run ws:daemon -- --minutes 3       # watch live orders for 3 minutes
npm run ws:explain                     # read what happened, in plain words
```

Sample `ws:explain` output:

```text
2026-11-24: 1098 decisions, 0 with positive expected profit.

    873  stage 4 said no: SIM_REVERT
    134  stage 3 said no: PROFIT_BELOW_FLOOR
     79  stage 1 said no: REGISTRY_UNKNOWN_TOKEN
  ...
15:44:28 UTC: someone on eip155:8453 asked to swap 1,004.893532 USDC for at least 0.01684262 cbBTC.
  Could we be the filler who delivers it and keeps the difference?
  ✅ 1. Do we know both tokens?
  ✅ 2. Is there time left to fill it?
  ❌ 3. Can we deliver it for less than we receive?  No: after the best route and gas, the result is below your minimum profit.
     Best route v3:500>WETH>500; expected net $-3.25 (gas $0.01).
  Result: REJECTED_UNPROFITABLE at stage 3. Nothing was sent.
```

## Connect your agent

The workspace has an MCP server, so an agent can use it as a set of tools. After the quick start, run this from the `my-desk` folder (Claude Code shown):

```bash
claude mcp add defi-desk -- npm --prefix "$PWD" run -s ws:mcp
```

Any other MCP client can start the same command: `npm --prefix /path/to/my-desk run -s ws:mcp`.

Then ask: *"Replay the last 5 filled orders on Base and explain each no."*

| Tool | What the agent can answer with it |
|---|---|
| `ws_replay` | Would this desk have filled recent UniswapX orders on Base or Arbitrum, and if not, why? Uses today's prices, so a positive number does not prove a missed profit |
| `ws_explain` | What did the desk decide today, in plain words? |
| `ws_ledger` | What did the transactions I reconciled really earn? |

These three only read and report. The other tools (`ws_funnel`, `ws_census`, `ws_near_misses`, `ws_lessons`, `ws_autopilot`) need strategies of your own before they return anything useful.

To let an agent preview the transactions in its own script, without sending them:

```bash
DW_HOST_SCRIPTS_DIR=/path/to/your-bot npm run ws:sim -- swap.mjs
```

For an xrpl.js script, also set `DW_EXTRA_XRPL=/path/to/your-bot/node_modules/xrpl`. Each transaction is previewed on its own, so a swap does not see the approval before it.

## How a decision is made

Every candidate goes through the same five stages. The first stage that says no ends the evaluation, and the record of that decision is appended to `state/traces/<date>.jsonl`.

| Stage | Question | Example "no" |
|---|---|---|
| 1. Decode | Are both tokens in the registry? | `REGISTRY_UNKNOWN_TOKEN` |
| 2. Finality | Is there enough time left, and is the order not reserved for someone else? | `RUNWAY_LT_MIN`, `EXCLUSIVE_OTHER` |
| 3. Solve | After the best route, fees and gas, is net profit above your floor? | `PROFIT_BELOW_FLOOR`, `NO_ROUTE` |
| 4. Simulate | Does the real fill succeed in an `eth_call` against live state? | `SIM_REVERT` |
| 5. Critic | Does your locked policy allow it (hash, breaker, allowlist, budget, autonomy level)? | `POLICY_HASH_STALE`, `TARGET_NOT_ALLOWED` |

The AI never signs anything. It reads the records, explains them, and proposes changes. You approve a change by re-locking the policy (`ws:policy -- lock`), which records its hash; the critic rejects every candidate while the policy on disk differs from the locked hash.

## Safety model

| Mode | When | What happens to a send |
|---|---|---|
| `SIMULATE` (default) | Any autonomy level below 3, an unlocked policy, or `DW_EXECUTION` not set to `live` | Simulated against live state and traced. Never broadcast. |
| `LIVE_GATED` | `LEVEL_3_COORDINATE` or higher, policy locked, **and** `DW_EXECUTION=live` | Broadcast only if the target is on `allowed_targets` **and** the simulation succeeds. Everything else is blocked and traced. |

The sim guard (`sim-preload.mjs`, `mcp-server/src/sim/guard.ts`) hooks viem/fetch, ethers v6, xrpl.js and the Limitless SDK, so you can wrap *any* Node script with it: `npm run ws:sim -- path/to/script.ts`. Kill switch: `npm run ws:kill -- --reason "..."` writes `state/HALT` and can revoke EIP-7702 and XLS-75 delegations.

## Commands

| Command | What it does |
|---|---|
| `npm run ws:policy -- init \| show \| lock --note "<why>"` | Create, inspect or approve `config/USER_POLICY.yaml` |
| `npm run ws:daemon -- [--once] [--minutes N]` | UniswapX lane → 5-stage pipeline → `state/traces/` |
| `npm run ws:explain -- [YYYY-MM-DD] [--last N]` | Plain-language summary of a day's decisions |
| `npm run ws:replay -- 8453 15` | Replay recently *filled* orders through live quotes and simulation (writes nothing) |
| `npm run ws:reconcile -- eip155:8453 <tx> [holder ...]` | Turn a mined receipt into a ledger line in `state/ledger.jsonl` (the only source of realized profit) |
| `npm run ws:kill -- [--evm] [--xrpl] --reason "..."` / `ws:clear-halt -- --note "..."` | Stop the daemon; `--evm` and `--xrpl` also revoke the delegate, and `--xrpl` cancels the offers it left open. Escrows, channels and checks are listed for you to review / resume after review |
| `npm run ws:sim -- <script>` · `ws:sim-report` · `ws:sim-coverage` · `ws:prove-sim` | Run, summarize, audit and prove the sim guard on host scripts |
| `npm run ws:prove-kill -- evm-local \| xrpl-testnet` | Kill-switch proofs (local anvil; XRPL testnet faucet) |
| `npm test` · `npm run typecheck` | Unit fixtures (including 25 real receipts) · `tsc --strict` |

## Configuration

| File | Committed | Purpose |
|---|---|---|
| `config/USER_POLICY.example.yaml` | yes | Template policy. Addresses marked `REPLACE` are placeholders for your own wallet and contracts. |
| `config/USER_POLICY.yaml` + `.policy-lock.json` | no | Your policy and its approved hash (`ws:policy -- init`, then `lock`) |
| `config/local.json` | no | Machine paths and your deployed fillers. Template: `config/local.example.json`. Env overrides: `UNISWAPX_FILLER_8453`, `UNISWAPX_FILLER_42161`, `DW_HOST_SCRIPTS_DIR`, `DW_EXTRA_XRPL`, `DW_CONTRACTS_DIR` |
| `config/runtime.config.yaml` | yes | RPC URLs and signer placeholders, resolved from env (`BASE_RPC_URL`, `ARB_RPC_URL`, ...). No secrets. |
| `config/strategy-params.json`, `config/registries/*.json` | yes | Lane switches and token registries |

Without a filler contract, stages 1–3 still run (decode, timing, live quotes) and stage 4 reports `SIM_UNAVAILABLE`. That is enough to learn from.

## Going live is not a beginner step

It needs a deployed `UniswapXFlashFiller` and an EIP-7702 executor, a funded wallet, a policy at `LEVEL_3_COORDINATE` you have locked, and `DW_EXECUTION=live`. The Solidity contracts are not in this repository yet; `ws:prove-kill` looks for a Foundry build in `contractsDir`.

Be realistic about profit. On 2026-11-24 the workspace evaluated 1,098 live candidates and none had positive expected profit. Faster, specialized fillers take the real gaps. The blocker is strategy, not autonomy.

## Layout

```text
config/          policy template, runtime bindings, strategy params, token registries
mcp-server/src/
  analyzer/      decode (S1) · finality (S2) · solve (S3) · evaluateIntent (S4 via deps, S5)
  critic/        symbolicCritic: ordered decision table, allowlist + recipient checks
  adapters/      uniswapx (API → candidate) · evmMarket (quotes, filler eth_call) · swapRoutes · order decode
  control-plane/ reconcile (receipt → ledger) · slaMonitor (circuit breaker)
  chains/        killswitch (HALT flag, 7702 / XLS-75 revoke)
  sim/           mode (SIMULATE vs LIVE_GATED) · guard (send hooks) · evmSim
  state/         append-only JSONL stores
scripts/         CLI entry points (daemon, explain, policy, reconcile, kill, sim tools)
docs/            first-week guide, launchd template (macOS, never auto-installed)
```

## License

MIT. See [LICENSE](LICENSE).
