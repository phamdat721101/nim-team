# 03 — Per-Project Upgrades (15 frames × 9 projects)

For each project: a structured table mapping each Gstack frame to a concrete upgrade. Where a frame already applies, called out as "already shipped" — these are the strengths to lean on. Where it doesn't, the upgrade is the gap to close.

This is the **operational translation** of [`02-gstack-universal-playbook.md`](./02-gstack-universal-playbook.md). Each row in each table is a candidate work item for the next quarter.

Reading hint: skim §A first to see how the framework lands on n-payment, then jump to your project of interest.

---

## A. n-payment SDK (the flagship)

**Current category claim:** "the multi-protocol agent-payment SDK — 22 chains, 11 protocols, 13 flows."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Ship `n-payment.dev/dashboard` v0 within 7 days: live npm downloads, paid-MCP catalog, $SPACE volume routed, paid-call total. Stop pitching "modeled MRR"; pitch live numbers. |
| 2. Convergence of factors | Partial | Pitch 5 factors: (a) MCP swing-vote settled, (b) x402 75M tx/30d & growing, (c) Coinbase MCP triad is buyer-only — seller gap is open, (d) Creditcoin/SpaceRouter integration shipped, (e) DePIN×AI×crypto rotation. Update README + pitch deck to lead with this stack. |
| 3. Asymmetric "only X" | **Already** | "The only multi-protocol agent-payment SDK with first-class Creditcoin + SpaceRouter and a public May 19 Substack walkthrough." Lock this exact phrasing. |
| 4. Leader in growing space | Partial | Claim explicitly: **"the leader in the multi-protocol paid-MCP-as-a-Service category."** Today 0 competitors with the seller-side runtime. Use this in every pitch. |
| 5. Anti-establishment authenticity | **Already** | MIT-licensed, no VC investors, public Substack, open repo. **Strong.** Continue to lead with this. |
| 6. Reflexive loop | Partial | Document the loop: paid MCP shipped → Bazaar/Bedrock/Cursor catalog inheritance → buyer agents discover → buyer cohort drives next MCP → catalog network effect. Add diagram to the v0.20 README. |
| 7. Macro context | Partial | Add a 1-paragraph "macro context" section to README: x402 75M tx/30d, MCP standard ratified, DePIN×AI×crypto thesis hot, regulatory inflection in agent-payments. |
| 8. Burden of proof | **Gap** | Ship dashboard (Frame 1) + 3 lighthouse paid MCPs in 90 days (per Creditcoin grant §06). The dashboard *is* the proof artifact. |
| 9. Tail scenario | Partial | Articulate clearly: **USC Reputation Oracle on Creditcoin mainnet** = single contract reads ERC-8004 across every chain. No competitor can build it without being on Creditcoin. Re-emphasize in every grant pitch. |
| 10. Forcing function | Partial | The Hosted Gateway SaaS subscription + 0.5% volume fee is the forcing function — but only if Gateway ships. **Day-50 deliverable from Creditcoin grant §06 M2.** |
| 11. Convenience / always-on | Partial | `npx github:phamdat721101/payment-skill` = 5-min UX. **Already strong.** Extend to: hosted Gateway = 0-friction for buyers. |
| 12. Composability | **Already** | 11 protocols, 22 chains, MIT, optional peer-deps, paid-MCP server, Bazaar discovery. Composability is the SDK's identity. |
| 13. Constrained surface | **Already** | The seller-side MCP runtime (only one with hardened paid-MCP server + 11 protocols + EIP-712 receipts). Don't sprawl. Deepen. |
| 14. Rebalancing alignment | **Already** | Anchored on agentic-payments + DePIN — the rotating-*to* sub-category. **Strong.** |
| 15. Contrarian-but-defensible | **Already** | "Multi-protocol won the standards war; betting on a single rail loses." Defensible because of MCP convergence + Bazaar precedent. |

