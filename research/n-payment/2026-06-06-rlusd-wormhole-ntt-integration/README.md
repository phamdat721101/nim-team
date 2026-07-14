# 2026-06-06 — n-payment v0.22 PRD package: RLUSD × Wormhole NTT integration

**Topic:** n-payment
**Date:** 2026-06-06
**Slug:** rlusd-wormhole-ntt-integration
**Owner:** Pham (BD/builder)
**Methodology:** AutoResearch (Web3 agentic 8-segment scan) + Gstack 15-frame universal playbook + brain-skill ingest of 7 primary sources
**Trigger:** RippleX + Wormhole co-announcement on June 4–5 2026 — RLUSD goes live across 40+ chains via Wormhole's Native Token Transfers (NTT) standard. n-payment v0.20 only supports RLUSD on XRPL; this session locks the v0.22 wedge that makes n-payment the **only agentic-payment SDK with RLUSD-native settlement on all 6 chains** (XRPL + 5 EVM L2s) **on day-of-launch**.

---

## TL;DR — the locked sentence

> **Ripple built the stablecoin. Wormhole built the rails. n-payment is the only SDK that lets an AI agent pay in RLUSD on six chains today — XRPL, Ethereum, Base, Optimism, Ink, Unichain — through one `fetchWithPayment(url)` call.**

That sentence is the entire v0.22 thesis. It works because:

1. RLUSD is now **the 8th-largest stablecoin** ($1.72B market cap, June 2026), backed by a **NYDFS-regulated trust** — the only DFS-regulated stable on Base / Optimism / Ink / Unichain.
2. The Wormhole NTT deployment (per `connect-w/src/deployments/RLUSD.json`) is **already live on mainnet** with single-transceiver / threshold-1 / burn-and-mint mode — production-grade today.
3. n-payment already **owns the RLUSD-XRPL agentic lane** (v0.14 XrplAdapter + XrplSwapClient + XrplTreasuryManager). No competitor (Coinbase MCP, x402 facilitator, MPP, Skyfire) speaks RLUSD as a payment asset.
4. Adding a Wormhole NTT adapter is a **2-file, ~600-LOC change** — new chains slot into the existing `ChainKey` registry, NTT settlement reuses the existing `PaymentAdapter` interface.
5. **The 7-day window**: June 6 → June 13. Ship v0.22-rc.0 with WormholeNTT adapter + 5 new EVM chains while the Ripple/Wormhole co-marketing wave is still hot. **Reflexive loop**: ship → tweet → tag → ecosystem channels signal-boost → BD → grant.

---

## What ships in v0.22 (the 6 PRDs)

The engineering PRDs live in `/Users/phamdat/payment/n-payment/docs/`. Per the workspace convention (see [`../2026-06-04-v021-stellar-mgusd-prds/README.md`](../2026-06-04-v021-stellar-mgusd-prds/README.md)), this BD-team session is a **strategic pointer + research substrate**; the engineering PRDs live in the n-payment repo.

