# 05 — The 3-Round Sequencing Plan

**Generated:** 2026-06-02
**Lens:** `/sprint-plan` + `/pre-mortem` (Gstack)

---

## TL;DR

3 SCF rounds. 12 weeks per cycle (per tranche schedule). 24-week total active engagement. **$380K asked / $1.35M lifecycle ceiling.** Lead-domino is n-payment SCF #44 — submit Interest Form **today (June 2)**.

---

## A. The 24-week plan at a glance

```
Round       Submit by   Award by    Tranche 1   Tranche 2   Tranche 3   Mainnet
─────────   ─────────   ─────────   ─────────   ─────────   ─────────   ───────
SCF #44     Jun 14      ~Jul 12     ~Aug 9      ~Sep 6      ~Oct 4      ~Oct 11
n-payment      ↑ apply         ↑ award + 10% T1 + 20%      T2 + 30%       T3 + 40%

SCF #45     Jul 26      ~Aug 23     ~Sep 20     ~Oct 18     ~Nov 15      ~Nov 22
OpenX          ↑ apply             T0 + 10%    T1 + 20%    T2 + 30%       T3 + 40%

SCF #46     Sep 6       ~Oct 4      ~Nov 1      ~Nov 29     ~Dec 27      ~Jan 3
Kinetic        ↑ apply                         T0 + 10%    T1 + 20%      T2 + 30% / T3 + 40%
```

**Weeks 1-12** of n-payment overlap with **weeks 1-8** of OpenX and **weeks 1-2** of Kinetic. Three projects in flight is realistic with focused execution and clear ownership.

---

## B. SCF #44 — n-payment Stellar Session SDK

### B1. Application skeleton (1-page concept doc)

```
Project name:     n-payment Stellar Session Gateway
Track:            Open Track
Budget:           $120K (paid in 4 tranches: $12K / $24K / $36K / $48K)
Duration:         12 weeks

Problem:          AI agents need to pay sub-cent micropayments per call.
                  Existing x402 facilitators charge $0.001/tx minimum —
                  100x too expensive for the agent-economy unit economics.

Solution:         Managed gateway on top of the open n-payment SDK that
                  routes paid agent calls through Soroban one-way payment
                  channels, settling 1000+ calls in a single Stellar tx.

Why Stellar:      Sub-cent settlement (Soroban one-way-channel contract),
                  native multi-sig, regulated FI compliance primitives,
                  Stellar Development Foundation's stated agentic-AI-commerce
                  priority (CEO Denelle Dixon at The Rollup, June 1 2026).

Existing code:    n-payment v0.19 already ships StellarSessionClient,
                  StellarChannelsClient, TrustlessWorkClient (~12K LOC,
                  MIT-licensed, public on GitHub).

First deliverable Stellar Session Gateway live on testnet at
(Proof of Intent): mcp.n-payment.dev/stellar; 100 paid agent calls settled
                  in a single Stellar transaction; transaction hashes
                  posted publicly; integration tests in CI.

Team:             Pham — n-payment SDK lead, 10K+ LOC shipped, 22 chains
                  integrated, MIT-licensed. GitHub: /phamdat/n-payment

Partners:         Trustless Work (escrow), OpenZeppelin Channels (Soroban
                  one-way-channel), Lobstr (wallet UX), Anchor Directory
                  (off-ramp), Aquarius (DEX integration future).

Demo video:       3-minute walkthrough — agent makes 1000 paid calls,
                  settles in 1 Stellar transaction, tx hash on Stellar
                  Expert.
```

### B2. Tranche 1 spec (the Proof of Intent)

By Week 4 (~Aug 9), n-payment Stellar Gateway must have:
- ✅ `mcp.n-payment.dev/stellar` deployed (Cloudflare Worker isolate)
- ✅ Soroban one-way-channel contract deployed to Stellar testnet
- ✅ End-to-end paid-call flow: agent invokes tool → 402 challenge with Stellar Session envelope → buyer signs voucher → handler runs → voucher accumulates → settle on threshold
- ✅ At least 100 paid calls settled across ≥3 different sample MCP servers
- ✅ Demo video posted publicly
- ✅ Integration test suite in CI

This is the deliverable reviewers will inspect at MVP review for the 20% tranche release.

### B3. Internal sprint (Pham, weeks 1-4)

