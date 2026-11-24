# 02 — Packaging the flashloan stack as one shareable product (DeFi and XRPL communities)

## 1. What exists today (verified 2026-11-20)

| Asset | Where | State | Shareable as-is? |
|---|---|---|---|
| **flashloan MCP** | `https://mcp.overguild.com` (HTTP, `auth: none`, stateless) | 15 tools across ETH, Arbitrum, Base, Robinhood (discovery only), Sui, and **XRPL**. HS256-signed proofs with a 10-minute TTL. `execution: false` everywhere. Rate-limited: 6 computations/min, concurrency 2. | **Yes.** It is already public and research-only. |
| **flashloan-agent skill** | `~/.claude/skills/flashloan-agent/` and `.claude/skills/flashloan-agent/` | Prompts v4/v6/v7 pinned by SHA256. CLI for scan, solve, simulate, and `execute-auto` (needs owner key plus a private relay). Rust daemon for replay. Prediction lane. | Partly. Execution paths need to be split out of the public build. |
| **unified-alpha-engine** | `bd-team/scripts/unified-alpha-engine.ts` (1,787 lines) | Five lanes. Known defects: the decimals bug, silent `catch {}`s, `allSettled`-coupled latency, 90% log spam (see [01](01-log-vs-ground-truth.md)). | **No.** It is workspace code with bugs and no package boundary. |
| **Executors** | `contracts/src/MorphoV4LiquidationExecutor.sol` (Robinhood, deployed), `ArbitrumMultiSplitFlashExecutor` | Owner-only and zero-capital. | As reference code only, never as a shared deployment. |
| **Ground-truth autopsy scripts** | `evidence/gt.py`, `aave.py`, `liquidation-ladder-coverage.py`, `an.py` | They answer "what did the market pay, who won, where was I". | **Yes, after cleanup.** They are the most honest asset in the stack. |

Live XRPL check through the MCP (`xrpl_discover_arbitrage_routes`, ledger 108454327, XRP↔RLUSD, hypothetical 1,000 XRP):

| Route | 100 XRP round-trip result |
|---|---|
| AMM `rhWTXC2m…` (fee 0.315%) → CLOB | −0.147 XRP |
| CLOB → AMM | −0.576 XRP |

The tool works end to end, returns signed proofs, and labels its output honestly as `ESTIMATE_ONLY`. There was no free spread at rest, which is the expected result.

## 2. What session 01 says the product should be

Session 01 shows the money in liquidations goes to three incumbents. They win through SVR bundles and top-of-block priority, and a shared retail bot cannot match that. A product that promises "run this bot and earn" would:

- lose to `0x9cBb82b9`, `0xeD989EE2` and `0x11E89279` on every SVR market;
- turn us into the custodian of other people's keys and losses;
- repeat the inflated "Net Profit" numbers we have had to debunk in five sessions so far.

What the community lacks, and what we have built and debugged in public, is **truth and safety tooling**:

1. **Autopsy:** "My bot found nothing. Was there anything? Who won, at what tx index, with what priority fee, and was I awake?" This is session 01, automated.
2. **Signed simulation:** "Is this route or liquidation real at block N?" The answer is a proof-signed `ESTIMATE_ONLY` or a simulated result, never a send.
3. **Oracle and capture classification:** "Is this market SVR (Atlas only), push-feed (top-of-block race), or fixed-price (interest drift only)?" One label saves a team weeks of chasing unwinnable lanes.

## 3. Proposed product: **Flashloan Truth Kit** (working name)

One install and three surfaces, all non-custodial with no execution by default.

```
npx flashloan-truth-kit         →  installs:
  ├─ MCP  (remote: mcp.overguild.com, or self-host)   discover · resolve · simulate · autopsy · classify
  ├─ Skill (Claude Code / Cursor / Kiro / Codex)      prompt-pinned workflow: research → simulate → autopsy
  └─ CLI  `ftk autopsy --log my-bot.log --chain base --since 24h`
          → table: market paid $X · you were up Y% · winners · tx index · priority · SVR? · why you missed
```

