# 06 — Pre-mortem and roadmap

**Date:** 2026-06-12  ·  **Method:** pre-mortem skill (5 Tigers + 5 Paper Tigers + 5 Elephants)  ·  **Frame:** assumes we shipped v0.27 OWS overhaul Sep 28, 2026, ran 90 days, sat down Dec 27 2026 to ask what happened

## 5 Tigers (real risks, must mitigate)

### T1 — MoonPay ships their own multichain agentic-payment SDK before Day-30

**Probability:** 35 % by Oct 28, 2026
**Impact:** Our "first multichain agentic SDK with OWS-native binding" claim collapses; F3 (asymmetric) drops to 2/3.

**Why it's a Tiger:** MoonPay has the team (acquired Dawn Labs in May 2026), the customers (existing 30M+ users), the brand, and the capital. They have already shipped Pay.sh-adjacent + Dawn CLI + MoonAgents Desktop. A multichain agentic-payment SDK on top of OWS is the natural next move.

**Mitigation:**
- **Position as complementary, not competitive.** MoonPay's wedge is consumer (MoonAgents Desktop + ChatGPT App Store). Ours is developer SDK + multichain + cross-product (composes with OpenLoop / arb-loop / mcp-generator).
- **DM MoonPay first.** Day 1 outreach to @neerajprasad + @kevarifin offering n-payment v0.27 as a *reference SDK binding* — not a competitor. If they ship a competing SDK, we want to be co-marketed.
- **Ship before they do.** Sep 22-28 sprint is firm; v0.27 hits npm Sep 28, 2026.
- **Lean into the n-payment-specific moats** that MoonPay can't easily replicate: Stellar + Initia + Flare + Celo + Morph + Creditcoin chain rails, x402 paid-MCP server (yesterday's mcp-generator), the 36-version npm history, the XRPL Vietnamese-language audience, the OpenLoop / arb-loop product surfaces.

**Decision:** Accept; lean on positioning + ship-before-them.

### T2 — `@open-wallet-standard/core` API breaks between v1.3.2 and our ship date

**Probability:** 25 % by Sep 28
**Impact:** Wasted dev time + delayed ship.

**Why it's a Tiger:** OWS is on a fast cadence (64 releases in ~3 months = ~5 releases/week). API churn is plausible.

**Mitigation:**
- **Pin to a specific OWS version** in our peerDependencies (e.g., `^1.3.2 || ^1.4.x`) and document the supported range.
- **Compat layer.** Our `cli-driver.ts` already wraps OWS calls; we pin to a TypeScript interface and support multiple OWS versions through the wrapper.
- **Subscribe to the OWS GitHub releases feed.** Daily check for breaking-change notes.
- **Day-7 of sprint:** spike-test against latest OWS release; lock the supported version.

**Decision:** Mitigated by version pinning; budget 2-4h slack for compat layer.

### T3 — A non-EVM chain's signing path turns out to be incompletely supported in OWS Node.js SDK

**Probability:** 30 %
**Impact:** Some demo flows can't ship; we have to fall back to per-chain native libs.

**Why it's a Tiger:** OWS Rust core supports 11 chain families, but the Node.js bindings may lag. The `signAndSend` function for non-EVM chains may not be fully wired in `@open-wallet-standard/core` v1.3.2 even if the spec covers it.

**Mitigation:**
- **Day-1 of sprint:** smoke-test signAndSend for each of the 11 chain families. Lock the matrix of "OWS supports / partial / falls back to native lib."
- **Fallback adapter pattern.** If OWS doesn't fully sign for chain X, our code uses the per-chain native lib (xrpl-py, @solana/web3.js, etc.) but **derives the key from OWS** via `getPrivateKeyForFamily(walletName, family)`. Key derivation is the OWS spec's universal-mnemonic feature; signing falls back when needed.
- **Document partial coverage transparently.** Release notes name which chains are "OWS-native sign" vs "OWS-derive + fallback sign."

**Decision:** Plan for partial; smoke-test Day-1 to know the matrix.

### T4 — SEP-2752 lands in MCP spec mid-sprint and forces us to re-architect

**Probability:** 15 % by Sep 28
**Impact:** v0.27 ships against pre-SEP-2752 spec; quickly looks dated.