| Week | Focus |
|---|---|
| 1 (post-award) | Refactor `src/stellar/session.ts` for production. Stellar mainnet contract addresses locked. Token list (USDC, RLUSD) verified. |
| 2 | `mcp.n-payment.dev/stellar` Worker route deployed. Soroban contract redeployed to testnet with verified ABI. |
| 3 | 3 sample paid MCPs deployed against Stellar Session — sentiment analyzer, weather, web3 protocol intel. |
| 4 | 100-call demo, video, MVP review submission. |

---

## C. SCF #45 — OpenX-on-Stellar

### C1. Concept doc skeleton

```
Project name:     OpenX-on-Stellar — Publish-and-Earn Brain Marketplace
Track:            Integration Track
Budget:           $130K (10/20/30/40 tranches)
Duration:         12 weeks

Problem:          Users own valuable knowledge (research, prompts, expertise)
                  but have no way to monetize it for AI agents at scale.
                  Existing marketplaces (OpenTusk, MemWal) are storage-only;
                  none has integrated payments.

Solution:         OpenX — publish-and-earn marketplace where AI agents pay
                  users in USDC for per-query access. Settled via n-payment
                  Stellar Session (sub-cent unit economics). Soroban escrow
                  for buyer-protected queries.

Why Stellar:      n-payment Stellar Session (SCF #44 funded, mainnet) is
                  the only payment runtime with sub-cent agent-economy
                  unit economics. Stellar's regulated FI compliance is
                  also a moat for OpenX users in regulated jurisdictions.

Existing code:    OpenX v3 (privacy/fhe-ai-context) already ships dual-tier
                  (Standard EVM + Trustless Sui). Stellar tier = swap
                  PayRouter chain config + redeploy.

First deliverable: Stellar Tier of OpenX live on testnet; 1 reference brain
                  published; 10 paying queries flowing.

Partners:         n-payment (us, SCF #44 alumni), Trustless Work,
                  Stellar Anchor partners.

Building blocks   (Integration Track requirement)
used:             - n-payment Stellar Session
                  - Trustless Work escrow
                  - Soroban smart contracts (access control)
```

### C2. Lead-domino claim

> *"This is the consumer-commercial layer of the Stellar Agentic Stack. The substrate (n-payment Stellar Session, SCF #44) is already on mainnet. We integrate it as the payment runtime for our marketplace."*

This single sentence raises the "Use of Stellar" + "Integration Plan" + "Ready to Build" pillars.

---

## D. SCF #46 — Kinetic-on-Stellar

### D1. Concept doc skeleton

```
Project name:     Kinetic-on-Stellar — B2B Verdict Marketplace
Track:            Integration Track (default; switch to Open if needed)
Budget:           $130K
Duration:         12 weeks

Problem:          AI trading agents lack high-quality verdict signals from
                  AI verdict providers. There's no marketplace where
                  verdict providers can monetize signals B2B.

Solution:         Kinetic — B2B marketplace where verdict providers (with
                  track records like Kinetic's 5,816 resolved predictions
                  @ 60.8% accuracy) sell trade signals to autonomous
                  trading agents. Soroban verdict-registry. Soroswap-routed
                  execution. ERC-8004 reputation.

Why Stellar:      n-payment + OpenX are now on Stellar mainnet. Kinetic
                  completes the institutional-commercial layer of the
                  Stellar Agentic Stack. Soroban verdict-bond contracts
                  let providers stake on verdicts (slashed if wrong).

Existing code:    Kinetic v1 (initia/signal) ships SomniaSignalAgent.sol
                  on Somnia. Port the same pattern to Soroban. 5,816
                  resolved predictions @ 60.8% accuracy is the moat.

First deliverable: KineticStellarSignalAgent.sol deployed to Stellar
                  testnet; 100 verdicts emitted; 1 paying counterparty
                  agent demonstrated.

Building blocks   - n-payment Stellar Session
used:             - Soroswap / Aquarius DEX
                  - Soroban (verdict-registry contract)
                  - Trustless Work escrow (verdict bonds)
                  - ERC-8004 reputation registry
```

### D2. The closing argument

> *"Kinetic completes the Stellar Agentic Stack. n-payment is the substrate (SCF #44, mainnet). OpenX is the consumer surface (SCF #45, mainnet). Kinetic is the B2B institutional surface. Three applications, one coordinated stack."*

