# 01 — Build With All Products (2026-10-21)

> Cross-examines today's 3 Arbitrum developments (Stylus activation pause, USDG native launch, ERC-8004/agentic tooling maturity) against the 13-product portfolio, grounded by a direct repo grep this session (not inference from the Sep 26 prompt's product-blurb text).

---

## Repo-grep findings (this session, code-reality check before any build claim)

| Product | What the repo actually contains | Relevant to today |
|---|---|---|
| **openx-rollover** | Real Rust Stylus contract at `/Users/phamdat/openx/openx-rollover/contracts/stylus-rollover-testnet/` with a genuine `Stylus.toml`, compiled `.wasm` artifacts, and deploy scripts (`scripts-deploy/deploy-stylus-testnet.sh`, `verify-stylus-deployment.mjs`) — this is the Sep 27 session's `ArbitrumRolloverSessionGuard`-style work, confirmed real, **targeting Arbitrum Sepolia testnet** | **Unaffected by the Oct 2 mainnet pause** — testnet activation is a separate code path from the Security Council's mainnet/Nova pause. This needs independent confirmation before claiming testnet activation is unaffected (the pause notice's scope — One/Nova only — was read from secondary sources, not the primary notice's exact wording this session) |
| **agent-payment** | `src/mcp-server.ts` contains real ERC-8004 references (confirmed via grep, not previously verified in this topic) | Directly relevant to today's finding that ERC-8004 has canonical cross-chain addresses (`0x8004...`-prefixed) — worth checking in a follow-up session whether agent-payment's integration targets the correct Arbitrum-specific instance of these addresses, or an Ethereum-mainnet-only config |
| **n-payment** | Zero files matching `stylus` or `arbitrum` (confirmed via `find` + `grep`) | The Sep 26 prompt's own blurb #4 claims n-payment has "native EVM and 96 KB Stylus session guard verification" — **this claim is not supported by the actual n-payment repo**. Flagged as a prompt-text correction, not a build gap to close urgently (the Sep 25/26 sessions may have conflated n-payment's generic EVM payment logic with the Stylus-specific openx-rollover work) |

---

## Build move 1 — do NOT plan any new mainnet Stylus activation until the pause lifts

The single most important action this session enables is a **negative** one: any plan (ours or a future session's) to activate a new Stylus contract on Arbitrum One or Nova mainnet is currently blocked at the protocol level, independent of code quality. This directly affects any future production deployment of `openx-rollover`'s Stylus session guard beyond testnet — the testnet work itself can continue (Arbitrum Sepolia is a separate network from the pause's stated scope), but a mainnet promotion plan should explicitly gate on "has the Security Council lifted the Oct 2 pause" before scheduling.

- **Action**: add a check to whatever release checklist governs `openx-rollover`'s path from Sepolia testnet to mainnet — verify current pause status via `docs.arbitrum.io/stylus/concepts/activation` before scheduling a mainnet activation date.
- **Not today's task**: no code changes follow from this; it's a scheduling/planning constraint.

## Build move 2 — ERC-8004 cross-chain address reuse for agent-payment

`agent-payment/src/mcp-server.ts` already references ERC-8004. Given the confirmed canonical cross-chain address pattern (same `0x8004...`-prefixed addresses across Ethereum, Arbitrum, Base, Optimism, Polygon, BNB Chain), extending agent-payment's existing ERC-8004 integration to explicitly support Arbitrum (if it doesn't already) may require zero new contract-address configuration — only an RPC-endpoint addition. **This is a hypothesis pending a follow-up repo read of the actual addresses `mcp-server.ts` currently targets** — not claimed as verified or as a scoped task yet.

## Build move 3 — USDG as a candidate settlement asset, evaluated cautiously

USDG's revenue-share mechanic (up to 100% of reserve yield back to the platform holding it) is architecturally interesting for any product in our stack that holds stablecoin balances on behalf of users/agents on Arbitrum — but the mechanic requires explicit per-platform integration with Paxos/Global Dollar Network, not passive accrual. Before any product (OpenX, n-payment) adds USDG as a supported settlement asset, the actual integration requirements (is there an SDK? a registration process? minimum balance thresholds?) need a dedicated follow-up read of the Global Dollar Network's own developer documentation — not scoped this session.

## Build move 4 — Arbitrum's own AI-assisted dev tooling as a reference pattern, not something to adopt directly

The Foundation's own Claude Code skill for Arbitrum dApp development (Stylus Rust + Foundry + viem/wagmi + Docker devnode) is a useful **reference** for how a well-scoped, opinionated AI dev-tooling skill should be structured, if any future work on `openx-builder-skill` (currently missing from this box per `_brain/product-state.md`) targets Stylus scaffolding specifically. Not a direct dependency or integration — a design-pattern observation.

---

## What did NOT change today (explicitly logged to avoid phantom re-discovery)

- PGA/Fast Feed mechanics (Rule #01) — unchanged, sustained from Sep 24-26.
- The 96 KB Stylus bytecode limit itself (Rule #02) — unchanged; what changed is *activation eligibility*, not the limit.
- Robinhood Chain's 35%+ DAO revenue share — carried forward from Sep 26, **not independently re-verified this session**.
- BoLD's Stage 2 progression — the Oct 2 action added a "permissionless guard for the One-Step Proof of BoLD" as part of the same security action; this is a hardening, not a reversal of BoLD's progression trajectory.