**Top 3 n-payment moves this week:**
1. Ship `n-payment.dev/dashboard` v0.
2. Rewrite the npm README with the convergence + reflexive-loop + tail template.
3. Schedule the 3-lighthouse-paid-MCP build per the Creditcoin grant §06 plan.

---

## B. OpenX (publish-and-earn brain marketplace)

**Current category claim:** "publish-and-earn brain marketplace, dual-tier (Fhenix EVM + Sui Trustless)."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Publish a dashboard: brains imported, brains paid for, $-equivalent flowing, top sellers. Anchor on **paid-imports / month**. |
| 2. Convergence | Partial | Stack: (a) Walrus pricing $0.028/yr/brain, (b) MemWal compose for cross-chain agent memory, (c) Tatum × Walrus hackathon June 6, (d) Sui Overflow June 21, (e) AI-memory rotation-to. Lead every pitch with all 5. |
| 3. Asymmetric "only X" | Partial | Today: **"the only publish-and-earn brain marketplace native to Walrus with Fhenix encrypted-tier."** Lock phrasing. |
| 4. Leader in growing space | **Gap** | OpenTusk competitive analysis showed they're an emerging competitor. **Claim leadership now**: "first dual-tier (encrypted EVM + trustless Sui) brain marketplace." Don't let OpenTusk define the category. |
| 5. Anti-establishment | **Already** | Open builds, public PRDs, public competitive analysis. Continue. |
| 6. Reflexive loop | **Gap** | Draw the loop: publish brain → buyer imports → seller earns → publishes more → catalog grows → more buyers. Add to README. |
| 7. Macro context | Partial | Anchor to: AI agent-memory thesis + Walrus mainnet + Sui Overflow window. Document why *June 2026* is the time. |
| 8. Burden of proof | **Gap** | Hackathon win at Tatum × Walrus (June 6) = the proof artifact. Submit and win. |
| 9. Tail scenario | Partial | Articulate: **"OpenX × MemWal Compose becomes the standard cross-chain agent-memory primitive on Sui Overflow demo day."** Sui Foundation feature. |
| 10. Forcing function | **Gap** | What forces brain authors to publish on OpenX vs OpenTusk? Need: (a) better revenue split, (b) cheaper Walrus storage flow, (c) MemWal Compose interop that competitors lack. Lock this advantage. |
| 11. Convenience / always-on | Partial | Need a one-click publish flow. Shipped? Verify in the PRD package. |
| 12. Composability | Partial | MemWal Compose is composability play. Publish the SDK + examples to maximize 3rd-party extensions. |
| 13. Constrained surface | Partial | The encrypted-tier brain marketplace on Fhenix CoFHE = constrained (only place to do encrypted brain trading). Don't sprawl into general agent infra. |
| 14. Rebalancing | **Already** | AI memory + DePIN storage = rotation-to. Strong. |
| 15. Contrarian | Partial | "Publish-and-earn beats subscription-based agent memory." Articulate the defensible reason: per-import pricing is 100× cheaper than subscriptions for low-utilization buyers. |

**Top 3 OpenX moves this week:**
1. Submit Tatum × Walrus by June 6 (PRD package already exists).
2. Lock asymmetric-positioning phrasing on Walrus + Fhenix dual-tier.
3. Ship a public dashboard mockup (even with placeholder numbers).

---

## C. Kinetic (agentic-DeFi product)