| # | PRD | Purpose | Effort |
|---|---|---|---|
| 0 | [`PRD-v022-master-rlusd-wormhole-ntt.md`](../../../../payment/n-payment/docs/PRD-v022-master-rlusd-wormhole-ntt.md) | Master orchestrator. Problem, objectives, segments, value props, sub-PRD index, release plan, glossary. | Doc only |
| 1 | [`PRD-rlusd-asset-registry-multichain.md`](../../../../payment/n-payment/docs/PRD-rlusd-asset-registry-multichain.md) | **PRD-A** — Multichain RLUSD asset registry. Adds Ethereum + 5 L2 chains to `ChainKey`; new `RLUSD_NTT_DEPLOYMENTS` map mirroring `RLUSD_ISSUERS` for XRPL. | ~5h (Day 1) |
| 2 | [`PRD-wormhole-ntt-adapter.md`](../../../../payment/n-payment/docs/PRD-wormhole-ntt-adapter.md) | **PRD-B** — `WormholeNttAdapter` + `WormholeNttClient`. Wraps `@wormhole-foundation/sdk-evm-ntt`. Burn-and-mint flow; VAA polling; webhook attestation; rate-limit awareness. | ~12h (Days 2–3) |
| 3 | [`PRD-payrouter-v3-rlusd-corridor.md`](../../../../payment/n-payment/docs/PRD-payrouter-v3-rlusd-corridor.md) | **PRD-C** — PayRouter v3 cross-chain RLUSD corridor logic. Picks **same-chain RLUSD** > **NTT-bridged RLUSD** > **swap-from-XRP-on-XRPL** > **MGUSD-EU-Stellar fallback**. | ~8h (Day 4) |
| 4 | [`PRD-rlusd-x402-facilitator-adapter.md`](../../../../payment/n-payment/docs/PRD-rlusd-x402-facilitator-adapter.md) | **PRD-D** — Make RLUSD a first-class `x402` payment asset on Base / Ethereum (RLUSD has EIP-3009 `transferWithAuthorization`, so x402 just works). New `paywallRoute.x402.asset = 'RLUSD'`. | ~6h (Day 5) |
| 5 | [`PRD-rlusd-agent-demo-and-skills.md`](../../../../payment/n-payment/docs/PRD-rlusd-agent-demo-and-skills.md) | **PRD-E** — `examples/rlusd-multichain-demo.ts` (XRPL → Base via NTT → x402 paid-MCP), `skills/pay-rlusd-multichain.sh`, agent-skill MCP server route. | ~7h (Day 6) |
| 6 | [`PRD-v022-release-and-rippleX-wormhole-bd.md`](../../../../payment/n-payment/docs/PRD-v022-release-and-rippleX-wormhole-bd.md) | **PRD-F** — CHANGELOG, README rewrite, npm publish, RippleX BD pitch deck, Wormhole grants application, XRPL Grants application, Substack post #2. | ~9h (Days 8–9) |

**Total engineering: ~38 hours over 8 working days.** Plus ~10 hours docs/BD. Fits inside the June 6 → June 13 hot-window.

---

## The 7-day sprint (June 6 → June 13)

| Day | Date | Deliverable |
|---|---|---|
| 1 | Sat Jun 6 | This research session. PRDs A–F drafted in `payment/n-payment/docs/` |
| 2 | Sun Jun 7 | PRD-A multichain registry + tests. PRD-B WormholeNttAdapter scaffold |
| 3 | Mon Jun 8 | PRD-B WormholeNttAdapter complete + integration tests against testnet (Sepolia/Base-Sepolia NTT testnet) |
| 4 | Tue Jun 9 | PRD-C PayRouter v3 corridor + tests (XRPL-RLUSD ↔ Base-RLUSD, etc.) |
| 5 | Wed Jun 10 | PRD-D x402 + RLUSD facilitator route. PRD-E example + skill |
| 6 | Thu Jun 11 | (Parallel) v0.21 ships per existing v0.21 PRDs. v0.22-rc.0 prep |
| 7 | Fri Jun 12 | v0.22.0 npm publish. README rewrite. Substack #2 published. RippleX + Wormhole DM |
| 8 | Sat Jun 13 | XRPL Grants + Wormhole Grants applications submitted |

> Day 6 is the dual-ship day — **v0.21 (Stellar + MGUSD) and v0.22 (RLUSD + Wormhole) ship 24 hours apart**. This is intentional. v0.21 closes the SCF #44 loop; v0.22 opens the RippleX/Wormhole loop.

---

## Files in this session

```
2026-06-06-rlusd-wormhole-ntt-integration/
├── README.md                                                  ← you are here
├── 01-agentic-market-intelligence-2026-06.md                  ← AutoResearch 8-segment scan
├── 02-gstack-15-frame-rlusd-wormhole-thesis.md                ← Garry Tan 15-frame scoring
├── 03-wormhole-ntt-adapter-architecture.md                    ← engineering architecture
└── 04-30-60-90-gtm-plan-and-grants.md                         ← BD plan + 3 grant applications
```

