# 02 — Hackathon Strategy (n-payment-centric sprint plan)

**Generated:** 2026-05-27
**Window:** May 27 to July 15, 2026 (49 days)
**Methodology:** Gstack + AutoResearch competitive analysis on 11 hackathons
**Frame:** Use n-payment SDK as the build base across multiple hackathons.

---

## TL;DR — the verdict

You will not win 11 hackathons in 49 days. You will lose all of them trying. Pick 5-6, win 3-4.

| Decision | Hackathons |
|---|---|
| **SKIP** | OKX X Cup, SoSoValue |
| **TOKEN EFFORT** (cheap to add, free win) | Tatum × Walrus, Encode Agentathon |
| **WIN** (focus + ship) | Fhenix Wave 1, Morph, Arbitrum, Mantle, Celo, Sui Overflow, Stellar APAC |

n-payment already has 80% of what 7 of these hackathons need. The missing pieces are concentrated: **Sui adapter, Fhenix CoFHE integration, Celo + Mantle + X Layer chain configs, and one polished demo flow you reuse across 6 submissions.**

---

## Part 1 — Hackathon-by-hackathon analysis

### 1. OKX X Cup ⛔ SKIP

- **Deadline:** May 28, 23:59 UTC (1 day) | **Prize:** $14K USDT
- **What they want:** Uniswap V4 Hooks + World Cup theme on X Layer. Hard requirement per Terms §4(i).
- **What we have:** Nothing aligned. n-payment is not a V4 Hooks SDK.
- **Verdict:** Don't fight on someone else's terrain. AI Agent track listing is real but every submission must include new V4 Hook contract logic. Skip.

### 2. Fhenix Privacy-by-Design Buildathon 🎯 WIN

- **Deadline:** Wave 1 by June 1 (5 days) | **Prize:** $50K grant pool, milestone-based
- **Platform:** AKINDO buildathon, 10-day waves with 4-day evaluation
- **What they want:** Confidential smart contracts using CoFHE SDK on EVM (Eth/Arb/Base testnets). Categories: Confidential DeFi, Private payments, Sealed-bid auctions, Institutional infra, Privacy-preserving AI.
- **What we have:** No Fhenix integration. BUT — Fhenix already shipped "Fhenix402" — first private version of x402.
- **Killer angle:** "n-payment × Fhenix402: the first **multi-protocol** confidential agent payment SDK. Private amounts, private recipients, across x402, MPP, Stellar, XRPL." Fhenix did x402-only privacy. We do privacy across the protocol war.
- **Missing pieces:** `FhenixAdapter` wrapping CoFHE encrypted transfer flows. Encrypted amount/recipient fields in `PaymentAdapter` interface. Demo: agent buys paid API on Arbitrum-Sepolia, transferred amount encrypted.
- **Effort:** 2-3 days for credible Wave 1.

### 3. Morph Build In! Payments 🎯 WIN (highest confidence)