**Current category claim:** "agentic-payments product on Somnia, Morph, SoSoValue, LiFi."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Public dashboard: agent-routed volume, rails active, deposits, MoM growth. **Cash flow > token incentives.** |
| 2. Convergence | Partial | Stack: (a) Somnia Cohort 2 active, (b) LiFi 23 chains × 14 flows, (c) SoSoValue Buildathon Wave 2, (d) Morph Hoodi sponsored facilitator live, (e) agentic-DeFi rotation. |
| 3. Asymmetric "only X" | Partial | "The only agentic-DeFi product that auto-routes across Somnia + LiFi 23 chains via Compact lock + calls-on-delivery." Lock phrasing. |
| 4. Leader in growing space | **Gap** | Per the SoSoValue competitor intel session: 16 projects in the Buildathon. **Claim category leadership** as the only multi-chain agentic-DeFi product with shipped LiFi integration. |
| 5. Anti-establishment | Partial | Public competitive intel + open builds. Lean harder into "no VC, real shipping." |
| 6. Reflexive loop | **Gap** | Trade volume routes through Kinetic → fee captured → published volume → more agents discover → more trades. Diagram and publish. |
| 7. Macro context | Partial | Per yesterday's Hyperliquid synthesis — Hyperliquid is the rail #6 to add. Re-anchor pitch to "the agent's perpetuals access layer". |
| 8. Burden of proof | **Gap** | Top-3 in SoSoValue Buildathon Wave 2. Top-3 in Somnia Cohort 2. Both = proof artifacts. |
| 9. Tail scenario | Partial | "Kinetic wins both Somnia Cohort 2 + SoSoValue Wave 2 simultaneously → 2-channel distribution + co-marketing across both ecosystems." |
| 10. Forcing function | Partial | Compact lock + calls-on-delivery from LiFi integration is structural — once routed, requires Kinetic-style settlement. Document the lock-in. |
| 11. Convenience / always-on | Partial | One-prompt agent UX needed. "Pay for any cross-chain DeFi action via Kinetic" = single-call surface. |
| 12. Composability | Partial | Open the LiFi integration as an SDK extension. Encourage third-party agents to use it. |
| 13. Constrained surface | **Gap** | Pick one: cross-chain agentic-DeFi on Somnia, OR LiFi-routed agentic execution. Don't be both. The deeper one wins. |
| 14. Rebalancing | **Already** | Agentic-DeFi rotation-to. Strong. |
| 15. Contrarian | Partial | "Cross-chain agent-DeFi beats native-only chains." Defensible because no single chain has all liquidity. |

**Top 3 Kinetic moves this week:**
1. Pick the constrained surface (cross-chain Somnia OR LiFi-routed) and double down.
2. Public volume dashboard (even mock).
3. Top-3 placement in SoSoValue Wave 2 (per existing 6-upgrade plan).

---

## D. Stellar (n-payment Stellar Session SDK + SCF)

**Current category claim:** "n-payment Stellar Session SDK as the canonical agent-payment-channel infra for Soroban."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Stellar Session usage metrics: channels opened, payments routed, $-volume. Public dashboard at `n-payment.dev/stellar`. |
| 2. Convergence | Partial | Stack: (a) SCF v7.0 lifecycle ($1.35M ceiling), (b) Stellar APAC hackathon, (c) Risein × Stellar Hill Journey program, (d) Stellar Session SDK already in n-payment v0.10, (e) AP2 + ERC-8004 integration ready. |
| 3. Asymmetric "only X" | Partial | "The only agent-payment SDK with first-class Stellar Session payment-channel support + AP2 mandates." Lock phrasing. |
| 4. Leader in growing space | Partial | Stellar agent-payment is small but growing. Claim leadership now. |
| 5. Anti-establishment | **Already** | MIT, public, no VC. |
| 6. Reflexive loop | **Gap** | Diagram: SCF Build round → Stellar Session adoption → mainnet usage → SCF #44 (June 14) leads → SCF Audit + Build → ecosystem feature. Loop closes through SCF v7 sequencing. |
| 7. Macro context | Partial | Stellar fintech rails growing post-USDC. Anchor to remittance + agent-payment + RWA. |
| 8. Burden of proof | **Gap** | SCF #44 application by **June 14**. Win = proof artifact. |
| 9. Tail scenario | Partial | "n-payment SDK becomes the recommended agent-payment SDK on Stellar Developer Docs." Stellar SDF feature. |
| 10. Forcing function | Partial | Stellar Session = sub-cent micropayments without per-call gas. Force agents to it for high-frequency use cases. |
| 11. Convenience / always-on | Partial | One-prompt UX needed: "pay through Stellar Session for any HTTP call." |
| 12. Composability | **Already** | OpenZeppelin Channels integration shipped. Open. Third-party-friendly. |
| 13. Constrained surface | Partial | Stellar Session payment-channel SDK on Soroban. Don't sprawl into general Stellar tooling. |
| 14. Rebalancing | Partial | Stellar fintech rails are rotation-to (post-USDC + post-x402). Anchor here. |
| 15. Contrarian | Partial | "Sub-cent micropayments via Stellar payment-channels beat per-call gas." Defensible. |

