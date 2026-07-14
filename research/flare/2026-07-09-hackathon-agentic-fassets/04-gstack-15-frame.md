# 04 — Gstack 15-frame scoring + pre-mortem

Applied per `.claude/skills/gstack-review/SKILL.md`. Each frame 0-3. F13 low-float N/A for MIT open-source hackathon submission.

## Frame-by-frame scoring

| # | Frame | Score | Reasoning |
|---|---|---|---|
| **F1** | Cash flow > narrative | **3/3** | Agent earns real yield in FXRP during demo (Firelight ~4% APY). Post-hackathon: hackathon prize $5-15K IF IAP track prize matches prior DeFAI ($21K IRL / $10K virtual). FAssets Incentive Program grant candidacy T-22 to Jul 31 = $50K-$200K weighted 40%. Direct cash multiple paths. |
| **F2** | Convergence | **3/3** | 5 forces align same 5-day window: (a) Flare Summer Signal hackathon LIVE Jul 9; (b) STP.13 voting Jul 6-12 → Songbird canary Jul 13-14 → PMW mainnet Sep 1; (c) XRPL AI Hub 1M+ launched Jul 9; (d) MoneyGram MGUSD 500K locations sustained; (e) Substack #14 publishes Fri Jul 10 mid-hackathon-window. |
| **F3** | Asymmetric only-X | **3/3** | Nobody in the hackathon pool has (a) 84K LOC production Flare code head-start + (b) production XRPL AI Hub integration + (c) production Stellar Session integration. **First submission composing ALL 4 IAP layers in one agent loop** — most will demo 1-2 layers. Structural moat vs competitors ~30-40h in time equivalent. |
| **F4** | Leader in growing space | **2/3** | Agent-native FAssets minter category is empty; Pham is first-mover if submitted. Climbs to 3/3 with ≥3 external deployments post-hackathon (users configure their own treasury policy + run their own agent). |
| **F5** | Anti-establishment authenticity | **3/3** | Trustless (agent-collateral in FLR) vs CeFi custody; MIT open-source vs proprietary; agent-native vs SaaS-per-seat; production-composability vs isolated primitive. Aligns with Flare Foundation's "trustless bridge" narrative. |
| **F6** | Reflexive loop | **3/3** | **Every cycle strengthens position**: FXRP earning yield → agent deposits back into vault → yield compounds → agent has more collateral → policy can raise mintThreshold or redeemBatchSize. Every redemption event refills OpenX-S seller MGUSD → seller earns more OpenX-S hires → agent gets more paid_calls → agent has more XRP to redeploy. **True flywheel.** |
| **F7** | Burden of proof inverted | **3/3** | All state on-chain: XRPL memo tx + Flare events + Stellar settlement. Judges verify via Flarescan + XRPL Explorer + Stellar Expert. **Nothing to trust — everything to verify.** |
| **F8** | Tail optionality | **3/3** | 4 Q4-Q1 2027 tail options: (1) FBTC when live (BTC treasury variant); (2) FDOGE when live; (3) Multi-asset AgenticFAssets (single agent manages 3-5 assets); (4) Institutional pilot via Hex Trust custody integration. Each requires zero design changes today. |
| **F9** | Structural forcing | **3/3** | 3 structural forces: (a) FAssets Incentive Program deadline Jul 31 (2.2B FLR to allocate); (b) Anthropic + OpenAI + Circle x402 Foundation formalization Apr 2026 (agent-payment standard institutionalized); (c) EU AI Act Q1 2027 forcing verifiable AI attestations → FCC + PMW compliance-ready. |
| **F10** | Convenience moat | **3/3** | Single config file. One-line start. Deterministic policy. No LLM cost during treasury actions. No user education needed post-config. **10-minute deployment for new user.** |
| **F11** | Composability | **3/3** | 5 stacks compose: (a) `n-payment/src/flare/*` (production); (b) `n-payment/src/xrpl/amm-v2.ts` (production); (c) `n-payment/src/xrpl/wormhole-ntt.ts` (production); (d) `n-payment/src/stellar/session.ts` (production); (e) Firelight/Sceptre/Doppler adapters (thin wrappers). Each stack keeps identity; minimum coupling. |
| **F12** | Contrarian-defensible | **3/3** | Structural moat requires competitor to (a) ship 84K LOC production Flare integration (~40h) + (b) build cross-chain XRPL AMM v2 routing (~20h) + (c) build Wormhole NTT XRPL→Stellar bridge (~20h) + (d) build Stellar session integration (~20h) = ~100h to reach parity. **~2-3 sprint cycles for any competitor.** |
| **F13** | Low float | **N/A** | No token planned. Skip. |
| **F14** | Rebalancing | **2/3** | Q4 launches with 3 chains (XRPL + Flare + Stellar). Climbs to 3/3 Q1 2027 with BTC addition (FBTC) + institutional-custody path (Hex Trust). |
| **F15** | Anti-establishment open-source | **3/3** | MIT license. Repo public on GitHub. Sample policy config included. Any user can fork + configure their own treasury. |

