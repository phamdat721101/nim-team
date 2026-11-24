# Prompt Upgrade — 2026-10-21 (v1.02 → v1.03)

## New rule

### Rule #04 (Stylus Activation Status Gate)

The 96 KB Stylus bytecode limit (Rule #02) describes a *capacity*, not an *availability guarantee*. Before any plan assumes a new Stylus contract can be activated on Arbitrum One or Nova **mainnet**, check the current activation-pause status via the official `docs.arbitrum.io/stylus/concepts/activation` (or `docs.arbitrum.io/notices`) page. As of this session, an emergency Security Council action (Oct 2, 2026) has **paused all new Stylus contract activations and reactivations on Arbitrum One and Nova** — existing already-activated contracts continue running unaffected; only *new* activations and *reactivations of expired contracts* are blocked. **Testnet activation (Arbitrum Sepolia) is a separate network and is not stated to be affected by this specific pause** — this needs its own verification before relying on it, since this session's finding is inferred from the pause notice's described scope (One/Nova) rather than a direct read confirming Sepolia's exclusion.

**Trigger case (this session):** the Sep 26 session's prompt text assumed Stylus activation was a stable capability and never checked for an availability gate. A 25-day gap between ecosystem-level sessions meant this load-bearing status change (dated Oct 2, still in effect as of Oct 21) was never captured until today.

**Escalation:** Critical for any plan that schedules a *new mainnet* Stylus activation without first re-checking this status (the pause has no stated lift date as of this session); Low/informational for testnet-only work or for monitoring already-activated contracts (unaffected).

## Metric additions

- **USDG (Paxos Global Dollar) tracker**: launched natively on Arbitrum One Oct 6, 2026; Day-1 DeFi integrations (Fluid, Morpho, GMX, Maple, Uniswap, Kraken); ~$3.09B–$3.5B circulating across the Global Dollar Network; Arbitrum-total stablecoins ~$4B per the Foundation. Revenue-share mechanic: ecosystem partners can earn up to 100% of reserve yield on USDG held on their own platform (does not pay interest directly to end users — routing is platform-level).
- **ERC-8004 agent identity tracker**: live on Arbitrum One since Feb 5, 2026; canonical cross-chain addresses (`IdentityRegistry: 0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`, `ReputationRegistry: 0x8004BAa17C55a88189AE136b182e5fdA19dE9b`) confirmed this session via the `erc-8004/erc-8004-contracts` GitHub repo — same CREATE2-style canonical-address pattern used across Ethereum/Arbitrum/Base/Optimism/Polygon/BNB Chain.

## New canonical surfaces

- #18 — `docs.arbitrum.io/notices` (Security Council emergency actions and activation-status notices — now mandatory to check per Rule #04)
- #19 — `blog.arbitrum.io/usdg-is-live-on-arbitrum` / `globaldollar.com/newsroom/arbitrum` (USDG launch primary sources)
- #20 — `github.com/erc-8004/erc-8004-contracts` (canonical ERC-8004 contract-address reference)
- #21 — Arbitrum Foundation's published Claude Code skill for Arbitrum dApp development (referenced in the Feb 2026 "AI and Stylus" blog post, not yet independently located/verified as a live repo this session)

## Correction to prompt text

- **Rule #02's underlying prompt-context blurb #4 (n-payment)** states n-payment features "native EVM and 96 KB Stylus session guard verification." A direct repo grep this session found **zero files matching `stylus` or `arbitrum` in n-payment's source** — this claim does not currently match the n-payment repo's actual contents. The real Stylus session-guard work (from the Sep 27 session) lives in `openx-rollover`, not n-payment. Flagged for correction in the next full prompt-text revision; not corrected in-place this session since the canonical prompt file structure embeds this blurb inside a larger markdown code block not re-authored this session.

## Daily queries added

- Has the Oct 2, 2026 Stylus activation pause been lifted? Check `docs.arbitrum.io/stylus/concepts/activation` directly, not a news aggregator, before any claim either way.
- Has USDG's revenue-share mechanic published any concrete SDK/integration requirements for third-party platforms wanting to hold/route USDG balances?
- Does `agent-payment/src/mcp-server.ts`'s existing ERC-8004 integration target the confirmed canonical Arbitrum addresses, or a different/Ethereum-only configuration? (Follow-up repo read, not yet done.)

## Preflight (extends v1.02)

*"...and, new this session, has the current Stylus activation-pause status been checked via the official docs page before any plan assumes a new Stylus contract can be activated on Arbitrum One or Nova mainnet (Rule #04)?"*