**Why it's a Tiger:** Anthropic could fast-track SEP-2752 if Neeraj Prasad's June 3 proposal gains traction. MCP spec moves quickly (we've seen `2025-11-25` versioning).

**Mitigation:**
- **Don't wait.** Ship v0.27 against current spec. Layer SEP-2752 in v0.28 (Q1 2027) if/when it's ratified.
- **Architect for forward-compat:** every signing path returns a structured signature object that can carry SEP-2752 attestations later without breaking the API.
- **Reciprocal contribution:** offer to be a SEP-2752 reference implementation. If Anthropic ratifies, n-payment is one of the first SDKs to comply.

**Decision:** Ignore mid-sprint; layer in v0.28 if needed.

### T5 — Tron / TON / NEAR / Spark / Filecoin chain integration debt blows the sprint budget

**Probability:** 25 %
**Impact:** Sprint slips by 7-14 days.

**Why it's a Tiger:** We've never integrated Tron, TON, NEAR, Spark, or Filecoin into n-payment's chain-adapter layer. The OWS wallet primitive gives us the wallet, but `chains.ts` + `payrouter` + per-chain transactor logic still needs work for each.

**Mitigation:**
- **De-scope the new chains in v0.27.** Ship Tron / TON / Spark / Filecoin as **wallet-only** (you can derive addresses + sign messages, but `fetchWithPayment` not yet wired through `payrouter`).
- **Move full chain-rail integration to v0.28** as 5 sub-PRDs.
- **Demos that need full settlement use the 6 already-integrated families** (EVM, XRPL, Solana, Cosmos via Initia, Sui via OpenLoop bridge, NEAR via existing 2026-06-05 research).

**Decision:** De-scope in v0.27; explicit roadmap split.

## 5 Paper Tigers (look scary, are fine)

### PT1 — "11 chains is too much for one sprint"

**Why it looks scary:** 11 chain families in 7 days is aggressive.

**Why it's fine:** OWS does the heavy lifting (key management + signing). We do the **resolver + thin chain-adapter wrappers** for chains already integrated. New chains (Tron / TON / etc.) are de-scoped per T5. Net new code per T1-supported chain: ~50 LOC of wiring. The resolver itself is ~30 LOC. Most of the sprint is testing + demos + docs.

### PT2 — "Users will be confused by 'OWS' as a separate concept"

**Why it looks scary:** OWS is jargon; users want to ship.

**Why it's fine:** The user-facing API is `ows: { wallet: 'agent-treasury' }` — three keystrokes. Conceptually it's identical to "create a profile name." Documentation can defer the OWS deep dive to a "Why OWS?" section that interested users can read. **Most users don't need to know what OWS is** — they just install `@open-wallet-standard/core` and pass a wallet name.

### PT3 — "PrivateKey users will revolt at the new path"

**Why it looks scary:** v0.25 has shipping production users on `privateKey` env var.

**Why it's fine:** We do not deprecate privateKey in v0.27. Migration is purely additive. Release notes explicitly say "PrivateKey mode unchanged. New OWS-native path is opt-in by omitting privateKey." Zero breaking changes. v1.0 (Q1 2027) revisits deprecation only if data shows ≥80% of users have migrated.

### PT4 — "Other agentic SDKs already do most of this"

**Why it looks scary:** AgentCash, BlockRun, Coinbase MCP, Pay.sh, Zerion CLI all ship.

**Why it's fine:** None of them ship the **multichain × OWS-native × full-lifecycle** combination. The closest competitors (MoonAgents CLI, Dawn CLI) are MoonPay-internal tools, not third-party SDKs. We own the SDK layer that any non-MoonPay developer will reach for.

### PT5 — "The lifecycle ops are over-engineered for v0.27"

**Why it looks scary:** Backup / restore / rotate / discover / policy / API key feels like enterprise feature creep.

**Why it's fine:** Each is **<100 LOC** because the OWS Rust core does the work. We're typing TS surface around existing CLI commands. The total lifecycle.ts file is ~400 LOC including tests. The leverage ratio (engineering hours to capability unlock) is 10:1 — OWS gives us enterprise primitives for free. **Skipping these means leaving the F8 (tail optionality) frame at 2/3 instead of 3/3 — and the enterprise pilot pipeline ($90K weighted) lives in those features.**

## 5 Elephants (unspoken worries)

### E1 — Are we becoming an OWS-bound monoculture? What if OWS dies?

**Why it's an Elephant:** Standards die. We're betting hard on OWS being the layer-0 standard. If MoonPay loses interest, OWS could go dormant.

**Why it's manageable:**
- **PrivateKey path stays.** OWS is opt-in. Users can fall back instantly if OWS goes dormant.
- **The launch coalition is 17 entities.** PayPal + Ethereum Foundation + 15 others. Even if MoonPay deprioritizes, the coalition keeps it alive.
- **MIT licensed Rust core.** Can be forked by any of those 17 entities or by us.
- **Even partial OWS adoption** (just the multichain CAIP-2 patterns) is a useful design contribution to n-payment — independent of OWS the project's fate.

**Action:** Document fallback explicitly in release notes. State that OWS is the recommended path but n-payment supports both.

### E2 — Is "first multichain agentic SDK with OWS-native binding" actually defensible after MoonPay ships?

**Why it's an Elephant:** MoonPay has an unfair advantage if/when they ship.

**Why it should be fine:**
- **Different positioning.** MoonPay is consumer-CLI / desktop-app. We are TS SDK / npm. Different buyers.
- **Composability moat.** Our v0.27 composes with OpenLoop + arb-loop + mcp-generator + payment-skill + xrpl-builder + Vietnamese-language audience. MoonPay would have to clone all of that to compete.
- **Cross-chain rail breadth.** We support Stellar (not in OWS), Initia (Cosmos-SDK with iUSD specifics), Flare (FAssets), Celo (CIP-64 fee abstraction), Creditcoin, Morph. MoonPay is unlikely to integrate every one.

**Action:** Lead the v0.27 positioning with the **portfolio claim**, not just the OWS-binding claim. "n-payment v0.27 binds 11 OWS chain families AND has hand-rolled rails for Stellar / Flare / Celo / Initia / Creditcoin / Morph that OWS doesn't yet cover."

### E3 — Are we accidentally making n-payment too "agent-flavored" and losing the pure payment-SDK identity?

**Why it's an Elephant:** Every recent session is agent-themed (mcp-generator, OWS for agents, MPT for x402 paid tools, AI-native upgrade plan). The pure "send USDC to address" use case may be getting deprioritized.

**Why it's fine:** n-payment was always positioned as the **agentic-payment** SDK (the "n-" comes from "not user, agent"). Doubling down on agent flavoring is on-thesis. The pure-payment use case is still there as a subset (every paid-tool flow is just `fetchWithPayment(url)`). We are not losing identity; we are sharpening it.

**Action:** Reinforce in v0.27 release notes: "n-payment is the agentic-payment SDK. v0.27 makes it OWS-native." The thesis is the moat, not a deviation.

### E4 — Will Pham burn out maintaining 27 chains × 11 OWS families × 4 active products simultaneously?

**Why it's an Elephant:** Every new chain compounds the maintenance surface.

**Why it's manageable:**
- **OWS reduces our chain-maintenance burden, not increases it.** We delegate signing + key management to OWS Rust core. Per-chain code shrinks.
- **AI-native upgrade plan** (2026-06-09) installs 5 named agents to handle BD work. v0.27 docs + DMs + Substack draft can be 50-70% agent-driven.
- **Each chain rail is largely self-contained** in `src/<chain>/`. Maintenance debt is N + 0.1*M, not N*M.

**Action:** Use the brain-skill + curate cron to auto-monitor chain RPC health + version drift across all 27 chains. Surface alerts to Pham only when human attention required.

### E5 — Are we sure CAIP-2 is the right abstraction, or will another standard supersede it?

**Why it's an Elephant:** CAIP-2 is the current best, but Wallet RPC standards / EIP-3085 / WalletConnect identifiers / Base's chain-IDs all compete for headspace.

**Why it's fine:** CAIP-2 is what OWS uses, what every major standard (WalletConnect, EIP-6963, Wallet RPC) uses, and what we already populate in `chains.ts`. **It's the consensus identifier.** If a successor emerges, we add a translation layer in `caip2-resolver.ts` — ~20 LOC.

**Action:** Document the dependency on CAIP-2 explicitly in v0.27 architecture; add a "future-proofing" note in the README.

## Net pre-mortem verdict

5 Tigers — all mitigated within sprint scope (T5 requires explicit de-scoping of new chains; budget 2-4h slack for T2; smoke-test Day-1 for T3).
5 Paper Tigers — none disqualifying.
5 Elephants — all addressable; E2 + E3 require explicit positioning work in messaging.

**GO.** Sprint **Sep 22-28, 2026** confirmed (after mcp-generator Sep 8-15 + a 1-week buffer). v0.27.0 ships **Sep 28, 2026**. Wave 9 + OWS / MoonPay grant submission Oct 1. Substack #13 publishes Mon Oct 5.

## Roadmap — 30 / 60 / 90 days

### Day 30 (Oct 28, 2026) — early adopters

| Milestone | Target | How |
|---|---|---|
| n-payment npm v0.27 ships | Sep 28 | sprint completion |
| weekly downloads | 1 200 (from 765) | Substack #13 + DMs + organic |
| OWS-native config flag adoption | 25 % of npm callers | net-new feature; early adopters |
| 11-chain demos cited externally | 1 | Substack #13 + Hacker News post |
| Wave 9 grant submission | 1 submitted | OWS-anchored ask |
| OWS / MoonPay grant submission | 1 submitted | reference SDK binding ask |
| @OpenWallet retweet or co-post | 0 (target Day-60) | – |

### Day 60 (Nov 27, 2026) — ecosystem reach

| Milestone | Target | How |
|---|---|---|
| weekly downloads | 2 500 | community + cross-product spillover |
| OWS-native adoption | 50 % | release docs polish + tutorial views |
| Cross-chain `fetchWithPayment` calls via OWS | 25 000 | mcp-generator deployments + paid-MCP cluster |
| @OpenWallet retweet | 1+ | DM follow-ups |
| Reciprocal OWS docs link to n-payment | 1 | partner outreach |
| First enterprise pilot DM | 1 inbound | Substack viral hit |
| v0.28 PRD scope locked | Stellar OWS contribution + SEP-2752 binding | retros + spec analysis |

### Day 90 (Dec 27, 2026) — consolidation

| Milestone | Target | How |
|---|---|---|
| weekly downloads | 5 000 | year-end "best agentic SDKs 2026" lists |
| OWS-native adoption | 75 % | path to v1.0 deprecation of privateKey |
| Production MCPs paying via n-payment OWS | 80 (compounding from mcp-generator pipeline) | – |
| Wave 9 outcome | $25-50K decision | 50 % probability |
| OWS / MoonPay grant outcome | $25K decision | 40 % probability |
| Enterprise pilot signed | 1 ($50K MRR @ 15 % weighted) | – |
| v0.28 ship | Stellar contribution + SEP-2752 + 5 chain rails (Tron / TON / NEAR / Spark / Filecoin) | – |

## Combined Q3 2026 unified pipeline (with 4 prior sessions today)

| Pipeline | Cash floor | With pilots |
|---|---|---|
| 2026-06-11 XRPL XLS-x402 | $93K | $183K |
| 2026-06-12 MPT | $35K | $155K |
| 2026-06-12 mcp-generator | $32K | $122K |
| 2026-06-12 OWS v0.27 (this session) | $18K | $108K |
| **Combined Q3 2026 unified** | **~$178K** | **~$568K** |

That's **5 sessions in 26 hours**, **$568K with pilots**, all composing on the same OWS / x402 / XRPL / Flare / MCP axis. Single largest aggregate Q3 pipeline in workspace history.

## Day-1 action list (next 5 days, before sprint kickoff)

| Action | Owner | Due |
|---|---|---|
| Draft `v0.27 OWS overhaul` PRD skeleton in `payment/n-payment/docs/v0.27/` | Pham | Jun 15 |
| CAIP-2 resolver spec + chain-family table in PRD | Pham | Jun 17 |
| 1 smoke test for new `OwsWallet` v2 against XRPL testnet (non-EVM proof) | Pham | Jun 18 |
| Day-1 OWS Node.js SDK signAndSend matrix smoke-test (T3 mitigation) | Pham | Jun 19 |
| 3 DMs: @OpenWallet + @neerajprasad + @kevarifin | Pham + lead-DM-replier agent | Jun 14 |
| Update topic + workspace READMEs | Pham | Jun 12 (today) |
| Slot Substack #13 + Vietnamese tutorial Week-7 in 2026-06-11 XRPL Anchor C calendar | Pham | Jun 18 |

## Path to v0.28 (Q1 2027)

After v0.27 ships Sep 28 + 90 days of feedback, v0.28 priorities:

1. **Stellar OWS contribution** — file Stellar as 12th chain family in OWS spec; we have 10 production Stellar files + the BIP-44 derivation (`m/44'/148'/0'`) — ~12h upstream PR
2. **SEP-2752 binding** — n-payment as reference impl for MCP cryptographic auth, if SEP-2752 lands
3. **5 new chain rails** — Tron + TON + NEAR + Spark + Filecoin full integration (each gets its own `src/<chain>/` directory)
4. **Hardware wallet plug** — Ledger / Trezor as OWS signing-source plugins (if OWS upstream lands HSM bindings)
5. **Policy authoring UX** — visual policy builder in `n-payment.dev/policy-builder` (web tool)

v0.28 ships Mar 31, 2027. Sprint window: 7-10 days, ~60h.
