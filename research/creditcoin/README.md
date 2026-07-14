# Creditcoin — Research Topic

Research on the **Creditcoin × Spacecoin × SpaceRouter** ecosystem (the **Tae Oh / Gluwa** stack) and how n-payment SDK becomes the **top agentic-payment project in the Creditcoin ecosystem** through a CEIP grant.

Why this topic exists separately from `n-payment/`:
- **The grant has its own audience.** Credit Labs (CEIP committee) is a different reader than Coinbase or Stellar SDF. The narrative, evidence, and asks all change.
- **Creditcoin is more than a chain in `chains.ts`.** It is an L1 + decentralized oracle + investment program + a sister project (Spacecoin) with a live LEO satellite constellation. Treating it as one of 22 chains undersells the strategic surface.
- **n-payment already integrates both projects.** v0.19 ships full `src/spacerouter/` + `creditcoin-mainnet` / `creditcoin-testnet` in `chains.ts`, and a public May 19 2026 Substack walkthrough proves the flow works. This is the moment to convert engineering proof into ecosystem capital.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-06-03 | **CreditCoin × SpaceCoin × n-payment grant pitch package** | [`2026-06-03-creditcoin-spacecoin-grant-pitch/`](./2026-06-03-creditcoin-spacecoin-grant-pitch/) | 8 artifacts: TL;DR, refreshed n-payment SDK product context, web3 agentic market intel (June 2026), Creditcoin deep-dive (USC + CEIP), Spacecoin/SpaceRouter deep-dive, Gstack-lens integration thesis, **CEIP grant pitch + 90-day plan**, full source map |

## Working hypotheses (current — 2026-06-03)

- **One founder, two ecosystems.** Tae Lim Oh founded Gluwa (2016), Creditcoin (2017), Spacecoin (2022). All three companies share leadership and BD surface. A win for an agent-payment SDK on SpaceRouter naturally surfaces to the Creditcoin foundation through the same person.
- **Creditcoin is a battle-tested L1 looking for the next narrative.** 5M+ on-chain loan transactions and $100M+ recorded loans came from the credit-history use case. USC + the CEIP push are the pivot to **general-purpose cross-chain dApps**. The 4 build tracks (DeFi, RWA, **DePIN**, Gaming) explicitly include the surface where SpaceRouter and any agent-bandwidth product live. Agentic payments is **not** an explicit track but **maps cleanly to all four** (DeFi-agent, RWA-agent, DePIN-agent, Gaming-agent).
- **SpaceRouter is the wedge.** It's the only product in the Tae Oh stack with a live agent-facing API. n-payment is already a first-party integrator. CEIP wants live products with clear roadmaps that benefit emerging markets — SpaceRouter ticks every box.
- **The CEIP ticket is small but right-sized.** $25K-$250K in equity is not a venture round; it is a **proof grant** + ecosystem onramp + 60K Discord audience + Credit Labs advisory. The right frame is: take the smallest credible ticket ($75K-$100K), ship the agreed milestones, and re-up at $250K (or convert the relationship into deeper rev-share distribution).
- **The defensible position is "the agentic-payment SDK natively built on Creditcoin + Spacecoin."** No competitor has both (a) a residential-proxy-on-$SPACE adapter wired through a hardened SDK and (b) a public May-2026 walkthrough with the exact contract addresses. That moat closes if we don't move now — Coinbase's Bazaar MCP, Halliday AWP, ClawRouter, Catena Labs are all racing the broader agent-payment lane.
- **Universal Smart Contracts unlock a new product axis.** USC v2 testnet (Jan 28 2026) lets a Creditcoin contract synchronously verify state from any source chain in ~15s via STARK proofs. For agentic payments, that means a **single USC** can: read 8004 reputation on Base, verify x402 settlement on Solana, validate AP2 mandate on Polygon — all from one place. No competitor in the agent-payment lane has anything comparable.

## Open research questions

1. What is the actual CEIP application form expectation (deck format, demo length, code-review depth)?
2. Is there an active 2026 BUIDL CTC hackathon cycle we can submit through to fast-track DD?
3. Who is the Credit Labs investment lead (vs Tae's office) — application reads vs final committee?
4. Are there any LATAM / SE Asia ecosystem partners CEIP wants amplified (the "emerging markets" criterion)?
5. What does the SpaceRouter Provider economics look like at 100 / 1K / 10K agents? (Shapes the demand-creation pitch.)
6. Is there an existing AI-skills directory mention of SpaceRouter that we can co-publish with as part of the grant?

## Cross-references

- **n-payment topic** — full SDK architecture context lives at [`../n-payment/`](../n-payment/). v0.19 shipped Creditcoin + SpaceRouter integration in May 2026.
- **kinetic topic** — Kinetic is the agentic-DeFi product; this session covers the agentic-bandwidth product. Both ride n-payment SDK underneath.
- **External codebases** — `/Users/phamdat/payment/n-payment/src/spacerouter/`, `/Users/phamdat/payment/n-payment/src/chains.ts`
- **Knowledge bases** — `n-payment-source`, `agentic-market-research`, `agent-skills-research`
- **External sites** — creditcoin.org, spacecoin.org, spacerouter.org, docs.spacecoin.org, docs.creditcoin.org, taelimoh.com, github.com/space-labs/space-router-sdk
- **Source ingests** — `_ingest/2026-06-03-creditcoin-the-layer-1-built-for-cross-chain-builders/`, `_ingest/2026-06-03-spacecoin-decentralized-satellite-internet-network-powered-b/`, `_ingest/2026-06-03-spacerouter-decentralized-routing-for-ai-agents-and-private-/`, `_ingest/2026-06-03-welcome-spacecoin/`

## How to add a session here

1. New folder: `research/creditcoin/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. Update **Working hypotheses** if anything changed; promote answers from **Open research questions**.
