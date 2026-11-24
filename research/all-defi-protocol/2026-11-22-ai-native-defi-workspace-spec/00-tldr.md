# 00 — TL;DR: AI-native DeFi workspace spec

## What it is
bd-team gains a **deterministic DeFi execution core** with a **learning loop on top**. Three parties have distinct roles:
- **The LLM** looks for opportunities and writes proposals.
- **Code** decides whether to act, through a 5-stage pipeline: registry decode → finality and runway → bigint solve → fork simulation → symbolic critic.
- **Scoped on-chain keys** limit what can actually happen: EIP-7702 session plus allowlist, and XLS-75 delegation.

Every decision becomes a trace. Each night those traces become replay-tested proposals that the owner approves. The workspace improves from its own evidence and never rewrites its own rules.

## Verdict per PRD area

| PRD area | Verdict | Why (file) |
|---|---|---|
| 4-layer split, 5-stage analyzer, critic | **BUILD** (M1) | Missing today. S1–S3 and S5 are pure functions so the dreamer can replay them (03, 04). |
| EIP-7702 executor | **FIX FIRST** (M0) | The existing contracts can be taken over or replayed, and one of them is **live on Base** (01-C1–C3, C6). |
| 0-bps flash solver | **REUSE + EXTEND** | Morpho, v4 and Balancer callbacks exist. Add `LiFiFlashSolver` (M2). |
| RFQ quoter | **BUILD, gated** | The only scalable intent route. Uniswap vetting is an external write (01-B2). |
| UniswapX/Across fallback hunter | **DEMOTE** | About $0.5/day since Base moved to 0.2 s blocks (01-B1). |
| "< 2 blocks" rule | **CORRECT** → `minRunwayMs` | 0.2 s blocks (01-A11) |
| Profit floor $0.15 | **CORRECT** → net of receipt gas, per chain | The lane-4 $15 fills lost money net (01-B3) |
| XLS-56 Batch / XLS-75 Delegate | **BUILD** (M4) | Enabled on mainnet (verified 2026-11-22) |
| XLS-65 vaults / XLS-66 lending | **GATE** | Not enabled (01-A4, A5) |
| Flare FXRP | **BUILD, corrected flow** | Direct mint through the Core Vault plus FDC proof; open redemption (01-A6, A7) |
| Doppler / Firelight | **GATE** | No verified mainnet address (01-A8) |
| Playbooks, MCP, UI, `.mcpb` | **BUILD, gated** (M3) | Every numeric trigger lives in params, never in prose |
| 50 golden evals | **BUILD as pure fixtures** (M5) | No live end-to-end suite (owner instruction) |
| Nightly dreamer | **EXTEND** `dream-cycle-daily-loop.ts` on nim primitives (05) | Replay-tested, capped at 5 per day, approved by the owner |
| Engine profit accounting | **REPLACE** (M0) | It books invented numbers today (01-C7) |

## 4-state matrix
- **Context:**
  - 7702 contracts, the UniswapX filler and the engine lanes exist in bd-team.
  - flashloan-skill has risk, loss-ledger, lock and fixed-point code.
  - The nim stack is wired in `nim.json`.
- **Signals:**
  - XLS-56 and XLS-75 are enabled; XLS-65 and XLS-66 are not.
  - FXRP moved to direct minting.
  - Base runs 0.2 s blocks.
  - Non-quoter UniswapX edge collapsed after Nov 6.
- **Impact:** Correctness and safety come before alpha. Without a receipt ledger the workspace cannot tell whether it makes money.
- **Build-with-products:**
  - `analyze_intent` becomes an OpenX agent and a HyperMove x402 paid MCP endpoint (M3-T6).
  - n-payment rail treasury idles in the lending allocator.

## How you use it {#how-you-use-it}

| When | Command / surface | You give | You get |
|---|---|---|---|
| Once | `npm run ws:onboard` | Hardware-wallet signature for a segregated sub-wallet, plus plain-English limits | 7702 + XLS-75 delegation; `USER_POLICY.yaml` at `LEVEL_1_DRAFT` |
| Always on | `npm run ws:daemon` | — | Traces, `STATE.md`, `LEDGER.md` (receipts only) |
| Ad hoc | Claude Code/Desktop MCP: `check_portfolio_state`, `analyze_intent`, `propose_rebalance`, `trigger_killswitch` | A question in plain language | An approval card → Approve / Reject |
| Mornings | Briefing | — | Realized P&L, top rejection reasons, SLA, proposal queue |
| 02:00 UTC | `nightly_dreamer` | — | ≤ 5 provisional, replay-tested proposals |
| Review | `nim-skill propose --approve <hash>` | Approve or reject | New `policyHash`/params; rejections train the owner profile |
| Promote | `npm run ws:promote` | — | Up one autonomy level, only if 50/50 fixtures pass, 72 h shadow, sim-match ≥ 99.5% |
| Emergency | "Stop all automation" / `npm run ws:kill` | — | Daemon halted, delegations revoked, in under 10 s |
| Friday | `/cash-gate` | — | Real cash from `LEDGER.md` |

## Gstack
19/42 after the build (10/42 today): **+9 lift**, but below 36. As a result, **only M0 and M1 are green-lit**, and each later milestone is evidence-gated (06). Pre-mortem risk is 4.95/15, so it ships with named mitigations.
