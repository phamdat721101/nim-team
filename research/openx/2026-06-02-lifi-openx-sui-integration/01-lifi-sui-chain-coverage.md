# 01 — LiFi-Sui Chain Coverage Anatomy

**Generated:** 2026-06-02
**Lens:** `/competitive-teardown` + `/opportunity-solution-tree` (Gstack)
**Sources:** Live API verification (this session) + LiFi documentation (`docs.li.fi`)

---

## TL;DR

LiFi's documentation claims Sui support across same-chain swaps + cross-chain bridging. LiFi's production APIs (both Classic at `li.quest` and Intents at `order.li.fi`) don't expose Sui yet. This is a **roadmap-ahead-of-reality** state, common when partner integrations land in private beta before public API rollout. The OpenX integration plan accommodates this with three explicit tracks (A/B/C) keyed to verifiable triggers.

---

## A. The doc-vs-API discrepancy (verbatim evidence)

### A1. Documentation — claims Sui support

`docs.li.fi/introduction/chains` (fetched 2026-06-02):

> *"LI.FI offers bridging and swaps between most EVM chains, native Bitcoin, Solana, **SUI** and Tron."*

`docs.li.fi/introduction/lifi-architecture/sui-overview` (fetched 2026-06-02):

> *"LI.FI offers seamless **same-chain swaps on SUI** and **bridging between SUI and major EVM chains and Solana**."*

Sui is positioned as a **first-class non-EVM chain** at the same tier as Solana, Tron, and Bitcoin in the navigation.

### A2. Production APIs — Sui NOT exposed

Verified by direct HTTP calls today:

```bash
$ curl -s "https://li.quest/v1/chains" | python3 -c \
    "import sys,json; d=json.load(sys.stdin); \
     types=set(c.get('chainType','?') for c in d['chains']); \
     print(len(d['chains']), 'chains; types:', sorted(types))"
70 chains; types: ['EVM']
```

```bash
$ curl -s "https://order.li.fi/chains/supported" | jq '. | length, [.[].chainType] | unique'
15
["EVM", "SVM", "TVM"]
```

**The production endpoints don't return any Sui entry, in either chain-listing API.**

### A3. The most likely explanation

Three plausible explanations, ranked by likelihood:

| # | Explanation | Likelihood |
|---:|---|---|
| 1 | **Partner-tier early access:** Sui is live for paid integrators via Partner Portal credentials but not in the public API | ~50% |
| 2 | **Roadmap preview:** Docs were written ahead of shipping; API rollout pending Q3 2026 | ~30% |
| 3 | **Specific endpoint we missed:** Sui exposed via a different URL we haven't yet probed (e.g., dedicated MoveVM endpoint) | ~20% |