**Top 3 Stellar moves this week:**
1. SCF #44 application by June 14 (8 working days from now).
2. Lock the "only Stellar Session SDK with AP2 + ERC-8004" phrasing.
3. Add Stellar metrics to `n-payment.dev/dashboard` (Stellar Session channels opened, $-volume).

---

## E-I — continued in part 2

This file continues with Creditcoin, Minebean, Fhenix, Morph, and Virtuals in the same template format (Frame 1-15 × project). See file `03-per-project-upgrades.md` continuation below this section, or jump straight to [`04-action-list-by-project.md`](./04-action-list-by-project.md) if you want concrete next-7-day moves.

---

## E. Creditcoin / Spacecoin / SpaceRouter (the Tae Oh stack via n-payment)

**Current category claim:** "the only agent-payment SDK with first-class Creditcoin + SpaceRouter, applying to CEIP for $100K equity grant."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Public dashboard tracking: $SPACE volume routed through SDK, Creditcoin tx generated, % of SDK calls touching Creditcoin chains. Critical for CEIP M2/M3 reporting. |
| 2. Convergence | **Already** (in §06 of grant pitch) | 5 factors: (a) integration shipped v0.19, (b) CEIP open + funded, (c) Tae stack one-founder, (d) USC v2 testnet, (e) SpaceCoin TGE Jan 2026 + 1.05B/mo airdrops. **Strong already.** |
| 3. Asymmetric "only X" | **Already** | "The only multi-protocol agent-payment SDK with first-class Creditcoin + SpaceRouter integration in production." |
| 4. Leader in growing space | **Already** | Claim: "the leader in agent-payment integration on Creditcoin." Today: 1 SDK, growing ecosystem. **Move now to lock the position.** |
| 5. Anti-establishment | **Already** | MIT-licensed, public Substack walkthrough, no VC. |
| 6. Reflexive loop | **Already** (in §05 grant) | Provider × Buyer two-sided loop documented. Diagram included. |
| 7. Macro context | **Already** | DePIN × AI × crypto thesis, Spacecoin satellite milestones, $SPACE economy growing. |
| 8. Burden of proof | Partial | The May 19 Substack is *proof for engineers*. Need a Substack #2 ("Why we built n-payment on Creditcoin") for the **CEIP committee** specifically. Per-grant §06 M1 deliverable. |
| 9. Tail scenario | **Already** | USC reputation oracle on Creditcoin mainnet → cross-chain agent reputation primitive. Articulated in §03 of grant pitch. |
| 10. Forcing function | Partial | Hosted Gateway not yet shipped. **M2 deliverable** — must hit Day 60 of grant. |
| 11. Convenience / always-on | **Already** | `npx github:phamdat721101/payment-skill` → 5-min UX shipped. |
| 12. Composability | **Already** | 11 protocols, MIT, optional peer-deps for SpaceRouter. |
| 13. Constrained surface | **Already** | The SpaceRouter agent-bandwidth-payment surface on Creditcoin = constrained, deepening it through paid MCPs and USC Reputation. |
| 14. Rebalancing | **Already** | DePIN + agent-payments rotation-to. |
| 15. Contrarian | **Already** | "Universal Smart Contracts replace bridges + oracles, not just iterate them." |

**Top 3 Creditcoin moves this week:**
1. Submit CEIP application via creditcoin.org/CEIP (per §06 of grant pitch).
2. DM @taelimoh / Tae's office (cold-but-warm template in §06 G2).
3. Substack post #2 — "Why we built n-payment on Creditcoin" for the committee, not engineers.