## Aggregate score

- **Frames scoring 3/3**: F1 + F2 + F3 + F5 + F6 + F7 + F8 + F9 + F10 + F11 + F12 + F15 = **12 × 3 = 36**
- **Frames scoring 2/3**: F4 + F14 = **2 × 2 = 4**
- **F13 N/A implicit 3/3 (per gstack-review SKILL default)**: **+3**

**Total = 43/45 — workspace 2nd-tier ship-ready**

## Comparison vs alternative concepts

| Concept | Gstack | Effort | Institutional-narrative fit | Win probability |
|---|---|---|---|---|
| **AgenticFAssets (IAP track)** | **43/45** | 15h | ★★★★★ | **★★★★★** |
| AgenticFlare (DeFAI cross-chain) | 44/45 | 15h | ★★★★ | ★★★★★ |
| OpenX-S × Flare (Marketplace) | 43/45 | 18h | ★★★★★ | ★★★★ |
| PMW XRPL Grant (DeFAI reversal) | 41/45 | 18h | ★★★ | ★★★ |
| FAssetsAgentKit (FAssets Incentive-only) | 42/45 | 10h | ★★★★ | ★★★★ |

**AgenticFAssets is highest win-probability for the IAP track specifically** because it (a) uses all 4 IAP layers, (b) has institutional-narrative fit (enterprise treasury automation), (c) demos in 60s cleanly, and (d) has lowest execution risk (relies on production code Pham has already shipped).

