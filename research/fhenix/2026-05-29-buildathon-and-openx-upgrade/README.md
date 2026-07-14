# Session — Fhenix Buildathon × OpenX Upgrade Plan

**Date:** 2026-05-29 (Friday)
**Topic:** [Fhenix](../README.md)
**Owner:** Pham (BD/builder)
**Methodology:** AutoResearch skill (web3 agentic market intel) + Garry Tan / Gstack lens (positioning, sequenced execution) + direct repo audit of `/Users/phamdat/privacy/fhe-ai-context/` + cross-reads of `agentic-market-research`, `signal-agentic-research`, `fhe-ai-context` knowledge bases.

## Sources

- **OpenX repo:** `/Users/phamdat/privacy/fhe-ai-context/` (read May 29, 2026)
  - `README.md`, `CLAUDE.md`, `docs/PROJECT_CONTEXT.md`, `docs/USP_BRIEF.md`, `docs/V3_PROPOSAL.md`, `docs/research/PHASE1-V3-REFRESH.md`, `fhe-pay/PRD-00..04`, all 9 `packages/`, `scripts/`
- **Fhenix:**
  - `https://www.fhenix.io/` (homepage + FAQ)
  - `https://cofhe-docs.fhenix.zone/` (docs index)
  - `https://cofhe-docs.fhenix.zone/client-sdk/introduction/overview` (`@cofhe/sdk` overview — full read)
  - `https://github.com/fhenixprotocol/` (active repos as of May 29, 2026)
  - `https://x.com/fhenix` and `https://x.com/laurenmxv` (DevRel)
- **Buildathon:**
  - `https://app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W/`
  - `https://luma.com/fhenix-buildathon` (workshop page; full description)
- **Competitive web reads:**
  - `htx.com` Feb 2026 — Fhenix encrypted DeFi infrastructure interview with Guy Zyskind
  - `phala.com/learn/Confidential-Computing-vs-FHE` — Phala's published FHE-vs-TEE comparison
  - `fhenix.io/manifesto` and `fhenix.io/blog/privacy-in-defi-2025-landscape-recap`