---

## F. Minebean (lighthouse-customer paid Strategy MCP)

**Current category claim:** "Minebean is a lighthouse customer for n-payment paid MCPs; we ship the BEAN Strategy MCP as a paid x402 service."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Track BEAN Strategy MCP paid calls + $-revenue + agents using the SDK to play BEAN. Public dashboard. |
| 2. Convergence | Partial | Stack: (a) Minebean live with $4.1M annualized fees, (b) `/skill.md` convention spreading, (c) /agents marketplace shell awaiting integrations, (d) n-payment paid-MCP runtime ready, (e) agentic-economy rotation-to. |
| 3. Asymmetric "only X" | Partial | "The only paid x402 BEAN Strategy MCP — built on top of Minebean's free `/skill.md` + n-payment SDK." Lock phrasing. |
| 4. Leader in growing space | **Gap** | Claim: "the canonical paid Strategy MCP for BEAN agents, before Minebean ships their own." Move fast. |
| 5. Anti-establishment | **Already** | Open MIT SDK, free skill.md, no VC. |
| 6. Reflexive loop | Partial | Diagram: BEAN agents discover SDK → pay for Strategy MCP → success → Minebean features us on /integrations → more agents discover → catalog network effect. |
| 7. Macro context | Partial | Anchor to: agentic-economy thesis + `/skill.md` standard adoption + on-chain games rebound on Base. |
| 8. Burden of proof | **Gap** | First 100 paid BEAN Strategy MCP calls = proof artifact. Ship the MCP and publish first-week call log. |
| 9. Tail scenario | Partial | "BEAN Strategy MCP becomes the default integration on agent.minebean.com/integrations when it launches." |
| 10. Forcing function | **Gap** | Need a structural reason BEAN agents *must* use our MCP vs DIY EV calc. Options: (a) lower-latency cached SSE, (b) reputation-weighted EV models, (c) auto-routing via SpaceRouter. Pick one. |
| 11. Convenience / always-on | Partial | Hosted at `bean-strategy.n-payment.dev` 24/7. |
| 12. Composability | **Already** | x402 paid MCP — composable with any agent host (Claude/Cursor/Bedrock/Kiro). |
| 13. Constrained surface | Partial | The BEAN Strategy MCP paid surface is constrained (only one with reputation-weighted models). Deepen, don't sprawl. |
| 14. Rebalancing | Partial | BEAN sits at the intersection of agentic gaming + agentic payments. Both rotation-to. |
| 15. Contrarian | Partial | "Free skill.md + paid MCP > token-incentivized agent SDK." Defensible because token incentives are extractive; SaaS is sustainable. |

**Top 3 Minebean moves this week:**
1. Build the BEAN Strategy MCP example (~3-6 days) and ship to `bean-strategy.n-payment.dev`.
2. Substack post — "From 120 lines to 10 lines: n-payment plays Minebean."
3. DM @minebean_ team via Discord (template in `research/minebean/.../05-n-payment-action-items.md` §D).

---

## G. Fhenix (FHE coprocessor on Arbitrum/Ethereum)

