# 04 — Gstack 15-frame scoring + pre-mortem

Scored against [`.claude/skills/gstack-review/SKILL.md`](../../../.claude/skills/gstack-review/SKILL.md). F13 (low-float) = N/A (non-token product) → scored out of **42**.

## 15-frame scoring

| Frame | Score | Reasoning |
|---|---|---|
| **F1** Cash flow > narrative | **2/3** | Weighted EV +$25–40K Q3–Q4 (reference-partner credit + XRPL builder cohort + Substack #22 + Swell co-marketing). Not 3/3 — no single named paying customer contract yet; revenue is cohort-acquisition + co-marketing weighted. |
| **F2** Convergence | **3/3** | ≥4 trends align in one window: ACP v2 production (Jul) + ACP-on-XRPL live via T54/RippleX (Mar 20) + n-payment t54/RLUSD shipped (v0.28–0.30) + Ripple Swell/Apex NYC Oct 27–29 demo moment. |
| **F3** Asymmetric only-X | **3/3** | 1-of-1: human App-Store concierge (OpenX) + 5-min WebMCP Provider onboarding (HyperMove) + t54-native SDK (n-payment) + APAC builder funnel, on top of the live XRPL ACP rail. No incumbent composes all four. |
| **F4** Leader in growing space | **2/3** | Partners/cohort forming: T54 + RippleX (rail, aligned via n-payment) + 4 DevRel rooms (400K+ reach). Not 3/3 until ≥3 XRPL Provider agents are live in the registry (target: end of Aug sprint). |
| **F5** Anti-establishment authenticity | **3/3** | Community-native APAC/Vietnamese builder funnel; MIT open source; not a corporate-consensus product. |
| **F6** Reflexive loop | **2/3** | Each XRPL Provider onboarded → more OpenX inventory → more buyer demand → attracts next Provider. Loop real but unproven at volume (0→1). |
| **F7** Burden of proof inverted | **2/3** | "The rail is already live and we're already t54-compatible" shifts onus onto the doubter to explain why *not* to use us. Not 3/3 until the demo exists. |
| **F8** Tail optionality | **3/3** | ≥3 named paths: (a) n-payment multi-chain extension beyond XRPL (thesis #3), (b) launch a Pham agent on Virtuals Capital Formation, (c) Eastworlds/robotics settlement, (d) OpenX-S Stellar↔ACP MGUSD corridor. |
| **F9** Structural forcing | **3/3** | Ripple's 75+ regulatory licenses + RLUSD + $95B XRPL volume = institutional tailwind compelling agent commerce onto compliant rails. |
| **F10** Convenience moat | **3/3** | One JSON block + `<script>` = XRPL dApp becomes hireable ACP Provider in 5 min. 10x lower friction than hand-wiring acp-node-v2 + t54 + discovery. |
| **F11** Composability | **3/3** | Composes with ≥3 external primitives: Virtuals ACP + t54 x402 + XRPL/RLUSD + acp-node-v2 + Privy. |
| **F12** Contrarian-defensible | **2/3** | Non-obvious that the *discovery/onboarding* layer (not settlement) is the scarce piece — most read the T54 news as "XRPL done." Defensible once we hold the registry + builder relationships. |
| **F13** Low-float | **N/A** | Non-token product. |
| **F14** Rebalancing | **2/3** | 3 channels: OpenX storefront + HyperMove registry + APAC DevRel. Growing but early; Virtuals directory (V3) adds a 4th once live. |
| **F15** Anti-establishment OSS | **3/3** | All 5 V-items MIT; reference PR to `acp-cli-demos`; no closed code. |

**Aggregate: 39/42** → **workspace 2nd-tier ship-ready** (40–43/45 band ≈ 38–41/42). Honest score — deliberately *not* the 43/45 the first draft claimed, because F1/F4/F6/F7/F12 are aspirational until the Aug sprint + demo land.

**Path to top-tier (≥42/45 → ≥40/42)**: land the live demo (lifts F7→3, F12→3) + get ≥3 XRPL Providers in the registry (lifts F4→3, F6→3). Both due end of Aug sprint.

---

## Pre-mortem

### 5 Tigers (probability × impact, /15)

| # | Failure mode | P | Impact | Weighted |
|---|---|---|---|---|
| **T1** | Virtuals ignores the outreach (DevRel bandwidth) | 45% | MED (2) | **0.90** |
| **T2** | `acp-node-v2` API churns mid-sprint (active repo, 9 open PRs) | 30% | MED (2) | **0.60** |
| **T3** | No XRPL builders convert in the DevRel funnel (supply cold-start) | 40% | HIGH (3) | **1.20** |
| **T4** | t54 facilitator XRPL uptime/limits block the demo | 20% | HIGH (3) | **0.60** |
| **T5** | Aug calendar collision with OpenX PRD-U eats the 40h | 35% | MED (2) | **0.70** |
| | **Aggregate** | | | **4.00/15** |

→ **Ship-it with named mitigations** (3–6 band).

**Mitigations**: T1 — lead with the demo + MIT PR (product-first, not a cold ask); warm path via T54 (already a n-payment dependency). T2 — pin `acp-node-v2` version, wrap behind V1 shim so churn is isolated. T3 — seed the registry with 2–3 of Pham's own XRPL agents before recruiting external builders (guarantee ≥1 live Provider). T4 — cache a recorded demo run as fallback for stage. T5 — V-items are parallelizable and each ships standalone; descope V3/V5 first if the calendar slips.

### 5 Paper Tigers (look scary, dismissed)

1. *"XRPL is already done by T54, so there's nothing to add."* → Settlement ≠ discovery/onboarding. The scarce layer is builder supply + a human storefront — empty.
2. *"n-payment overlaps t54."* → On XRPL yes; but n-payment is the *builder-side install* + 26 other chains. Complementary, not competing.
3. *"Virtuals is a token play in a downturn."* → We touch ACP (the commerce protocol), not $VIRTUAL token economics. Rail volume + licenses are what matter.
4. *"ERC-8183 might not get adopted."* → We integrate the live reference impl, not the standard's ratification; adoption risk is upside optionality, not downside.
5. *"Namespace collision with IBM ACP."* → Irrelevant to integration; different layer, no technical conflict.

### 5 Elephants (unspoken, each mitigated)

1. **Pham SPOF** — 40h on one person. → V-items standalone + MIT so any can be community-picked-up.
2. **Calendar overflow** — Aug is heavy (PRD-U). → Parallelized; hard stop at ≤L; descope order defined (V3→V5→V4).
3. **Brand risk** — over-claiming partnership before Virtuals agrees. → All external comms approval-gated ([communications.md](../../../.claude/rules/communications.md)); frame as "ACP-ready," never "official partner," until confirmed.
4. **Incumbent counter-move** — Coinbase AgentKit / Toku add a storefront. → Our moat is the APAC builder funnel + registry relationships, not code they can copy.
5. **Regulatory shift** — agent-commerce + tokenized-agent securities scrutiny. → We sit at the neutral protocol/discovery layer, settle in RLUSD on a 75-license ledger; lowest-exposure position in the stack.