- **Knowledge bases:**
  - `agentic-market-research` — bundle mechanics, x402, Tiger Research, Galaxy/Delphi, marketplace playbooks
  - `signal-agentic-research` — agent-economy theses
  - `fhe-ai-context` — internal architecture and PRDs

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`01-market-intelligence.md`](./01-market-intelligence.md) | Web3 agentic market state in May 2026 (~165M x402 tx / $50M / 69k agents); the FHE-TEE-MPC privacy stack stratifying into a stack rather than a war; Phala's own "combine FHE+TEE" recommendation; the empty competitive quadrant only OpenX occupies | 8 min |
| 2 | [`02-fhenix-deep-dive.md`](./02-fhenix-deep-dive.md) | Fhenix's pivot from FHE-L2 to CoFHE coprocessor; CoFHE architecture (off-chain compute + threshold network secured by EigenLayer); the new `@cofhe/sdk` lifecycle and entrypoints; active repos as of today; ecosystem partners + backers; the **$50K Buildathon** (10-day waves, 6 tracks, Lauren Dutton DevRel, Privacy-preserving AI bullseye) | 11 min |
| 3 | [`03-openx-current-state.md`](./03-openx-current-state.md) | Honest audit of `/Users/phamdat/privacy/fhe-ai-context/` — 9 packages (7 active), 3 verifiable contracts on Arb Sepolia, 23KB cognitive memory consolidator, 19KB CognitiveLanes UI, multi-rail Pay(), KYA agent identity, Pino+Prometheus observability, n-payment privacy mode partially shipped. Strengths + weaknesses listed. | 10 min |
| 4 | [`04-upgrade-plan.md`](./04-upgrade-plan.md) | Concrete plan to make OpenX the best privacy-preserving AI memory product on Fhenix: one-sentence repositioning; three reframes (encrypted L1/L2/L3, FHE+TEE per Phala, per-query x402+KYA); 5-day code path (`@cofhe/sdk` migration + cognitive-memory explainer + Buildathon submit + Lauren Calendly); Buildathon 3-wave plan; n-payment FHERC20 adapter; 30-day kill criteria; investment case. | 12 min |
| 5 | [`05-cortex-teardown-and-applications.md`](./05-cortex-teardown-and-applications.md) | Teardown of `LingSiewWin/Cortex` ("Darwinian memory for AI agents on Arkiv Braga"), distilled into 8 concrete OpenX upgrades ranked by impact÷effort: Claude Code plugin + MCP server, sovereignty-proof script, tiny `recall()`/`act()` facade SDK, Darwinian decay/extend on L1, RaBitQ embedding compression, MMR audit anchor, public SSE event stream, session-key vs owner separation. Three reframes (name the mechanism; ship narrower MVPs; plugin-first distribution). The Arkiv-retirement reversal question (option 3: substrate for working memory). | 13 min |
| 6 | [`06-walform-teardown-sui-walrus.md`](./06-walform-teardown-sui-walrus.md) | Teardown of `walform.wal.app` (decentralized form builder, Walrus Session 2 mainnet submission by 2 humans on weekends). Maps WalForm's full Sui+Walrus+Seal+SuiNS+zkLogin+Enoki+dApp Kit stack to OpenX's parked V3_PROPOSAL "Trustless tier." 8 patterns to absorb (Walrus Sites for per-brain vanity URLs, Seal four-mode access, Enoki sponsored gas, TemplateListing royalty marketplace, AI brain seeding BYOK, Reviewers co-decryption, Walrus file attachments, zkLogin agent burners). Strategic recommendation: parallel tracks, not pivot — Fhenix Buildathon stays Track A, Walrus Session 3 / Sui hackathon becomes Track B. ~12 working days for full Trustless tier launch. | 14 min |
| 7 | [`07-memwal-deep-dive-via-brain-skill.md`](./07-memwal-deep-dive-via-brain-skill.md) | Brain-skill ingest of the official Mysten Labs Walrus Memory ("memwal") workshop YouTube — full 58K-char transcript analyzed. Reveals memwal as Mysten's official shipped product (npm + dashboards + 4 plugins). Establishes the canonical 4-verb agent-memory API of 2026: `remember` / `recall` / `analyze` / `restore`. Identifies OpenX's 4-pillar moat that memwal structurally cannot match (encryption-during-compute, per-query payment, marketplace, ERC-8004 identity). Strategic recommendation: **compose on memwal, don't compete** — use it as the Trustless-tier storage substrate. 8 patterns to absorb. The four-teardown conclusion: OpenX's product shape is now complete and validated four times over. | 14 min |

**Recommended reading order:**

- If you have 5 minutes: read this README's *Headline takeaways* + skim §7 of `04-upgrade-plan.md` (timeline).
- If executing: read `04-upgrade-plan.md` first (action), then `03-openx-current-state.md` (foundation), then `02-fhenix-deep-dive.md` (relationships).
- If pitching/skeptical: read `01-market-intelligence.md` → `03-openx-current-state.md` (proof) → `04-upgrade-plan.md`.

## Headline takeaways