**AgenticFlare (previously #1) is Gstack-higher (44/45)** but is DeFAI-track-oriented (cross-chain payments to XRPL AI Hub agents). Different track = potentially separate submission if hackathon rules allow multi-track entries.

## Pre-mortem — 5 Tigers (weighted risk)

| # | Tiger | Prob | Impact | Weighted | Mitigation |
|---|---|---|---|---|---|
| **T1** | Coston2 FDC attestation slow during demo | 30% | MED (2) | 0.60 | (a) Pre-warm FDC attestation on Fri; (b) demo video edited to skip 90s wait visibly + narrate "attestation typically 90s"; (c) fallback: use pre-attested testnet fixture if live attestation fails |
| **T2** | Firelight vault at 99.6% cap → deposit rejected | 25% | MED (2) | 0.50 | Policy config supports fallback vaults (Sceptre, Doppler); agent auto-switches. Demo shows fallback path if primary fails. |
| **T3** | Judges don't understand "PMW Q3 2026 upgrade" — mark down for incomplete PMW demo | 30% | MED (2) | 0.60 | (a) Demo uses FSA-based Path B (production-ready today); (b) narrate PMW as "post-Songbird-canary-Jul-13-14 production upgrade path"; (c) show PMW code stub in submission BUIDL; (d) Substack #14 (Fri Jul 10 publish) frames PMW as reference-implementation-in-progress. |
| **T4** | Pham 15h weekend sprint overflow | 40% | MED (2) | 0.80 | (a) 84K LOC head-start = only ~500 net-new LOC required; (b) if overflow: cut cross-chain settlement to Stellar (Steps post-cycle); demo just full XRPL→Flare→XRPL loop within IAP scope; still hits 4-layer requirement. |
| **T5** | DoraHacks IAP track doesn't exist / different name / different criteria | 20% | HIGH (3) | 0.60 | (a) Ask user to paste actual DoraHacks page in prior turn; (b) if IAP track doesn't exist, resubmit to closest fit (DeFAI or generic Flare track); (c) core submission still ships MIT regardless of track alignment. |

**Weighted risk score: 3.10/15** — well below 6/15 ship-it threshold. **VERDICT: GO**.

## 5 Paper Tigers (dismantled)

| # | Paper Tiger | Dismantle |
|---|---|---|
| PT1 | "Judges want fancy LLM demos, not deterministic policy loops." | **Wrong**: Hugo Philion's deck theme = "Flare 2.0 meets institutional needs." Institutions want deterministic policy loops NOT LLM-driven treasury (liability risk). AgenticFAssets IS the institutional pitch. |
| PT2 | "84K LOC head-start is unfair; judges will penalize as 'pre-built'." | **Wrong**: MIT open-source; visible on GitHub since v0.6.0 (May 12). All previous work public. The submission builds NEW orchestration (~500 LOC) on TOP of open-source primitives — standard hackathon composition pattern. |
| PT3 | "Cross-chain (3 chains) is too complex; keep it Flare-only." | **Wrong**: 3-chain composition is EXACTLY the "Interoperable Asset Products" thesis. Track name explicitly mentions interoperability. Simplifying to Flare-only defeats the point. |
| PT4 | "60-second demo isn't enough to explain 4 layers." | **Wrong**: 4-layer stack visual + storyboard timing prove 60s is sufficient IF prep is done. Fallback: 90s recording OK if hackathon rules permit; 60s is target-tight. |
| PT5 | "PMW isn't mainnet yet — don't mention it." | **Wrong**: PMW is Flare Foundation's headline Flare 2.0 primitive. Mentioning it (with dual-path FSA fallback) demonstrates awareness of the roadmap + composability. Post-Songbird-canary-Jul-13-14 timing may align with hackathon judging window. |

## 5 Elephants (unspoken worries, named + mitigated)

| # | Elephant | Named risk | Mitigation |
|---|---|---|---|
| **E1** | **Winning depends on subjective judge preference** — technical excellence ≠ win | Judges may prefer "prettier" UI demos over agent-loop mechanics | Pre-recorded video with narration + storyboard timing + wallet-visual proof = judges see mechanics AND polish. Full-length backup recording available. |
| **E2** | **FAssets Incentive Program deadline Jul 31** = pressure to ship regardless of hackathon | If hackathon slips, FAssets Incentive submission still needs to hit Jul 31 | (a) 15h weekend sprint hits both deadlines; (b) if hackathon slips 1 week, FAssets Incentive still receives a working submission by Jul 20. |
| **E3** | **Pham dependency on n-payment SDK primitives** — if any primitive has bug, agent breaks | 84K LOC of tested code but production bugs still possible | 672/674 tests passing baseline; smoke test on Coston2 testnet before submission; unit tests for new orchestration ~120 LOC. |
| **E4** | **Cross-chain settlement adds complexity beyond IAP scope** — judges may see it as "off-topic" | Stellar leg not strictly Flare | Frame it as "closing the loop for enterprise treasury automation" — MGUSD refill is the business-value proof-point. If judges push back, cut Stellar leg (T4 mitigation). |
| **E5** | **PMW's timing may confuse judges** — is PMW mainnet or not? | PMW Songbird canary Jul 13-14 conditional; mainnet Sep 1 | Clear communication: "Path B (FSA) is production-ready TODAY; Path A (PMW) is Q3 2026 upgrade path with code stub included." Judges see both paths in submission. |

## Verdict

- **Gstack 43/45** — workspace 2nd-tier ship-ready
- **Pre-mortem weighted risk 3.10/15** — well below 6/15 ship-it threshold
- **Cross-workspace composability** = strongest single differentiator vs other submissions
- **84K LOC head-start** = structural time advantage no competitor can close in a weekend
- **VERDICT: SHIP the 15h weekend sprint**

## Cross-references

- Architecture design in [`./02-agent-architecture.md`](./02-agent-architecture.md)
- Code stubs + demo script in [`./03-code-stub-and-demo-script.md`](./03-code-stub-and-demo-script.md)
- 15-hour sprint plan in [`./05-15h-sprint-plan-and-submission-checklist.md`](./05-15h-sprint-plan-and-submission-checklist.md) (next round)