The 6 engineering PRDs live in `/Users/phamdat/payment/n-payment/docs/PRD-v022-*` and `PRD-{rlusd,wormhole,payrouter,...}.md` — see table above.

---

## Why this is the right move now (the 7 strongest Gstack frames)

Per the full 15-frame analysis in [`02-gstack-15-frame-rlusd-wormhole-thesis.md`](./02-gstack-15-frame-rlusd-wormhole-thesis.md), the 7 frames where this thesis scores **5/5** are:

1. **Convergence** — RLUSD multichain (June 4) + Wormhole NTT (production) + n-payment v0.21 RLUSD-XRPL (already shipped) all converge in the same 14-day window. Convergence creates news; news creates distribution.
2. **Asymmetric "only-X"** — n-payment is the **only** agentic-payment SDK that already speaks RLUSD natively. Adding NTT makes us **only** on 6 chains. This is the cleanest "only-X" frame in the agentic-payment market.
3. **Leader-in-growing-space** — RLUSD is the 8th-largest stablecoin and **the fastest-growing institutional stable** ($0 → $1.72B in 18 months). Riding the RLUSD wave puts n-payment on a vehicle that is *itself* growing.
4. **Reflexive loop** — Ship → Ripple/Wormhole co-marketing → tag in tweet → RippleX dev relations notices → grant → more chains → more SDK calls → more agents → more RLUSD demand. Each loop strengthens the next.
5. **Burden of proof inverted** — The competition has to explain why their agentic SDK *doesn't* speak RLUSD. We explain nothing — we just have the chain list.
6. **Convenience moat** — `npm install n-payment` + 1 chain key (`base-mainnet`) + 1 asset (`RLUSD`) = working. Wormhole's own SDK requires 5+ contract interactions. Our wrapper saves agents ~150 LOC.
7. **Composability** — RLUSD-NTT plugs into the **existing PayRouter v2** (corridor logic from v0.21) with zero rewrite. Composition with MGUSD (v0.21) gives "USD or USD-equivalent on every major chain."

The remaining 8 frames (cash flow, anti-establishment, low-float, structural forcing, tail optionality, contrarian-defensible, JTBD, rebalancing) score 3-4/5. Aggregate score: **42/45** — tied with NEAR for highest cross-product score in the workspace.

---

## Cross-references

### n-payment repo (the engineering)

- [`docs/PRD-v022-master-rlusd-wormhole-ntt.md`](../../../../payment/n-payment/docs/PRD-v022-master-rlusd-wormhole-ntt.md) — master orchestrator (writing this session)
- 5 sub-PRDs A–E + release packaging PRD-F (writing this session)
- Source files affected:
  - **New:** `src/wormhole/`, `src/wormhole/ntt-client.ts`, `src/wormhole/deployments.ts`, `src/adapters/wormhole-ntt.ts`, `src/payrouter/rlusd-corridor.ts`, `examples/rlusd-multichain-demo.ts`, `skills/pay-rlusd-multichain.sh`, `tests/wormhole-ntt.test.ts`, `tests/rlusd-corridor.test.ts`
  - **Extended:** `src/index.ts`, `src/chains.ts` (add 5 EVM chains: ethereum-mainnet, base-mainnet already exists, optimism-mainnet, ink-mainnet, unichain-mainnet), `src/types.ts`, `src/client.ts` (PayRouter v3 wiring), `src/middleware.ts` (RLUSD-x402 paywall route), `package.json`, `README.md`, `CHANGELOG.md`

### bd-team workspace (the strategy)