1. **The agentic + privacy intersection is an empty competitive quadrant — and OpenX is the only project that occupies it today** (encrypted memory + multi-rail pay + agent identity + signed bundles, on Fhenix CoFHE + Phala TEE).
2. **Phala's own published FHE-vs-TEE comparison endorses combining both** — exactly OpenX's architecture. This is a third-party validation written by the closest TEE vendor; quote it everywhere.
3. **OpenX's biggest under-marketed asset is its 23KB cognitive memory consolidator (L1/L2/L3) — encrypted at every tier.** No competitor has encrypted cognitive memory. This is the technical headline of the Buildathon submission.
4. **Fhenix is mainnet-live, well-funded ($22M+), backed by Tandem/Offchain Labs, and actively running a $50K Buildathon** with **Privacy-preserving AI as a named track** — OpenX's bullseye. Buildathon is milestone-based (10-day waves), not a weekend hackathon.
5. **Lauren Dutton (DevRel) publishes a public 30-min Calendly** on the Fhenix homepage. Direct intro is achievable in days.
6. **The smallest, sharpest path to winning the slot** is ~5 working days: one-sentence repositioning, `@cofhe/sdk` migration, cognitive-memory explainer, Buildathon submission, Lauren Calendly. Mainnet migration + n-payment FHERC20 are second-week work.
7. **Three reframes compound one narrative:** (a) "encrypted L1/L2/L3 memory layer for AI agents," (b) "FHE+TEE — what Phala recommends," (c) "per-query x402 + KYA — no new standards." All three already match shipped product surface.
8. **Discipline matters as much as ambition** — the `04-` plan explicitly says NOT to revive Sui, NOT to bring back Arkiv, NOT to launch a token, NOT to chase 5 of the 6 Fhenix tracks. One bullseye.
9. **Solo project, bus factor = 1**, but observability (Pino + Prometheus) and architectural rules (`resilientCall` everywhere, owner-only decryption, SOLID at module boundaries) are above hackathon baseline. The foundation is solid.
10. **30-day pass criteria are aggressive but reachable**: 100+ seller wallets, 5+ earning brains, 20+ agent wallets, ≥2 Buildathon milestone payouts, listed on `fhenix.io/ecosystem`, ≥1 co-RT from `@fhenix` or `@laurenmxv`, ≥$50 settled USDC on mainnet.

## Open follow-ups

Carried to the topic-level [Fhenix README](../README.md):

- Confirm Buildathon submission deadlines + per-wave evaluation dates with Lauren Dutton.
- Decide brand domain (`openx.so` vs `openx.app` vs `openx.ai` vs other).
- Decide whether n-payment v0.3 publishes as a *separate* Buildathon milestone or as a Wave 3 component of the OpenX submission.
- Mainnet deployer wallet funding (small ETH on Arbitrum mainnet + USDC on Base mainnet).
- Whether to engage Coffhee, Silhouette, or Felend first as ecosystem partner-buyers (their brains are natural early customers).
- Update `CLAUDE.md` to reflect the new positioning + retire references to the older `/chat` single-agent flow.

## Cross-references

- **Local source:** `/Users/phamdat/privacy/fhe-ai-context/` — 9 packages, 3 mainnet-bound contracts, 24 designed UI screens in `new-ui/`.
- **Fhenix:** `https://www.fhenix.io/`, `https://cofhe-docs.fhenix.zone/`, `https://github.com/FhenixProtocol`.
- **Buildathon:** `https://app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W/`, `https://luma.com/fhenix-buildathon`.
- **DevRel:** Lauren Dutton — `https://x.com/laurenmxv`, `https://calendly.com/lauren-fhenix/30min`.
- **Other bd-team topics:**
  - **n-payment** — Kinetic-style multi-rail SDK; n-payment v0.3 privacy mode (FHERC20 + ContextSeal + metadata filter) is part of OpenX's Wave 3 milestone. See [`../../n-payment/`](../../n-payment/).
  - **Kinetic** — sister product on Morph hackathon track; agentic-payments narrative shares the x402 thesis. See [`../../kinetic/`](../../kinetic/).
  - **Virtuals** — agent commerce protocol; potential ACP-side buyer brains. See [`../../virtuals/`](../../virtuals/).
- **Knowledge bases:** `fhe-ai-context`, `agentic-market-research`, `signal-agentic-research`, `payment-skill`, `n-payment-source`.

## How this session was produced

```
fhenix.io + cofhe-docs + GitHub org + Akindo Buildathon + Luma workshop  ─┐
                                                                          │
docs/USP_BRIEF.md + V3_PROPOSAL + PHASE1-V3-REFRESH + repo audit  ────────┤
                                                                          ├─→  4 markdown files (intel → fhenix → openx → plan)
agentic-market-research + signal-agentic-research KBs  ───────────────────┤
                                                                          │
Phala FHE-vs-TEE comparison + HTX Fhenix interview  ──────────────────────┘
                                                                          │
                                                                          ▼
                                                                       this README — session index
```