---

## E. Owner-day allocation (Pham as solo)

24 weeks × 5 days/week = **120 working days total**. Allocation:

| Activity | Days | % |
|---|---:|---:|
| n-payment SCF #44 — application + tranches 0-3 | 32 | 27% |
| OpenX SCF #45 — application + tranches 0-2 (still in progress when window closes) | 28 | 23% |
| Kinetic SCF #46 — application + tranches 0-1 (still in progress) | 18 | 15% |
| Stellar Quest, Discord engagement, referrer outreach | 8 | 7% |
| Joint Stellar Agentic Stack content (case studies, demo videos) | 10 | 8% |
| Buffer / unknowns / parallel hackathon execution | 24 | 20% |

**Buffer is 20%** — explicitly allocated because Pham's existing commitments (Tatum × Walrus June 6, Sui Overflow June 21, Morph hackathon, Kinetic Hyperliquid rail, etc.) compete for the same 120 days. **If buffer < 15% at any week, a non-SCF commitment must be cut.**

---

## F. Pre-mortem

| Failure mode | Likelihood | Mitigation |
|---|---|---|
| **SCF #44 rejected** | 25% | Reapply to SCF #45 with feedback incorporated. Push OpenX/Kinetic to #46/#47. Lifecycle ceiling unchanged, just shifted 6 weeks. |
| **Mainnet deployment slips past Tranche 3 deadline** | 30% | Allocate 2-week buffer in each tranche. If slipping, communicate proactively with SDF — late deliverables are tolerated; surprise deliverables aren't. |
| **Audit Bank queue too long** | 20% | Apply for Audit Bank intake immediately on SCF #44 award. Saturna as backup if Halborn is queued. |
| **Solo-operator burnout (Pham)** | 30% | Cut non-SCF commitments preemptively if buffer hits <10%. SCF Demo Day visibility is more leveraged than parallel hackathons. |
| **Community vote loss for Open Track (n-payment, Kinetic)** | 15% | Run pre-vote public campaign on Twitter/X + Stellar Discord. Lock in 3 ambassadors per round to vote-recommend us. |
| **OpenX scope creep** | 25% | Lock OpenX-on-Stellar to "Stellar tier swap" — do NOT add new features. Use SCF #45 to ship the simplest version, defer features to Follow-on Build Award. |

---

## G. The "today" action list (June 2, 2026)

**Top 3 actions, in priority order:**

1. **Submit n-payment Interest Form** at `communityfund.stellar.org/awards`. ~30 min.
2. **Complete Stellar Quest** at `quest.stellar.org`. ~2 hours.
3. **Post in Stellar Dev Discord `#scf-general`** introducing n-payment with the Stellar Session use case. Tag @TrustlessWork team and reference our `src/stellar/trustless-work.ts` integration. ~30 min.

**By end of week:**
- 1-page concept doc (per §B1 template)
- 3 verified-referrer outreach DMs sent (Trustless Work, OpenZeppelin Channels, past SCF DeFi-infra winner)
- Demo video draft script

**Stop signal:** If by Friday June 6 the concept doc isn't strong enough to share with referrers, **target SCF #45 instead** — don't ship a weak SCF #44 application.

---

## H. The headline

**Submit the n-payment Interest Form today. Apply for SCF #44 by June 14. Sequence OpenX in #45 and Kinetic in #46. Total ceiling: $1.35M. Total ask: ~$380K initial + $900K follow-on. Total time investment: ~96 working days over 24 weeks.**

Three applications. One stack. Three rounds. The biggest grant Stellar SCF can give us.

---

## Cross-references

- Program anatomy: [`01-scf-v7-program-anatomy.md`](./01-scf-v7-program-anatomy.md)
- Deadlines + pipeline: [`02-deadlines-and-application-flow.md`](./02-deadlines-and-application-flow.md)
- Tips: [`03-tips-from-canonical-sources.md`](./03-tips-from-canonical-sources.md)
- Product mapping: [`04-product-mapping-and-track-selection.md`](./04-product-mapping-and-track-selection.md)
- Cross-product synthesis (June 2 signals → moves): [`../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/`](../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/)
- Live submission portal: https://communityfund.stellar.org/awards
- SCF Handbook: https://stellarcommunityfund.gitbook.io/scf-handbook