### New MCP tools to add (thin wrappers over scripts we already have)

| Tool | Source | Output |
|---|---|---|
| `flashloan_liquidation_ground_truth` | `gt.py` and `aave.py` | Morpho, Aave and Robinhood liquidations in a window, with net after the winner's gas |
| `flashloan_winner_forensics` | `blk.py` | tx index, priority fee, whether the oracle update was in the same tx (SVR) |
| `flashloan_oracle_capture_class` | `lib/oracle-classifier.ts` | `SVR_ATLAS` · `PUSH_RACE` · `FIXED_PRICE` · `VAULT_RATE` per market |
| `flashloan_bot_log_autopsy` | `tags.py` and `an.py` | Uptime gaps vs value missed. Log format is adapter-based; ours is the first adapter. |

### Monetisation that maps to the Core (the CLAUDE.md filter)

- **HyperMove (pay):** a free tier at the current rate limits. A paid tier goes through HyperMove's `wrapAgentEndpoint` with x402: about $0.01 per signed simulation and about $0.10 per autopsy report, settled by n-payment. This makes the flashloan MCP a lighthouse paid endpoint for "any dApp becomes agent-callable".
- **OpenX (hire):** list "DeFi Liquidation Autopsy Agent" as a hireable seller agent, with per-query USDC and TEE-attested reports.
- This serves both Core primitives, so it is high priority by the workspace rule.

## 4. XRPL variant: what fits, and what does not

- **Native XRPL has no flashloans.** There are no atomic multi-tx callbacks, so "flashloan arbitrage" on XRPL is a category error. The kit's XRPL story should be **AMM + CLOB route truth**: `xrpl_discover_arbitrage_routes` and `xrpl_simulate_arbitrage_route` already return ledger-pinned, signed estimates over AMM and order-book edges.
- **The audience:** RLUSD and XRP market makers, AMM LPs (auction-slot economics), and wallet or DEX front-ends that want a "best route plus proof" API.
- **Lending, the future tie-in:** when XLS-66 lending (vaults plus loan brokers) ships, the same `ground_truth`, `capture_class` and autopsy surfaces map onto XRPL loan defaults. Prior XRPL lending sessions under `research/xrpl/` and `.nim/xrpl-lending-contribution-20261107` are the grounding to reuse. Do not claim liquidation bots for XRPL until the amendment is live.
- **The bridge story:** Flare FXRP and n-payment corridors let an XRPL user's capital touch EVM flashloan venues. That is a *research* path, not part of the first release.
- **Distribution:** XRPL Grants, the XRPL dev Discord, and the APAC DAO HCMC room (XRPL SEA), per the Vietnamese DevRel priority list. For DeFi: MCP registries, Claude/Cursor skill directories, sqrDAO, and Superteam VN.

## 5. Blockers before any public launch

1. **Proof signing is HS256 with a shared secret.** Third parties cannot verify a proof without the key. Switch to Ed25519 or EIP-191 signatures and publish the public key.
2. **Strip execution from the public package.** Keep `execute-auto`, owner keys and executor deployments in a private build only. The public skill must be scan, simulate and autopsy only.
3. **Do not ship `unified-alpha-engine.ts`.** Extract only the pieces with tests: the oracle classifier, the ground-truth scripts, and the radar maths once the decimals fix lands.
4. **Fix the inflated-number honesty debt.** Every public number must come from on-chain ground truth with the winner's gas subtracted. Session 01's method is the template.
5. **External posts and DMs need owner approval** under `communications.md`. Nothing has been published.

## 6. Suggested first-release scope (owner decision)

- Extract `gt.py`, `blk.py` and `an.py` into a typed `ftk autopsy` CLI, with tests against this session's `evidence/gt.json`.
- Add two MCP tools (`ground_truth`, `oracle_capture_class`) to the existing server.
- Re-cut the skill as a public variant with execution removed.
- Write one launch write-up, drafted locally: *"Our bot found $0. The market paid $85k. Here's the autopsy."* That makes this session the case study.
