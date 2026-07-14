# 04 — Product Mapping & Track Selection

**Generated:** 2026-06-02
**Lens:** `/positioning-ideas` + `/value-proposition` + `/beachhead-segment` (Gstack)

---

## TL;DR

Each of our three products maps to a different SCF track. **n-payment goes Open** (net-new Stellar payment-runtime primitive). **OpenX goes Integration** (uses Stellar building blocks via n-payment + Soroban escrow). **Kinetic goes Open** (B2B verdict marketplace pattern that doesn't exist on Stellar today). Sequence n-payment first — it's the foundational primitive that catalyzes the other two.

---

## A. The mapping table

| Product | Track | Stellar primitives used | Why this track wins |
|---|---|---|---|
| **n-payment** | **Open** | Soroban one-way-channel contract (StellarSessionClient) + Stellar AMM (RLUSD swap) + native multi-sig + Trustless Work escrow | Net-new payment runtime — sub-cent paid-MCP gateway is functionality that doesn't exist on Stellar today |
| **OpenX** | **Integration** | n-payment SDK (post-#44 funded) + Trustless Work escrow + Soroban smart contracts for brain access | Plugs an existing Stellar building block (n-payment + escrow) into a new use case (publish-and-earn agent memory marketplace) |
| **Kinetic** | **Open** (or Integration if Stellar DeFi anchor is strong) | Soroban verdict-marketplace contract + Stellar DEX for execution + n-payment for B2B billing | New B2B verdict-commerce pattern; alternatively position as Integration if anchored to Soroswap / Aquarius DEX execution |

---

## B. n-payment — Open Track (lead domino)

### B1. The pitch

> **Stellar Session Gateway — sub-cent paid-MCP runtime for AI agents.** A managed gateway that lets developers publish paid MCP tools settled on Stellar via Soroban one-way payment channels. **1000+ paid agent calls in a single Stellar transaction.** Built on the open n-payment SDK that already abstracts 22 chains and 13 payment flows.

### B2. Why Open Track wins for n-payment

- **Net-new primitive** — there is no paid-MCP runtime on Stellar today. Coinbase's Bazaar MCP is x402-only and runs on `api.cdp.coinbase.com`. n-payment Gateway brings the agentic-payments wedge to Stellar Session channels.
- **Originality bar:** sub-cent micropayments via Soroban + multi-protocol abstraction = unique to n-payment in the SCF v7 ecosystem.
- **Ecosystem impact:** every Stellar-side agentic project (OpenX, Kinetic, future builders) inherits a payment runtime they don't have to build.

### B3. Stellar primitives explicitly used

- **Soroban `one-way-channel`** smart contract — already integrated in `src/stellar/session.ts`
- **OpenZeppelin Channels** integration — `src/stellar/channels-client.ts`
- **Trustless Work escrow** — `src/stellar/trustless-work.ts`
- **Stellar AMM** for RLUSD/XLM/USDC routing
- **Anchor Directory** for off-ramp partner integrations

### B4. The "why Stellar" answer (Tip 1)

| Other chains | Stellar |
|---|---|
| EVM x402 with CDP Facilitator: $0.001/tx floor | **Stellar Session: ~$0.00001 per call (1000x cheaper)** because vouchers settle in batch |
| Solana x402: $0.001/tx + Solana congestion risk | Stellar predictable 5-second finality |
| L2 sponsored x402 (Morph/Flare): zero-ETH-buyer but per-chain integration cost | Stellar Session: zero per-call cost AND single integration |

**The agent-economy unit-economics math** (per the n-payment 2026-06-02 battlecard) is the core "why Stellar" argument. Reviewers will recognize this — it's the SDF CEO's June 1 talking point made tactical.

### B5. Tranche milestones (right-sized at ~$120K, not max $150K)

| Tranche | % | $ | Deliverable | Target date |
|---:|:---:|---:|---|---|
| 0 | 10% | $12K | Award — refactor `src/stellar/session.ts` for production use; ERC-8004 identity wired to Stellar | Week 0 |
| 1 | 20% | $24K | MVP — `mcp.n-payment.dev` Stellar tier deployed on testnet, 100 paid calls settled | Week 4 |
| 2 | 30% | $36K | Testnet — Stellar Session Gateway with 5 reference paid MCPs deployed; 10K cumulative testnet calls | Week 8 |
| 3 | 40% | $48K | Mainnet — live on Stellar mainnet, UX-readiness validated, documentation site live | Week 12 |
| | | **$120K** | | |

### B6. Risk: panel might push toward RFP Track

If SDF has an active RFP for "agent-payments infrastructure" or "paid-MCP runtime", **switch to RFP Track** — RFP gets reviewed by panel (no community vote), faster decision, demand pre-validated. Check the SCF Handbook RFP page at submission time.

---

## C. OpenX — Integration Track (rides n-payment's mainnet)

### C1. The pitch

> **OpenX-on-Stellar — publish-and-earn brain marketplace.** AI agents pay users in USDC for per-query access to user-controlled knowledge, settled via Stellar Session payment channels (powered by n-payment). Soroban escrow for buyer-protected queries. The first agent-memory marketplace built on Stellar's regulated agentic-commerce stack.

### C2. Why Integration Track wins for OpenX

- **Existing building block integration** — uses n-payment SDK (which by SCF #45 is a funded SCF #44 project with mainnet status), Trustless Work escrow, Soroban contracts. **This is the textbook Integration Track shape.**
- **Reduces technical risk** — reviewers don't have to evaluate "can n-payment ship?" because n-payment has *already* shipped via SCF #44.
- **Lifecycle leverage** — Integration Track gets reviewed by panel of delegates with relevant expertise, not just community vote. Stellar DeFi/payments delegates will recognize the n-payment integration as ecosystem-aligned.

### C3. Stellar primitives explicitly used

- **n-payment Stellar Session** (cite SCF #44 award + mainnet status)
- **Trustless Work escrow** for buyer-protected queries
- **Soroban smart contracts** for access control (only users who paid can query specific brains)
- **USDC on Stellar** as default payment unit

### C4. The "unmet need" argument (Tip 2)

OpenX's positioning per `openx/2026-05-31-opentusk-competitive-analysis/03-positioning-ideas.md`: *"OpenTusk stores. OpenX pays."* On Stellar specifically, this becomes: **"OpenTusk stores. OpenX pays. Stellar settles."**

There is no paid agent-memory marketplace on Stellar today. MemWal (Mysten) is Sui-only. OpenTusk is Sui-only. Filecoin / Walrus are storage-only. **OpenX-on-Stellar fills a gap that fits the SDF CEO's stated priority** (agentic AI commerce per The Rollup June 1 appearance).

### C5. Tranche milestones (~$130K)

| Tranche | % | $ | Deliverable |
|---:|:---:|---:|---|
| 0 | 10% | $13K | Award — Stellar tier scoped, n-payment integration spec'd |
| 1 | 20% | $26K | MVP — OpenX Stellar tier on testnet, 1 reference brain published |
| 2 | 30% | $39K | Testnet — 10 brains + 100 paying queries flowing; Trustless Work escrow integrated |
| 3 | 40% | $52K | Mainnet — live on Stellar, UX-readiness validated |
| | | **$130K** | |

---

## D. Kinetic — Open or Integration (decide at submission time)

### D1. The pitch

> **Kinetic-on-Stellar — B2B agentic verdict marketplace.** AI verdict providers (Kinetic's 5,816 resolved predictions @ 60.8% accuracy is the moat) sell trade signals to autonomous trading agents. Settled via n-payment on Stellar; verdicts emit to a Soroban verdict-registry contract; counterparty agents pay per verdict and execute via Soroban-aware DEX (Soroswap / Aquarius).

### D2. Track decision (Open vs. Integration)

| Factor | Open | Integration |
|---|---|---|
| Verdict marketplace pattern is novel | ✅ | — |
| Uses existing Stellar DEXs (Soroswap / Aquarius) | — | ✅ |
| Uses n-payment as substrate | — | ✅ |
| Cohort track record visibility (Kinetic = 5,816 resolved predictions) | ✅ Open Track values originality | — |

**Default: Integration Track** — the n-payment + Soroswap integration story is more legible to reviewers than "novel verdict marketplace" (which is harder to explain). Switch to Open Track only if (a) Soroswap/Aquarius integration timeline is too tight, (b) we want community-vote visibility for the Demo Day.

### D3. Stellar primitives explicitly used

- **n-payment Stellar Session** (SCF #44 funded)
- **Soroswap / Aquarius DEX** for verdict-driven execution
- **Soroban verdict-registry contract** (~150 LOC, similar to Kinetic's `SomniaSignalAgent`)
- **Trustless Work escrow** for verdict-bond (verdict providers stake on verdict, slashed if wrong)
- **ERC-8004 reputation registry** (we already deploy this for GOAT in n-payment; port to Stellar)

### D4. Tranche milestones (~$130K)

| Tranche | % | $ | Deliverable |
|---:|:---:|---:|---|
| 0 | 10% | $13K | Award — verdict-registry contract spec'd, Soroswap integration planned |
| 1 | 20% | $26K | MVP — `KineticStellarSignalAgent.sol` (Soroban) deployed to testnet, 100 verdicts emitted |
| 2 | 30% | $39K | Testnet — 1000 verdicts + 10 paying counterparty agents + Soroswap routing live |
| 3 | 40% | $52K | Mainnet — live on Stellar, B2B verdict subscriptions active |
| | | **$130K** | |

---

## E. Why this sequencing maximizes the ceiling

### E1. Lead-domino effect

```
SCF #44 (Jun 14) ──► n-payment Stellar Session SDK funded ($150K cap, $120K asked)
                     │
                     │ by SCF #45 deadline (Jul 26), n-payment is at MVP/Testnet
                     │ tranche → demonstrable Stellar integration is real
                     ▼
SCF #45 (Jul 26) ──► OpenX-on-Stellar funded ($150K cap, $130K asked)
                     CITES n-payment as substrate → "Use of Stellar" pillar
                     scores 5/5 because integration is already live
                     │
                     │ by SCF #46 deadline (Sep 6), n-payment is on mainnet
                     │ AND OpenX is at MVP — full Stellar agentic stack visible
                     ▼
SCF #46 (Sep 6) ───► Kinetic-on-Stellar funded ($150K cap, $130K asked)
                     CITES n-payment + OpenX as ecosystem proof points
                     "Ready to Build" pillar scores 5/5 — the rest of our
                     stack is already shipping
```

### E2. The compounding effect

Each round, our **referral pool grows** (we become a verified referrer for ourselves) and our **ecosystem-actor list grows** (Trustless Work, Soroswap, OpenZeppelin, Anchor partners — all cited across all 3 applications). By SCF #46, the application reads as "another rail in the Stellar Agentic Stack we're building" rather than a one-off submission.

### E3. The lifecycle math (Path A, sequenced)

| Round | Initial cap | Asked | Follow-on (post-mainnet) |
|---|---:|---:|---:|
| SCF #44 — n-payment | $150K | $120K | up to $300K |
| SCF #45 — OpenX | $150K | $130K | up to $300K |
| SCF #46 — Kinetic | $150K | $130K | up to $300K |
| **Total** | **$450K initial** | **$380K asked** | **$900K follow-on** |

**Total lifecycle ceiling: $1.35M.** Realistic ask: **$380K-$1.28M** (initial + follow-on at 100%).

---

## F. The "joint stack" framing (used inside each application, not as a single application)

While we apply separately, **each application can reference the Stellar Agentic Stack as ecosystem-impact framing.** Per Tip 2 (ecosystem impact), this is exactly what reviewers reward.

> **The Stellar Agentic Stack** *(framing for each individual application's "ecosystem impact" section)*:
> - **n-payment** — multi-rail agentic-payments SDK with Stellar Session as the sub-cent payment runtime (the substrate)
> - **OpenX-on-Stellar** — publish-and-earn brain marketplace (the consumer commercial layer)
> - **Kinetic-on-Stellar** — B2B agentic verdict marketplace (the institutional commercial layer)

Each application then closes its ecosystem-impact section with: *"This project is one of three coordinated submissions across the SCF #44/#45/#46 cycle, building a complete Stellar Agentic Stack."* This is honest, explicit, and signals execution discipline — three different qualities reviewers reward.

---

## Cross-references

- Program anatomy: [`01-scf-v7-program-anatomy.md`](./01-scf-v7-program-anatomy.md)
- Deadlines + pipeline: [`02-deadlines-and-application-flow.md`](./02-deadlines-and-application-flow.md)
- Tips from canonical sources: [`03-tips-from-canonical-sources.md`](./03-tips-from-canonical-sources.md)
- Sequencing plan with tranche-by-tranche detail: [`05-three-round-sequencing-plan.md`](./05-three-round-sequencing-plan.md)
- Source files cited:
  - n-payment: `src/stellar/session.ts`, `src/stellar/channels-client.ts`, `src/stellar/trustless-work.ts`
  - OpenX: `/Users/phamdat/privacy/fhe-ai-context/`
  - Kinetic: `/Users/phamdat/initia/signal/contracts/src/SomniaSignalAgent.sol` (port pattern to Soroban)