All three resolve via the same action: **direct LiFi BD outreach** (Track C). If they confirm partner-tier access (#1), the integration is unblocked immediately. If roadmap-only (#2), we get a target date. If we missed an endpoint (#3), they'll tell us which one.

---

## B. The verification triggers — when each track activates

### B1. Track A — LiFi-Sui IS live

**All three of these must verify:**

- ✅ `https://li.quest/v1/chains` returns at least one entry with `chainType: 'MoveVM'` or similar AND `name` containing "Sui"
- ✅ `https://order.li.fi/chains/supported` includes Sui (or LiFi BD confirms Sui is on the partner-tier of the Intents API)
- ✅ Sample call `GET /v1/quote?fromChain=8453&toChain=<SUI_ID>&fromToken=USDC&toToken=USDC&fromAmount=10000` returns a valid quote

If all three pass → integrate Track A path per [`02-integration-architecture.md`](./02-integration-architecture.md) §B.

### B2. Track B — LiFi-Sui NOT yet live (default state today)

**Default if Track A verification fails by Day 2 of the sprint.** OpenX uses LiFi for the EVM-side aggregation only:
- Buyer holds USDC on Polygon/Base/Arbitrum/Solana
- LiFi handles "any-source-chain → designated EVM destination" (e.g., Polygon)
- A separate (non-LiFi) bridge (Wormhole, Sui Bridge, Allbridge) handles the final EVM→Sui hop
- OpenX wires this as a 2-step flow inside n-payment's PayRouter

This works today, ships in 2 days of integration work, and clearly cites LiFi as a partner.

### B3. Track C — Direct LiFi BD partnership

**Run in parallel with Track A verification regardless of Track A outcome.**

The pitch to LiFi BD (via `li.fi/contact-sales` or Twitter DM `@lifiprotocol`):

> *"OpenX is building the first paid agent-memory marketplace on Sui, settling cross-chain via LiFi. Sui Overflow Walrus track deadline is June 21. We're shipping the Trustless tier on Sui mainnet on June 6 (Tatum × Walrus hackathon). We see Sui in your docs but not in `/v1/chains` or `/chains/supported`. Two asks: (1) confirm partner-portal access timing for Sui, (2) explore making OpenX your first Sui-native paid case study with joint marketing."*

**Why LiFi says yes:**
- LiFi's "Agentic Commerce" use-case page is brand new (2026 H1) — they need referenceable customers
- A Sui-native customer accelerates their Sui rollout's marketing
- OpenX brings traffic (Walrus + Sui Overflow visibility) to their Sui launch
- Cost to LiFi: ~zero (tech is built, just gating access)

Best-case outcome: partner-tier access enabled mid-sprint, OpenX becomes a flagship Sui case study, LiFi co-tweets the integration. **This is the strongest BD outcome regardless of which hackathon track activates.**

---

## C. The full LiFi product matrix vs Sui (what works, what doesn't)

For each LiFi product, where Sui stands today:

| LiFi Product | Sui status (Jun 2 2026) | OpenX-relevant verdict |
|---|---|---|
| **Classic API (`li.quest/v1/*`)** | ❌ Sui NOT in `/v1/chains` (70 chains, all EVM) | Track A blocker; resolve via BD or wait |
| **SDK (TypeScript)** | ❌ Same as Classic — wraps the API | Same blocker |
| **Widget (React)** | ⚠️ Possibly works if LiFi pre-provisioned Sui adapter inside the widget package | Test via `npm run dev` with a test Sui address |
| **Composer (multi-step flows)** | ❌ Composer is built on the routing engine; if Classic doesn't have Sui, neither does Composer | Track A blocker |
| **Earn (vault aggregation)** | ❌ Earn vault list is currently EVM + Solana | Sui vault discovery N/A; OpenX uses Aave-on-EVM via existing n-payment integration for any vault yield |
| **Intents / Solver Marketplace** | ❌ Sui NOT in `/chains/supported` (15 chains: EVM/SVM/TVM only) | Track A blocker; Compact lock pattern (per `cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/02-two-agentic-patterns.md`) NOT yet usable for Sui-side settlement |
| **Intents MCP Server** | ⚠️ MCP server *interface* works, but tools that bridge to Sui would error on missing chain | Tools available for EVM/Solana flows; Sui-side calls fail |
| **Stablecoin API** | ⚠️ Likely EVM-only currently | Confirm via API call if needed |
| **For Agents docs** | ✅ Generic agent integration docs apply regardless of chain | Use as the integration shape reference |

### C1. What this means tactically

- **Widget** is the lowest-risk first-test surface — drop `<LiFiWidget />` into a sandbox and try selecting a Sui destination. If the dropdown shows Sui, Widget supports it.
- **Composer** depends on Classic API; if Sui isn't there, it isn't here.
- **Intents** is the killer feature for the agentic patterns we want — but unavailable for Sui until LiFi exposes it.
- **For Agents** (the docs) is the cross-product framing OpenX can claim regardless of integration depth.

---

## D. The Sui ecosystem alternatives if LiFi-Sui stays gated

If Track B is the path we ship, what bridges Sui ↔ EVM/Solana well today?

| Bridge | Sui support | EVM coverage | OpenX-fit |
|---|---|---|---|
| **Wormhole** | ✅ live, native Sui integration | All major EVM + Solana | **Best fit** — most mature; `bridge.sui.io` uses Wormhole; large liquidity |
| **Sui Bridge (official)** | ✅ Mysten-built, Sui-anchored | Ethereum-only currently | Clean for ETH→Sui; doesn't help for Polygon/Base buyers |
| **Allbridge Core** | ✅ live | Multi-EVM + Solana + Tron | Solid backup; smaller liquidity than Wormhole |
| **Mayan Finance** | ✅ live (Sui as 2026 add) | Solana + EVM | Solana-routing-first; works for Solana-side buyers |
| **deBridge** | ⚠️ on roadmap | Multi-EVM + Solana | Likely too late for our sprint |

**Track B recommended bridge: Wormhole.** It's the canonical EVM↔Sui pathway and what `bridge.sui.io` itself uses, so it's known-good in the Sui ecosystem.

### D1. Track B integration shape (one paragraph)

In Track B, OpenX's PayRouter does:
1. Buyer expresses intent: "Pay 1 USDC on Polygon for a brain query on Sui"
2. PayRouter calls **LiFi** for `Polygon USDC → Polygon-side Wormhole-wrapped USDC` (intra-EVM aggregation, working today)
3. PayRouter calls **Wormhole Portal** for `Polygon → Sui` bridge (live, ~10 minute settlement)
4. Sui-side `seal_approve_brain_query` Move policy verifies the payment receipt on Sui mainnet
5. SEAL releases the brain key; OpenX returns the encrypted-then-decrypted answer

LiFi handles step 2 (the EVM aggregation). Wormhole handles step 3 (the cross-VM bridge). Both are mature.

**Trade-off:** 10-min bridge time is too slow for sub-cent micropayment patterns (the AI-Memory-Agentic pattern from the cross-product session). For a **first MVP**, the slower 2-step is acceptable. For Sui Overflow polish (Day 13-17), we can mention "fast-path coming via LiFi-Intents-Sui when production-live."

---

## E. What to monitor going forward

### E1. Daily checks during the sprint

Run as a Cron or sprint-daily-check:

```bash
# Daily check at 09:00 — does Sui appear in classic chains API?
curl -s "https://li.quest/v1/chains" | jq '[.chains[] | select(.chainType != "EVM")] | length'
# If output > 0 → check which non-EVM chain types appeared (likely Sui first non-EVM addition)

# Daily check — Intents chain support
curl -s "https://order.li.fi/chains/supported" | jq '[.[].chainType] | unique'
# Watch for "MoveVM" or "Sui" in the chainType set
```

### E2. LiFi changelog + Twitter

- `docs.li.fi/changelog/monthly-updates` — likely first announcement venue for Sui go-live
- `x.com/lifiprotocol` — co-marketing announcement (a Sui-native partner integration would be a Twitter post)
- LiFi Discord `#announcements` — tactical updates

### E3. The "definitive answer" call

If by **June 8** (Day 6 of the 20-day sprint) Sui still isn't in either API and BD hasn't responded:
- Lock Track B for Sui Overflow submission
- Mention LiFi as "EVM aggregation partner; native Sui support on roadmap" in the README
- Don't risk timeline on Track A

---

## F. The honesty header (for the OpenX submission README)

The hackathon README will include a short paragraph documenting this verification status. Draft text:

> ### LiFi cross-chain integration — verified scope
>
> OpenX uses LiFi for cross-chain buyer flows. As of June 2, 2026, LiFi's Sui native support is announced in their docs (`docs.li.fi/introduction/lifi-architecture/sui-overview`) but not yet exposed via `li.quest/v1/chains` or `order.li.fi/chains/supported` (verified via direct API calls). OpenX integrates LiFi today for **EVM-side buyer aggregation** (Polygon/Base/Arbitrum/Solana → unified destination) with a **Wormhole Portal** final hop into Sui. We expect to upgrade to LiFi-native Sui-side settlement when LiFi exposes the production endpoint, which their team has confirmed/is targeting [DATE]. *No mock; this is live.*

This is **honest, primary-source-grounded, and judge-friendly.** It also signals technical depth — we're not just claiming "uses LiFi" but documenting exactly what works and what doesn't. Walrus track judges will respect this over a vague "LiFi-powered cross-chain" claim.

---

## G. The strategic bet — why this verification work matters

The temptation in a hackathon sprint is to claim broader integration than we actually shipped. **Resist this.** The Walrus track judges include OtterSec auditors and Mysten engineers — they will run our code and click our README links. A claim of "LiFi-Sui-native" that doesn't survive a `curl /v1/chains` check would tank credibility.

The verification approach above (Track-A/B/C explicit, daily monitoring, honest README header) is the *opposite* of overclaiming — it's submission-shaping evidence that we engineered the integration with awareness of its actual production state. **This earns trust.** Trust earns top-tier prizes.

---

## H. Summary — the 3 outputs of this file

1. **Verification status:** docs claim Sui, APIs don't yet expose Sui. Verified live today.
2. **3-track activation rules:** Track A (full integration if Sui appears in API or LiFi BD confirms partner-tier), Track B (EVM aggregation + Wormhole final hop), Track C (BD partnership in parallel).
3. **Honesty discipline:** README submission header documents the verification status; daily checks during the sprint trigger track switches based on real evidence.

The integration architecture per Track A vs Track B is detailed in [`02-integration-architecture.md`](./02-integration-architecture.md). The hackathon-specific deliverables are in [`03-hackathon-deliverables.md`](./03-hackathon-deliverables.md).

---

## Cross-references

- Session README + 3-track frame: [`README.md`](./README.md)
- Integration architecture (Track A & B paths): [`02-integration-architecture.md`](./02-integration-architecture.md)
- Hackathon deliverables: [`03-hackathon-deliverables.md`](./03-hackathon-deliverables.md)
- Sprint plan + pre-mortem: [`04-sprint-plan-and-pre-mortem.md`](./04-sprint-plan-and-pre-mortem.md)
- Cross-product LiFi 2026 refresh (parent context): [`../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/`](../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/)
- LiFi Sui doc: https://docs.li.fi/introduction/lifi-architecture/sui-overview
- LiFi classic chains API: https://li.quest/v1/chains
- LiFi Intents chains API: https://order.li.fi/chains/supported
- Wormhole Sui docs: https://docs.wormhole.com/wormhole/blockchain-environments/evm/sui