**Current category claim:** "Fhenix CoFHE coprocessor + n-payment encrypted-memory layer for AI agents (via OpenX)."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Track encrypted brain imports / paid calls on the Fhenix tier of OpenX. Public dashboard. |
| 2. Convergence | Partial | Stack: (a) Fhenix mainnet on Arbitrum, (b) $50K Buildathon, (c) FHE × AI agent narrative, (d) OpenX dual-tier already shipped, (e) AI-memory rotation-to. |
| 3. Asymmetric "only X" | Partial | "The only encrypted-memory layer for AI agents on Fhenix CoFHE coprocessor." Lock. |
| 4. Leader in growing space | **Gap** | FHE is small but growing. Claim category leader on encrypted agent memory. |
| 5. Anti-establishment | Partial | OpenX-on-Fhenix is open builds. Continue. |
| 6. Reflexive loop | **Gap** | Need diagram: encrypted brain published → buyers pay for verifiable encryption → seller earns → publishes more → ecosystem grows. |
| 7. Macro context | Partial | FHE × AI thesis is rotation-to. AI-memory is rotation-to. Anchor pitch to both. |
| 8. Burden of proof | **Gap** | Win Fhenix Buildathon = proof artifact. Ship encrypted brain marketplace metrics. |
| 9. Tail scenario | Partial | "Fhenix Buildathon win → CoFHE feature spotlight → encrypted-memory layer becomes Fhenix's default agent infra." |
| 10. Forcing function | **Gap** | What forces an agent to use Fhenix-encrypted memory vs plain Walrus? Need: regulatory privacy mandates, sensitive-data buyers willing to pay 10× for encrypted. Identify and pursue this audience. |
| 11. Convenience / always-on | Partial | Hosted brain-marketplace UX needed. |
| 12. Composability | Partial | Compose with OpenX + n-payment SDK. Document the integration story. |
| 13. Constrained surface | Partial | The encrypted-tier brain marketplace = constrained. Don't sprawl into general FHE tooling. |
| 14. Rebalancing | **Already** | FHE × AI = rotation-to. Strong. |
| 15. Contrarian | Partial | "Encrypted agent memory is a willing-to-pay-10× sub-segment, not a niche." Defensible if we can show 10× pricing on real users. |

**Top 3 Fhenix moves this week:**
1. Submit Fhenix Buildathon by deadline (per existing OpenX upgrade plan).
2. Lock encrypted-tier "only X" phrasing.
3. Identify 1-2 sensitive-data prospects (medical/legal/financial agents) for the encrypted-memory pitch.

---

## H. Morph (payments-focused L2)

**Current category claim:** "Morph payments L2; n-payment ships first-class Morph + Hoodi sponsored facilitator (v0.18)."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | Track Morph-routed paid-MCP volume, sponsored-facilitator gas saved, etc. Public dashboard. |
| 2. Convergence | Partial | Stack: (a) Morph Hoodi sponsored facilitator live in v0.18, (b) Bitget ecosystem accelerator $150M, (c) Build In! Payments hackathon, (d) AltFee + Reference Key adoption, (e) agentic-payments rotation-to. |
| 3. Asymmetric "only X" | Partial | "The only multi-chain agentic-payment SDK with self-hostable Morph Hoodi sponsored facilitator." Lock. |
| 4. Leader in growing space | Partial | Morph agent-payment is small. Claim leader-on-Morph now. |
| 5. Anti-establishment | **Already** | MIT, open. |
| 6. Reflexive loop | **Gap** | Buyer agents save gas via sponsored facilitator → more agents adopt → Morph wins payment volume → Bitget ecosystem feature → more agents. |
| 7. Macro context | Partial | Bitget ecosystem + payment-focused L2 narrative. |
| 8. Burden of proof | **Gap** | Hackathon win in Build In! Payments = proof. Or first 100 paid MCPs settled via Morph. |
| 9. Tail scenario | Partial | "n-payment SDK becomes default agent-payment infra in Bitget ecosystem accelerator." |
| 10. Forcing function | Partial | Sponsored facilitator = zero-gas buyer UX. Force agents to it for low-balance accounts. |
| 11. Convenience / always-on | **Already** | One-line: `'morph-hoodi-testnet'` config in chains.ts. Strong. |
| 12. Composability | **Already** | Self-hostable facilitator + open EIP-3009 + Reference Key. Strong. |
| 13. Constrained surface | Partial | The Morph Hoodi sponsored-facilitator surface = constrained. Deepen. |
| 14. Rebalancing | Partial | Payment-focused L2s + agent-payments = rotation-to. Anchor here. |
| 15. Contrarian | Partial | "Self-hostable sponsored facilitators beat hosted-only solutions for cost-sensitive agents." Defensible. |

**Top 3 Morph moves this week:**
1. Per existing upgrade plan: Track 5 win lane in Build In! Payments hackathon.
2. Public-facing 1-pager on Morph Hoodi gas-savings benefits with hard numbers.
3. Outreach to Bitget ecosystem/accelerator team.