- **Deadline:** June 1 submission, June 4 awards (8 days) | **Prize:** $3.5K USDC
- **Tracks:** Cross-Border Remittance, SME Payments, Payroll/B2B, FX Treasury, **x402 Agentic Payments**
- **Deliverables:** Working demo on Morph + 200-word writeup + public repo + 2-min demo video + minimum 3 build-in-public posts (#MorphBuildSprint #MorphBuildPH)
- **Judging:** Technical 30% / Real-world use 25% / UX 15% / Innovation 15% / Demo 10% / Build-in-public 5%
- **What we have:** **Morph HMAC adapter already shipped in n-payment.** The track is literally named "x402 Agentic Payments." We are the reference implementation.
- **Missing pieces:** Polished demo URL on Morph testnet (~2h). 2-min demo video (2h). 3 BiP posts on X (1h). 200-word writeup (15m).
- **Verdict:** Lowest-effort, highest-fit hackathon on the list. The accelerator intro alone is worth more than the cash.

### 4. Tatum × Walrus 🟡 TOKEN EFFORT

- **Deadline:** June 6, 17:00 UTC (10 days) | **Prize:** $2K + $400 in bonuses
- **What they want:** Tatum Sui RPC + Walrus storage + Sui Mainnet preferred
- **Judging:** Walrus/Tatum integration 30% / Technical 30% / Creativity 20% / Presentation 20%
- **What we have:** No Sui support yet. No Walrus integration.
- **Why do it anyway:** Sui adapter doubles as Sui Overflow prep.
- **Killer angle:** "Agent receipts on Walrus — every n-payment transaction stores its proof on Walrus, retrievable by any auditor without trusting our backend."
- **Missing pieces:** `SuiAdapter`, Walrus blob storage for `PaymentEvent` audit logs, Tatum Sui RPC integration.
- **Effort:** 4-5 days. Win is the building blocks, not the $2K.

### 5. Encode Club Agentathon 🟡 INVESTIGATE FIRST

- **Deadline:** June 8 (12 days) | **Prize:** TBD
- **Status:** Couldn't fetch full details. User mentioned "Sonic" chain.
- **Action:** Open the URL in a browser session, read tracks/sponsors. If generic AI Agents hackathon, our existing demo trivially fits. If Sonic-specific, add Sonic chain config (~30 min) and submit.
- **Effort:** 1 day if generic, 2-3 days if Sonic-specific.

### 6. SoSoValue Buildathon ⛔ SKIP

- **Deadline:** ~June 10 (14 days) | **Prize:** $10K
- **What they want:** AI-powered crypto research and execution products on ValueChain L1.
- **What we have:** Nothing aligned. ValueChain L1 not in chain configs. Research/exec product surface is not a payment SDK use case.
- **Verdict:** Skip. The $10K isn't worth the context switch.

### 7. Arbitrum Open House Buildathon 🎯 WIN

- **Deadline:** June 14 (18 days) | **Prize:** $115K total in prizes + grants
- **Tracks:** General, **Agentic AI**, Robinhood Chain
- **Context:** NYC iteration (Feb 2026): 1,700+ builders, 177 projects, $340K awarded. Categories: payment rails, agentic commerce, prediction markets, tokenized assets.
- **What we have:** Arbitrum Sepolia in chain configs. AP2 protocol. ERC-8004. Agent commerce v0.5.
- **Killer angle:** "n-payment is the agentic commerce primitive that 5 of the NYC winners would have used if it existed."
- **Missing pieces:** Arbitrum **mainnet** deployment (currently only Sepolia). One reference seller deployed on Arbitrum mainnet using n-payment. Polished agentic-commerce flow video (re-use from Morph).
- **Effort:** 3-4 days. Mostly packaging + mainnet deploy.

### 8. Mantle Turing Test Hackathon 🎯 WIN (biggest prize fit)

- **Deadline:** Phase 2 by June 15 (19 days) | **Prize:** $120K total ($100K Phase 2)
- **Backers:** Tencent Cloud, Bybit, Byreal, BGA. Records agent decisions on-chain.
- **Phase 2 tracks:** AI Trading & Strategy, AI Alpha & Data, AI x RWA, Consumer & Viral DApps, **AI DevTools**, **Agentic Wallets & Economy**
- **What we have:** No Mantle chain config. Strong narrative for Agentic Wallets and AI DevTools tracks.
- **Killer angle (Agentic Wallets):** "n-payment + Mantle = the agent wallet that pays anyone with policy controls and audit logs recorded on-chain."
- **Killer angle (AI DevTools):** "n-payment SDK, MCP server, and Kiro/Claude skills. Deploy an agent that earns and spends on Mantle in 30 seconds."
- **Missing pieces:** Mantle chain config (~30 min). One agent that runs on Mantle, takes paid actions, records on-chain.
- **Effort:** 4-5 days.

### 9. Celo Onchain Agents Hackathon 🎯 WIN (cheapest fit)

- **Deadline:** June 15 (19 days) | **Prize:** $5K USDT
- **Tracks:** Best Agent on Celo, Most On-chain Transactions, **Highest 8004scan Rank**
- **Context:** Celo = leading programmable rails for global stablecoin payments. $6.2B monthly volume. cUSD/cEUR/cREAL/cKES native.
- **What we have:** ERC-8004 identity registry already wired. The "Highest 8004scan Rank" track is essentially asking us to deploy our agent identity on Celo and rack up rep.
- **Killer angle:** "n-payment registers an ERC-8004 agent on Celo, runs 1,000+ paid x402 transactions in cUSD, dominates 8004scan rank."
- **Missing pieces:** Celo chain config (mainnet + testnet, cUSD as default). ERC-8004 deployment on Celo. Buyer agent that runs continuous paid calls.
- **Effort:** 2-3 days. Cheapest "real" win on the list.

### 10. Sui Overflow 2026 🎯 WIN (biggest prize)

- **Deadline:** June 20 (24 days) | **Prize:** $500K+ across core + sponsored tracks
- **Track that matters:** **Programmable Payments** — "Build programmable payment systems and financial applications on Sui that move, manage, and transform money intelligently."
- **Plus:** AI Agents track, gasless stablecoin transfers (just shipped May 20).
- **Competition signal:** A project called "Quikt" already documented atomic multi-source agent payments via Sui PTBs.
- **What we have:** No Sui adapter (built for Tatum-Walrus, evolved here).
- **Killer angle:** "n-payment-Sui: first SDK that lets a Sui agent pay across 11 protocols and 18 chains atomically via PTB. Walrus-stored audit logs. Built on Sui's gasless transfer rails."
- **Missing pieces:** Mature `SuiAdapter`. Programmable Transaction Block integration for atomic multi-payment. Sui's new gasless transfer + Walrus audit log.
- **Effort:** 7-10 days from scratch. 4-5 days if Tatum-Walrus already shipped Sui adapter.

### 11. Stellar APAC Hackathon 🎯 WIN (longest runway, highest fit)

- **Deadline:** July 15 (49 days) | **Prize:** TBD via Risein
- **What we have:** **`StellarX402Adapter` and `StellarMppAdapter` already shipped** including charge mode, session channels, SAC transfers. Trustless Work escrow integration.
- **Killer angle:** "n-payment for Stellar APAC: programmable agent payments using Soroban + Trustless Work escrow + Stellar MPP channels. Built for the APAC remittance corridor."
- **Missing pieces:** One regional-flavored demo (PH remittance, IN, ID — pick one). Polished video, deployed dApp on Stellar mainnet.
- **Effort:** 3-4 days when you get there. Lowest-risk submission on the list.

---

## Part 2 — Priority matrix

| Hackathon | Deadline | Days | Prize | Fit | Win prob | Strategic value | Verdict |
|---|---|---|---|---|---|---|---|
| OKX X Cup | May 28 | 1 | $14K | 1/10 | 5% | Low | **SKIP** |
| Fhenix Wave 1 | June 1 | 5 | $50K | 8/10 | 40% | **HIGH** (privacy narrative) | **WIN** |
| Morph | June 4 | 8 | $3.5K | 10/10 | 70% | HIGH (track-named fit) | **WIN** |
| Tatum × Walrus | June 6 | 10 | $2K | 4/10 | 30% | MED (Sui prep) | **TOKEN** |
| Encode Agentathon | June 8 | 12 | TBD | ?/10 | ? | MED | **INVESTIGATE** |
| SoSoValue | ~June 10 | 14 | $10K | 2/10 | 10% | Low | **SKIP** |
| Arbitrum | June 14 | 18 | $115K | 9/10 | 30% | **HIGH** | **WIN** |
| Mantle | June 15 | 19 | $120K | 8/10 | 25% | **HIGH** (institutional eyeballs) | **WIN** |
| Celo | June 15 | 19 | $5K | 9/10 | 60% | HIGH | **WIN** |
| Sui Overflow | June 20 | 24 | $500K+ | 7/10 | 20% | **HIGH** (largest prize) | **WIN** |
| Stellar APAC | July 15 | 49 | TBD | 10/10 | 60% | HIGH | **WIN** |

**Realistic capture estimate** (probability-weighted): $15K-25K cash + 1-2 accelerator intros + 3-4 chain foundation introductions. Strategic value (foundation BD pipeline) bigger than cash.

---

## Part 3 — Missing pieces consolidated

### Technical missing pieces

| # | What | Unlocks | Effort |
|---|------|---------|--------|
| T1 | **Sui adapter** (`SuiAdapter`, `ChainKey: 'sui-mainnet' \| 'sui-testnet'`) | Tatum-Walrus, Sui Overflow | 2-3 days |
| T2 | **Walrus storage adapter** for `PaymentEvent` audit logs | Tatum-Walrus, Sui Overflow differentiator | 1 day |
| T3 | **Fhenix CoFHE adapter** — encrypted amounts/recipients in `PaymentRequest` | Fhenix Wave 1 | 2 days |
| T4 | **Mantle chain config** + on-chain decision recording | Mantle | 4 hours |
| T5 | **Celo chain config** (cUSD as default, mainnet + testnet) | Celo | 2 hours |
| T6 | **Arbitrum mainnet** (currently Sepolia only) | Arbitrum Buildathon | 1 hour |
| T7 | **Sonic chain config** (if Encode needs it) | Encode | 30 min |

### Product/demo missing pieces

| # | What | Unlocks | Effort |
|---|------|---------|--------|
| P1 | **One canonical 90-second demo video** (agent pays 5 services across 5 chains) | Every hackathon | 4 hours |
| P2 | **Public live demo URL** with explorer links to each on-chain tx | All 7 winnable hackathons | 1 day |
| P3 | **Repo polish:** README, architecture diagram, CONTRIBUTING | All hackathons | 4 hours |
| P4 | **Build-in-public templates:** 3 X posts × 7 hackathons = 21 posts | Morph (required), Arbitrum (advised), all (bonus) | 1 day to draft |
| P5 | **Submission template:** 200-word writeup, 3 deliverable formats reused | All hackathons | 2 hours |
| P6 | **Per-hackathon deck/one-pager** (single Notion master, exported per submission) | Every submission | 2 hours master + 30 min variants |

### Narrative missing pieces

| # | What | Why |
|---|------|-----|
| N1 | **"The protocol bridge" framing** explicitly stated in every submission | Without it, judges see "another x402 SDK." With it, they see category-defining infrastructure. |
| N2 | **Live transaction count + chain count** as a hero stat | "Routed X tx across Y chains in last 7 days" — concrete > abstract |
| N3 | **One signature integration per hackathon** that ties to that ecosystem (Stellar = Trustless Work, Celo = 8004scan, Mantle = on-chain decision, Sui = PTB atomicity, Fhenix = encrypted amounts) | Generic submissions lose. Ecosystem-specific submissions win. |
| N4 | **A clear "won't work without n-payment" demo moment** | Show what fails without the SDK, then succeeds with it. |

---

## Part 4 — Sprint plan (week-by-week)

Today: **May 27, 2026, Wed**. Plan ends **July 15, 2026, Wed**. 49 days.

### Week 0 (today, May 27)

1. Decide and commit. Mark OKX and SoSoValue ❌. Don't think about them again.
2. Spin up Notion sprint board with one card per remaining hackathon (deadline, deliverables checklist, owner, status, demo URL slot, video URL slot).
3. **Start Morph build-in-public post #1 today.** "Day 1: locking in for Build In! Payments — building on the x402 Agentic Payments track. Goal: ship the cleanest x402 demo on Morph by June 1. #MorphBuildSprint #MorphBuildPH" Five minutes.
4. Pick the wave-1 narrative for Fhenix. Recommended: "Fhenix402+: agent pays for an API on Arbitrum-Sepolia, the amount is encrypted, only the recipient sees the value."

### Week 1 (May 28 – June 3): Fhenix Wave 1 + Morph submission

Two deadlines hit (June 1 Fhenix Wave 1, June 1 Morph submission, June 2 Morph judging).

| Day | Tasks |
|---|---|
| Thu May 28 | Build Fhenix adapter (T3). Get encrypted-amount demo on Arbitrum-Sepolia. Morph BiP post #2. OKX deadline expires (skipped). |
| Fri May 29 | Polish Morph demo (P1, P2, P3 scoped to Morph). Record canonical demo video v1. Morph BiP post #3. |
| Sat May 30 | Fhenix Wave 1 demo polish. Submit Wave 1 to AKINDO if confident. |
| Sun May 31 | Morph submission package finalized: writeup (200 words), demo URL, repo, 2-min video, 3 BiP posts. **Submit.** |
| Mon June 1 | Fhenix Wave 1 submission to AKINDO. **Submit by EOD.** Morph judging happens. Start Sui adapter (T1). |
| Tue June 2 | Morph judging concludes. Polished demo + repo + video usable for Arbitrum, Celo, Mantle, Stellar. |
| Wed June 3 | Sui adapter v0.1 landing. Walrus integration scoped (T2). |

### Week 2 (June 4 – June 10): Tatum + Encode + chain configs

| Day | Tasks |
|---|---|
| Thu June 4 | Morph awards. Continue Sui + Walrus. |
| Fri June 5 | Tatum × Walrus demo done. Submit before June 6 17:00 UTC. |
| Sat June 6 | Tatum submission deadline. **Submit.** Investigate Encode. |
| Sun June 7 | Add Mantle chain config (T4). Add Celo chain config (T5). |
| Mon June 8 | Encode submission (or skip). Start Arbitrum mainnet deploy (T6). |
| Tue-Wed June 9-10 | Buffer day. Start Mantle Agentic Wallets demo. |

### Week 3 (June 11 – June 17): Triple-submission sprint

Three submissions across June 14-15. The hard week.

| Day | Tasks |
|---|---|
| Thu June 11 | Arbitrum demo polish. Reuse 90% of Morph's package. Differentiate with Agentic AI track narrative. |
| Fri June 12 | Mantle demo: agent on Mantle that records decisions on-chain. Hit Agentic Wallets track. |
| Sat June 13 | Celo demo: ERC-8004 agent that runs many cUSD x402 transactions for 8004scan rank. |
| Sun June 14 | **Submit Arbitrum.** Final polish on Mantle and Celo. |
| Mon June 15 | **Submit Mantle. Submit Celo.** Catch breath. |
| Tue-Wed June 16-17 | Recovery. Sui Overflow polish begins. |

### Week 4 (June 18 – June 24): Sui Overflow

| Day | Tasks |
|---|---|
| Thu-Fri June 18-19 | Sui Programmable Payments demo: PTB-atomic multi-source payment, Walrus audit log, gasless transfers. |
| Sat June 20 | **Submit Sui Overflow.** |
| Sun-Wed June 21-24 | Recovery + Stellar APAC prep. |

### Weeks 5-7 (June 25 – July 15): Stellar APAC

49 days minus 24 used = 25 days for Stellar. 4-5x the time needed.

Use the slack to:
1. Polish regional remittance demo (pick PH/IN/ID and go deep).
2. Build a real merchant demo on Stellar mainnet.
3. Trustless Work escrow integration demo.
4. Submit Stellar APAC by **July 15**.

---

## Part 5 — The reusable demo asset that wins 7 hackathons

Stop building 7 different demos. Build **one** and re-skin it per hackathon.

**The canonical demo:** "An AI agent searches the Bazaar, discovers a paid API, pays via the chain that hackathon judges care about, retrieves the result, stores audit log on Walrus, registers reputation on ERC-8004."

Per-hackathon skin:
- **Morph** → settle on Morph testnet
- **Arbitrum** → settle on Arbitrum mainnet
- **Mantle** → settle on Mantle, record agent decision on-chain
- **Celo** → settle on Celo with cUSD, register on ERC-8004 → 8004scan rank
- **Sui Overflow** → settle on Sui via PTB atomic, store proof on Walrus
- **Stellar APAC** → settle on Stellar via Soroban + Trustless Work escrow
- **Fhenix Wave 1** → settle on Arbitrum-Sepolia with encrypted amount via CoFHE

Same demo. Different chain config. Different narrative voiceover. Same 90-second video structure.

**Time saved:** ~5 days across 7 submissions. Difference between making all the deadlines and missing two.

---

## Part 6 — Risks and mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Sui adapter takes longer than 3 days (Move ecosystem learning curve) | High | Start in Week 1 alongside Fhenix. Borrow from Quikt design notes. Worst case: skip PTB-atomicity differentiator. |
| Fhenix CoFHE SDK has rough edges | Medium | Wave structure means iteration. Wave 1 = "minimum viable encrypted x402"; Wave 2 polishes. |
| Mantle on-chain decision recording is bespoke and undocumented | Medium | Email Mantle DevRel today, ask for the exact contract interface. Worst case: skip on-chain recording angle, win on AI DevTools track. |
| Build-in-public discipline slips | Medium | Pre-write the 21 posts on Day 1, schedule via Buffer/Hypefury. |
| You burn out by Week 3 | High | Skip Tatum × Walrus or Encode if velocity dips. Token-effort hackathons exist to be sacrificed. |
| One critical demo URL goes down during judging | Low but catastrophic | Host on Vercel + a backup on Railway. Both deploy from the same repo. |

---

## Cross-references

- BD outreach context for the same SDK: [`01-n-payment-sdk-analysis.md`](./01-n-payment-sdk-analysis.md)
- Clean-sheet alternative (forget n-payment, what's missing in agentic dev): [`03-ecosystem-gaps-and-trustpay.md`](./03-ecosystem-gaps-and-trustpay.md)
- Tactical action checklist: [`04-action-checklist.md`](./04-action-checklist.md)
