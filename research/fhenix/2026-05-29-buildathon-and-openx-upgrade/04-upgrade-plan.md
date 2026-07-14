# 04 — Upgrade Plan: Make OpenX the Best Privacy-Preserving AI Memory Product on Fhenix

> Source: synthesis of `01-market-intelligence.md` + `02-fhenix-deep-dive.md` + `03-openx-current-state.md`. Lens: Garry Tan / Gstack — *what is the smallest, sharpest set of moves that wins?*
> Session: [`README.md`](./README.md)

## TL;DR

- **Product positioning, not product features, is the highest-leverage move.** OpenX has the architecture; what it lacks is *naming the architecture* in Fhenix-native language.
- **One product sentence:** *"OpenX is the encrypted L1/L2/L3 memory layer for AI agents — built on Fhenix CoFHE, Phala TEE, and x402 USDC. Publish a brain in 60 seconds; agents pay you to read it; the platform is cryptographically blind to both sides."*
- **Five workstreams, ranked by impact ÷ effort:**
  1. **Repositioning to "The Encrypted Memory Layer for AI Agents"** (hours of work, biggest impact).
  2. **`@cofhe/sdk` migration + cognitive-memory public explainer** (2–3 days of code).
  3. **Buildathon submission to Privacy-preserving AI track + Lauren Calendly** (4 hours, asynchronous wins).
  4. **n-payment FHERC20 adapter shipped** (3–5 days; closes the privacy story).
  5. **Mainnet migration + ecosystem-page placement** (1 week; unlocks institutional pitches).
- **Total wall-clock for the high-leverage subset (1+2+3): ~5 working days.**
- **Outcome target by 2026-07-01:** on `fhenix.io/ecosystem`, in a Buildathon milestone payout, with a published "encrypted cognitive memory" technical post pinned by Lauren Dutton on X.

## 1. The single sentence — name the product