---

## I. Virtuals (BD outreach for ACP / Agent Commerce)

**Current category claim:** "Virtuals Protocol BD target — n-payment as native ACP integration in the Virtuals ecosystem."

| Frame | Status | Upgrade |
|---|---|---|
| 1. Cash flow > narrative | **Gap** | If a Virtuals integration ships: track ACP transactions routed through n-payment. |
| 2. Convergence | Partial | Stack: (a) Virtuals 5K+ agents launched, (b) ACP (ERC-8183) on Arbitrum, (c) n-payment 22 chains incl. Arbitrum, (d) MCP convergence, (e) agent-economy rotation-to. |
| 3. Asymmetric "only X" | Partial | "The only multi-protocol payment SDK with first-class ACP support." Lock if we ship. |
| 4. Leader in growing space | **Gap** | Virtuals is *the* leading agent-launch platform. Position n-payment as the leading payment SDK *for* Virtuals agents. |
| 5. Anti-establishment | **Already** | MIT, public. Helps with Virtuals's open-builder ethos. |
| 6. Reflexive loop | **Gap** | Virtuals agent launches → uses n-payment → other agents see, adopt → Virtuals features us → more launches → loop. |
| 7. Macro context | Partial | Agent-commerce on Arbitrum + ACP standardizing. Time entry now. |
| 8. Burden of proof | **Gap** | First Virtuals agent that ships using n-payment SDK = proof artifact. |
| 9. Tail scenario | Partial | "n-payment becomes the recommended payment SDK in Virtuals docs/announcements." |
| 10. Forcing function | **Gap** | What forces a Virtuals agent to use n-payment vs raw ACP? Need: better cross-chain support, better monetization templates, better discoverability via Bazaar. |
| 11. Convenience / always-on | Partial | One-line ACP wrapper in n-payment. Document. |
| 12. Composability | **Already** | Multi-protocol SDK. ACP + x402 + AP2 + ERC-8004 all wired. |
| 13. Constrained surface | Partial | The "ACP × multi-chain × paid-MCP" intersection = unique surface. |
| 14. Rebalancing | **Already** | Agent-commerce rotation-to. |
| 15. Contrarian | Partial | "Virtuals agents shouldn't be locked to a single rail; multi-protocol unlocks 100× audience." |

**Top 3 Virtuals moves this week:**
1. Outreach to Virtuals BD / dev-rel team — proposal: n-payment as recommended SDK in Virtuals docs.
2. Build a `examples/virtuals-agent.ts` showing n-payment wrapping ACP cleanly.
3. Substack post: "Virtuals × n-payment — adding 21 more chains to your ACP agent in 1 line."

---

## J. Cross-project pattern observations

Looking at all 9 projects through the 15-frame lens, a few patterns emerge:

| Pattern | Project count |
|---|---|
| **Frame 1 (Cash flow dashboard) is a gap** | 7 of 9 |
| **Frame 8 (Burden of proof) is a gap** | 7 of 9 |
| **Frame 6 (Reflexive loop diagram) is a gap** | 6 of 9 |
| **Frame 10 (Forcing function) is a gap or partial** | 8 of 9 |
| **Frame 5 (Anti-establishment) is already strong** | 9 of 9 ✅ |
| **Frame 12 (Composability) is already strong** | 8 of 9 ✅ |
| **Frame 14 (Rebalancing alignment) is already strong** | 8 of 9 ✅ |

**Net diagnosis:** the bd-team portfolio is **technically strong** (composability, rebalancing alignment, authenticity) but **proof-and-mechanism-weak** (no public dashboards, no forcing functions, no reflexive-loop diagrams). The single highest-leverage move across the entire portfolio is **shipping public dashboards** (Frame 1) followed by **identifying / building forcing functions** (Frame 10).

This is actionable. See [`04-action-list-by-project.md`](./04-action-list-by-project.md).