- **MGUSD/Stellar substrate (the v0.21 sister-ship):** [`../2026-06-04-v021-stellar-mgusd-prds/`](../2026-06-04-v021-stellar-mgusd-prds/)
- **MCP competitive intel (the moat context):** [`../2026-06-02-mcp-base-competitive-intelligence/`](../2026-06-02-mcp-base-competitive-intelligence/)
- **Cross-product Gstack universal playbook:** [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Brain-skill ingests (this session's primary sources):**
  - [`../../../_ingest/2026-06-06-x-com-2062536921767911760/`](../../../_ingest/2026-06-06-x-com-2062536921767911760/) — RippleXDev tweet (failed scrape; recovered via web search)
  - [`../../../_ingest/2026-06-06-x-com-2062535099829408226/`](../../../_ingest/2026-06-06-x-com-2062535099829408226/) — Wormhole tweet (failed scrape; recovered via web search)
  - [`../../../_ingest/2026-06-06-wormhole-docs/`](../../../_ingest/2026-06-06-wormhole-docs/) — Wormhole docs landing page
  - [`../../../_ingest/2026-06-06-native-token-transfers-overview-wormhole-docs/`](../../../_ingest/2026-06-06-native-token-transfers-overview-wormhole-docs/) — NTT overview
  - [`../../../_ingest/2026-06-06-ai-resources-wormhole-docs/`](../../../_ingest/2026-06-06-ai-resources-wormhole-docs/) — Wormhole AI Resources (LLM-friendly file index)
  - [`../../../_ingest/2026-06-06-github-wormhole-foundation-wormhole-a-reference-implementati/`](../../../_ingest/2026-06-06-github-wormhole-foundation-wormhole-a-reference-implementati/) — Wormhole reference impl repo
  - [`../../../_ingest/2026-06-06-connect-w-src-deployments-rlusd-json-at-62f8216d726513240240/`](../../../_ingest/2026-06-06-connect-w-src-deployments-rlusd-json-at-62f8216d726513240240/) — **THE deployments JSON** (source of all NTT contract addresses)

### External primary sources

- Ripple announcement: <https://ripple.com/insights/ripple-usd-rlusd-expands-to-l2s-with-wormhole-ntt-standard/>
- RippleXDev tweet: <https://x.com/RippleXDev/status/2062536921767911760>
- Wormhole tweet: <https://x.com/wormhole/status/2062535099829408226>
- Wormhole NTT overview: <https://wormhole.com/docs/products/token-transfers/native-token-transfers/overview/>
- Wormhole AI Resources: <https://wormhole.com/docs/ai-resources/ai-resources/>
- connect-w deployments: <https://github.com/wormhole-foundation/connect-w/blob/62f8216d726513240240bee3b20b8ffd1a436daa/src/deployments/RLUSD.json>
- Wormhole repo: <https://github.com/wormhole-foundation/wormhole>
- Wormhole TS SDK NTT: <https://www.npmjs.com/package/@wormhole-foundation/sdk-evm-ntt>
- n-payment v0.20.0 on npm: <https://www.npmjs.com/package/n-payment>

---

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Brain-skill ingest 7 sources → `_ingest/2026-06-06-*` | ✅ done (2 X-posts failed, recovered via web) | Pham |
| Read n-payment source code (chains, types, xrpl, stellar, adapters) | ✅ done | Pham |
| AutoResearch agentic-market 8-segment scan | ✅ done — see 01 | Pham |
| Gstack 15-frame scoring | ✅ done — see 02; aggregate 42/45 | Pham |
| Wormhole NTT adapter architecture spec | ✅ done — see 03 | Pham |
| Write 6 engineering PRDs in `payment/n-payment/docs/` | ✅ done — PRDs A–E + master + release | Pham |
| 30/60/90 GTM + grants applications | ✅ done — see 04 | Pham |
| Write this BD-team pointer session | ✅ done | Pham |
| Update workspace + topic READMEs | ✅ done | Pham |
| Begin v0.22 sprint Day 2 (PRD-A asset registry) | TODO Sun Jun 7 | Pham |
| Ship v0.22.0 to npm | TODO Fri Jun 12 | Pham |
| Submit XRPL Grants + Wormhole Grants applications | TODO Sat Jun 13 | Pham |