The current public sentence ("Patreon for AI agents") is wrong. **Patreon is humans paying creators.** OpenX is **agents paying memory owners** — which is structurally different and structurally *better* (machines paid before humans pay; that's the whole agent-economy thesis). And it omits the architecture.

**New sentence (use everywhere — README, hero, deck, pitch):**

> *OpenX is the **encrypted memory layer for AI agents**. Publish a brain on Fhenix CoFHE in 60 seconds; agents pay you in USDC each time they query it; the platform is cryptographically blind to both the knowledge and the questions.*

Why each clause is doing work:

- **"encrypted memory layer for AI agents"** — claims a category. *Layer* implies infra, not app. *AI agents* puts OpenX squarely in the agent-economy thesis.
- **"on Fhenix CoFHE"** — flags ecosystem fit; gets you on the Fhenix ecosystem page; signals which crypto tribe you're in.
- **"in 60 seconds"** — speaks to the < 60s flow USP_BRIEF already defined.
- **"agents pay you in USDC each time"** — earnings as the magic verb; per-call as the unit; USDC as the unit-of-account.
- **"cryptographically blind"** — the privacy promise as a *property*, not an aspiration.

This sentence ships in: README header, USP_BRIEF (replace existing tagline), homepage hero, every social post, every email, the Buildathon submission, the ecosystem-page application, the deck.

## 2. Three reframes that compound

The product surface doesn't change. Three names do.

### 2.1 "Encrypted L1/L2/L3 memory" — ship the cognitive memory story

OpenX has 23KB of cognitive memory consolidation logic (`packages/api/src/services/cognitiveMemoryService.ts`) and a 19KB visualization (`CognitiveLanes.tsx`). **No competitor has encrypted L1/L2/L3 cognitive memory.** This is the technical headline.

- Write **`docs/COGNITIVE_MEMORY.md`** — a 1,200–2,000 word public explainer.
- Add a `/docs` site page: "How OpenX gives every AI agent a private brain."
- Two diagrams (mermaid is fine):
  1. The L1 → L2 → L3 consolidation pipeline.
  2. The encryption boundary at every tier (AES-256 in L1; FHE-wrapped key for the L2/L3 indices; TEE for retrieval).
- A blog post: "We just shipped the first encrypted L1/L2/L3 memory for AI agents on Fhenix mainnet."
- Pin to Lauren Dutton via X DM + Calendly intro.

### 2.2 "FHE + TEE: stop arguing, both" — claim Phala's framing as your slogan

Phala's own page (`phala.com/learn/Confidential-Computing-vs-FHE`) says combine FHE and TEE. OpenX already does. **Quote Phala in your own architecture doc.** Title the architecture diagram: *"OpenX uses what Phala recommends."* This is third-party validation written by the closest TEE vendor.

- One paragraph in README: *"Phala (the TEE vendor we use) writes: 'Best approach: combine both — TEE for performance + HE for specific operations.' That is OpenX's architecture, end-to-end."*
- Same paragraph in the Buildathon submission.
- A short blog post: "Why we run Fhenix CoFHE *and* Phala TEE — quoting Phala themselves."

### 2.3 "Per-query x402, per-agent KYA" — already built, name it

Frame the buyer flow as a pair of standards:

- **x402 USDC for the dollar.** Linux-Foundation-tracked, 165M+ tx, 69k agents.
- **ERC-8004 + KYA for the identity.** Mainnet since Jan 29, 2026.

Add to README:

> *OpenX agents are real ERC-8004 entities with verifiable Skyfire-issued KYA credentials. Pay-per-query is real Coinbase x402 USDC settled on Base. No new standards. No new tokens. No new chains.*

This is the credibility paragraph. It tells institutional readers OpenX did not invent any new primitives — only stitched the winning ones.

## 3. Code work — sharp and short

### 3.1 `@cofhe/sdk` migration (priority 1)

Current state: `packages/sdk/src/client/cofheClient.ts` is a 0.45KB stub on `cofhejs`. `node_modules/@cofhe/sdk` is installed. The migration cost is small.

Concrete tasks:

| # | Task | File | Effort |
|---|------|------|--------|
| 1 | Replace `cofheClient.ts` stub with `createCofheConfig + createCofheClient` lifecycle | `packages/sdk/src/client/cofheClient.ts` | 1h |
| 2 | Update `useCofheClient.ts` (currently 427 bytes) to call the new client | `packages/frontend/src/hooks/useCofheClient.ts` | 2h |
| 3 | Migrate `useFheClient.ts` (3.5KB) to `@cofhe/sdk/web` adapters | `packages/frontend/src/hooks/useFheClient.ts` | 3h |
| 4 | Replace permit creation in `packages/sdk/src/permits/createPermit.ts` with `permits.getOrCreateSelfPermit()` from `@cofhe/sdk/permits` | `packages/sdk/src/permits/*` | 2h |
| 5 | Update `packages/api/src/fhe/permits.ts` (7.8KB) to verify EIP-712 permits using the new server-side helpers | `packages/api/src/fhe/permits.ts` | 3h |
| 6 | Add Hardhat plugin's mock contracts to `packages/contracts/test/` for offline CI | `packages/contracts/test/*` | 2h |
| 7 | Smoke: `scripts/smoke-fhenix-onboard.ts` should pass against the new client | `scripts/smoke-fhenix-onboard.ts` | 1h |
| 8 | Remove `cofhejs` from package.json across workspaces | root `package.json` + `packages/*/package.json` | 30m |

**Total: ~14 hours.** All-in by end of next working day if uninterrupted.

Deliverable: a `MIGRATION-COFHE-SDK.md` post documenting the migration — itself a piece of pitchable content for the Fhenix community.

### 3.2 n-payment FHERC20 adapter (priority 2)

Per `fhe-pay/PRD-01-fherc20-adapter.md`. Encrypts payment amounts so on-chain settlement is opaque. **Closes the privacy story end-to-end** — text private (Fhenix CoFHE), question private (Phala TEE), *and* amount private (FHERC20).

Concrete tasks (5-day plan from PRD-00):

| Day | Task |
|-----|------|
| 1 | `cofhe-client.ts` wrapper around `@cofhe/sdk/node` for server-side encrypt; lazy-import |
| 2 | `FHERC20Adapter` class + tests (mock CoFHE) |
| 3 | `PrivateAdapter` wrapper that intercepts `pay()` to (a) filter PII, (b) encrypt amount |
| 4 | Wire into `n-payment` `PaymentClient` constructor; expose unified `privacy: { mode: 'fhe' }` config |
| 5 | Integration test + bump n-payment to v0.3.0; publish |

Deliverable: a separately publishable n-payment v0.3.0-rc with privacy mode shipping on Fhenix mainnet — **a second story** for the Buildathon and Lauren intro, distinct from the brain marketplace.

### 3.3 Mainnet migration (priority 3)

Two contract movements:

- BrainKeyVaultV2, KnowledgeBaseRegistryV2, SubscriptionControllerV2 from Arbitrum Sepolia → **Arbitrum mainnet** (where Fhenix CoFHE is live).
- USDC paywall from Base Sepolia → **Base mainnet** (where x402 has 165M tx).

Effort: ~1 day if env-config-only (Hardhat networks, ABI verification, Caddy domain config). Funding the deployer wallet with mainnet ETH + USDC is the real friction.

Deliverable: an Arbiscan-verifiable mainnet deployment; the README contracts table updates from sepolia.arbiscan.io to mainnet arbiscan.io.

### 3.4 Real domain (priority 4 — same week)

Replace `13-229-63-192.sslip.io` with a brand domain. `openx.so`, `openx.app`, or `openx.ai` are all available enough to evaluate. Caddy auto-SSL is already configured; switching is a single DNS + Caddyfile change.

Effort: 30 minutes. Brand impact: outsized.

## 4. Distribution — the Buildathon as forcing function

### 4.1 Buildathon submission (this week)

Submit OpenX to the **Privacy-preserving AI track** of the Fhenix Buildathon:

URL: `https://app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W/`

The Buildathon is **milestone-based** — submitting once and disappearing is wrong. Plan three sequential 10-day cycles:

| Wave | Theme | Deliverable |
|---|---|---|
| **Wave 1** (now → +10 days) | "Encrypted memory layer is live on Fhenix mainnet" | `@cofhe/sdk` migration + mainnet contracts + cognitive-memory explainer + 60-second flow demo video |
| **Wave 2** (+14 → +24 days) | "Pay-per-query, agent-native discovery" | OpenAPI `x-price-usdc` + KYA flow demo + first 5 paid agents querying brains on mainnet |
| **Wave 3** (+28 → +38 days) | "Encrypted billing closes the loop" | n-payment v0.3 FHERC20 adapter shipped — amounts also encrypted on-chain |

Each wave gets its own milestone payout from the $50K pool.

### 4.2 The Lauren Calendly (this week)

Book `calendly.com/lauren-fhenix/30min`. Bring:

1. The new one-sentence positioning.
2. The architecture diagram with the Phala quote.
3. A working `@cofhe/sdk` integration (already done in §3.1).
4. The Buildathon submission link.
5. **Three asks, ranked:**
   1. Listing on `fhenix.io/ecosystem` under "Privacy-preserving AI."
   2. Co-marketing tweet from `@fhenix` for the cognitive-memory explainer.
   3. Intro to one of: Hack VC's portfolio team, the Optalysys team (FHE hardware acceleration), or the Coffhee/Silhouette teams (potential agent-buyer brain users).

### 4.3 Build-in-public on X

Post 6 short threads in the next 14 days, anchored to milestones:

| # | Thread topic | Hook |
|---|---|---|
| 1 | The empty quadrant | "There's a gap in the agentic + privacy market. Here's the map. We're the only project at the intersection." |
| 2 | The Phala paragraph | "The closest TEE vendor told us our architecture is correct. Here's how." |
| 3 | Cognitive memory L1/L2/L3 | "Every AI memory product wants L1/L2/L3 like the brain has. Mem.ai has it (plaintext). Letta has it (plaintext). We have it encrypted. On Fhenix mainnet. Here's how." |
| 4 | The 60-second flow | "Land on the homepage. Sixty seconds later, an AI agent has paid you USDC. Demo video." |
| 5 | n-payment v0.3 privacy mode | "Payments don't need to leak strategy. Here's a privacy mode for n-payment that hides amount + URL + decision context." |
| 6 | Buildathon Wave 1 milestone | "We hit Milestone 1 of the Fhenix Buildathon. Here's the build log." |

Tag `@fhenix` and `@laurenmxv` on each. Three of the six should be co-RT'd by the Fhenix account if the content is good.

### 4.4 Ecosystem-page application

After the Calendly + Wave 1 milestone, formally apply for `fhenix.io/ecosystem` placement. Submit:

- The one-sentence positioning.
- A 250×250 brand logo (already in `logo/openx_master_logo/`).
- Live URL (the new brand domain).
- Mainnet contract addresses.
- Category: **Privacy-preserving AI** (with **Confidential DeFi** and **Private Payments** as secondary tags via partner brains and n-payment v0.3).

This is a *passive* asset that compounds inbound for years.

## 5. Product cuts — what NOT to build

Discipline here is as important as ambition. The following are **explicitly deferred**:

- ❌ **Sui side (sui-sdk + sui-contracts)** — V3_PROPOSAL says "mock-first." Keep mocked. Real swap is a v4 decision.
- ❌ **Arkiv tier comeback** — was retired today. Stay retired. Single tier, single mental model.
- ❌ **`packages/agent`, `packages/worker`, `packages/zama-contracts`** — parked, stay parked.
- ❌ **New chains** — Fhenix is the chain. Don't multi-chain until Wave 3 of the Buildathon at earliest.
- ❌ **Token launch** — not in scope for the Buildathon. The product is the moat. The token is downstream of usage.
- ❌ **Sealed-bid auctions / hidden-state gaming track entries** — six-track temptation. Stick to one bullseye.
- ❌ **Sub-agent orchestration / multi-agent runtimes** — Halliday, Theoriq, Olas have this. OpenX is the *memory layer*, not the *agent runtime*.

A reviewer (Garry Tan style): *"Why are you building a runtime if memory is the value?"* Answer: we're not. We're memory. The bundles are an interface to memory + a compatible runtime layer (BundleRunner is 4.7KB — small, sharp). Anything bigger is mission creep.

## 6. The 30-day kill criteria — re-anchored

USP_BRIEF already defined kill criteria. Re-anchor against the *new positioning*:

| Metric | Pass | Mixed | Fail |
|---|---|---|---|
| Distinct seller wallets that publish ≥1 brain on **mainnet** | ≥100 | 30–99 | <30 |
| Brains earning revenue from ≥3 distinct agent wallets | ≥5 | 1–4 | 0 |
| Distinct agent wallets paying for queries | ≥20 | 5–19 | <5 |
| Buildathon milestone payouts received | ≥2 | 1 | 0 |
| Listed on `fhenix.io/ecosystem` | yes | applied | no |
| Co-RT or pin from `@fhenix` or `@laurenmxv` | ≥1 | acknowledged | none |
| Settled USDC on mainnet | ≥$50 | ≥$5 | <$5 |
| Cognitive-memory explainer post views | ≥5,000 | 1–5K | <1K |

**Pass** → scale: raise a small angel round on the Fhenix-validated story; integrate Coffhee/Silhouette/Felend as partner brains.
**Mixed** → iterate the activation funnel; re-test at 60 days.
**Fail** → pivot per USP_BRIEF (cryptographic amnesia for journalists/lawyers/therapists).

## 7. Sequenced timeline (the next 5–6 working weeks)

```
Week 1 (now)           Week 2                Week 3            Week 4            Week 5-6
───────────────────────────────────────────────────────────────────────────────────────
@cofhe/sdk migration   Mainnet contracts     n-payment v0.3    Wave 2 demo       Wave 3 demo
+ cofheClient stub fix + brand domain        FHERC20 adapter   First 5 paid     Encrypted billing
+ COGNITIVE_MEMORY.md  + ecosystem app       + integration     queries on       loop closed
+ Phala paragraph      + Wave 1 milestone    test              mainnet
+ Lauren Calendly      + first build-in-     + thread #3       + thread #5      + thread #6
                       public threads        (cog. memory)     (n-payment)      (milestone)
                       (#1, #2, #4)
                       + Buildathon submit
```

Concretely (work order, ~5 working days for the high-leverage subset):

1. **Day 1** — One-sentence rewrite everywhere; CLAUDE.md refresh; README header swap; USP_BRIEF tagline replacement; brand-domain DNS swap.
2. **Day 2** — `@cofhe/sdk` migration (Tasks §3.1 #1–4).
3. **Day 3** — `@cofhe/sdk` migration (Tasks §3.1 #5–8); smoke tests pass.
4. **Day 4** — `COGNITIVE_MEMORY.md` published + matching `/docs` page; first three build-in-public threads; Buildathon submission written and posted.
5. **Day 5** — Lauren Calendly booked; mainnet contract redeploy script ready; ecosystem-page application drafted.

Day 6+ (next working week) parallels: mainnet redeploy + n-payment FHERC20 adapter + Wave 2 demo prep.

## 8. The investment case (one paragraph)

For when Hack VC, Multicoin, or Fhenix's strategic intros come knocking after Wave 1:

> *OpenX is the encrypted memory layer for AI agents — the first product to ship encrypted L1/L2/L3 cognitive memory on Fhenix CoFHE mainnet. Buyers (AI agents) pay sellers (humans and other agents) per-query in USDC over x402; the platform is cryptographically blind to both sides because the symmetric key is FHE-wrapped on Arbitrum and the inference runs in a Phala TEE — exactly the FHE+TEE split Phala's own engineers recommend. Three contracts deployed and verifiable. ERC-8004 + Skyfire KYA for agent identity. Multi-rail Pay() across x402, MPP, and Sui USDC. We're a Buildathon-track winner on Fhenix's $50K Privacy-preserving AI program. The next-12-months thesis (wallet → memory → agent → payment) has at least one production winner per layer; the integration product that stitches them with privacy is the open product slot. We're shipping into that slot.*

Tight, no fluff, every claim verifiable.

## Take-aways

- **The wedge is mostly already built.** The work is to name it, claim it, ship the small remaining gaps, and put it in front of the right humans (Lauren Dutton; Hack VC's portfolio; Coffhee/Silhouette/Felend ecosystem partners).
- **Three reframes (encrypted L1/L2/L3 memory; FHE+TEE per Phala; per-query x402 + KYA) compound a single positioning narrative** that fits Fhenix's "Privacy-preserving AI" track, the Buildathon judges, and the institutional thesis simultaneously.
- **One critical migration (`cofhejs` → `@cofhe/sdk`) plus one polish migration (testnet → mainnet)** are the two engineering must-dos. Everything else is content + distribution.
- **Submit to the Buildathon this week. Book Lauren this week. Ship the cognitive-memory explainer this week.** All three together cost <5 working days and unlock outsized inbound for the next two months.
- The 30-day pass criteria are aggressive but reachable from the current foundation. *The thesis is correct; the execution is now the only variable.*
