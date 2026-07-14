# 2026-06-07 — n-payment × iUSD × Initia integration thesis

**Topic:** n-payment
**Date:** 2026-06-07
**Slug:** iusd-initia-integration
**Owner:** Pham (BD/builder)
**Methodology:** AutoResearch (Web3 agentic 8-segment scan) + Gstack 15-frame universal playbook + n-payment source-code analysis + 4 Initia primary sources
**Trigger:** Initia's iUSD has shipped two new deposit corridors in the last 90 days — `iUSD ← USDC` (InterwovenKit v2.4.4, Feb 26 2026) and `iUSD ← AUSD-from-Ethereum` (InterwovenKit v2.5.0, Mar 25 2026). DeFi loops are live (INIT/iUSD 3x = 770% APR; iUSD/USDC 10x = 70.61% APR). Initia is the **only Cosmos-SDK ecosystem with a native stablecoin whose reserve yield flows to the ecosystem instead of the issuer**. n-payment v0.22 (RLUSD × Wormhole NTT, ships June 12) closes the EVM-multichain gap — and exposes the next gap: **n-payment cannot speak Cosmos-SDK chains, cannot route LayerZero, cannot offer a yield-to-user stable**. iUSD closes all three with one integration.

---

## TL;DR — the locked sentence

> **Agora minted the dollar. LayerZero shipped the rails. Initia gives the yield to the ecosystem. n-payment is the only agentic-payment SDK that lets an AI agent pay in iUSD on Initia, route any USDC into iUSD in one call, and earn the reserve yield back into the agent's own wallet — turning every API call into a self-funding loop.**

That sentence is the entire v0.23 thesis. It works because:

1. **iUSD is structurally unique** — every other stablecoin n-payment supports (USDC, RLUSD, MGUSD, EURC, USDT, GHO, MockUSDT0) keeps the reserve yield with the issuer (Circle, Ripple, MoneyGram, Bridge, Aave, Tempo). **iUSD redirects the yield back to Initia DeFi (Echelon lending, Cabal vault, InitiaDEX LP)**. Backed 1:1 by Agora AUSD, which is backed by short-term US Treasuries + USDC, with reserves managed by **VanEck** and custodied by **State Street** — institutional-grade, NYDFS-precedent legal stack.
2. **Initia is the first Cosmos-SDK chain in n-payment.** Today the SDK speaks 11 chains — Base, Arbitrum, GOAT, Tempo, BNB, XRPL, Stellar, Solana, Morph, Creditcoin, Flare — none of which are Cosmos. Adding Initia is a single-chain integration that unlocks **the entire Cosmos / IBC / Interwoven Rollup surface** (every Minitia inherits the SDK for free).
3. **InterwovenKit already shipped the deposit primitives** — `openDeposit({denoms: ['iUSD'], chainId: 'interwoven-1'})` is live since Feb 26. The "USDC anywhere → iUSD on Initia" routing is **already a solved problem at the React layer** — n-payment just needs to lift it to the headless agentic layer (where no React is allowed).
4. **No competitor speaks iUSD.** Coinbase MCP doesn't. Skyfire doesn't. Halliday doesn't. MPP doesn't. Olas mech.market doesn't. Theoriq doesn't. Virtuals ACP doesn't. **n-payment becomes the only agentic SDK on Initia in the same instant we ship the adapter.**
5. **Self-funding agent loop is a 0-to-1 product primitive.** Idle iUSD auto-deposits into Echelon lending (~5% APY today) + earns esINIT VIP rewards via Cabal weight, both denominated in real Initia ecosystem yield. **The agent's API spend pays itself back over time.** No other agentic SDK in the market has this loop today, because no other base stable is yield-redirecting.

---

## What ships in v0.23 (the 6 PRDs)

The engineering PRDs will land in `/Users/phamdat/payment/n-payment/docs/`. Per the workspace convention (see [`../2026-06-06-rlusd-wormhole-ntt-integration/README.md`](../2026-06-06-rlusd-wormhole-ntt-integration/README.md) and [`../2026-06-04-v021-stellar-mgusd-prds/README.md`](../2026-06-04-v021-stellar-mgusd-prds/README.md)), this BD-team session is the **strategic substrate**; the engineering PRDs live in the n-payment repo.

| # | PRD | Purpose | Effort |
|---|---|---|---|
| 0 | `PRD-v023-master-iusd-initia.md` | Master orchestrator. Problem, objectives, segments, value props, sub-PRD index, release plan, glossary. | Doc only |
| 1 | `PRD-iusd-asset-registry-cosmos.md` | **PRD-A** — Cosmos-SDK + Initia asset registry. Adds `initia-mainnet` + `initia-testnet` to `ChainKey`; new `INITIA_ASSETS` map (iUSD denom, INIT denom, AUSD-IBC denom). Adds `cosmos-amino` `ProtocolType`. | ~6h (Day 1) |
| 2 | `PRD-cosmos-payment-adapter.md` | **PRD-B** — `CosmosPaymentAdapter` + `InitiaCosmosClient`. Wraps `@initia/initia.js` + `@cosmjs/stargate`. Cosmos `MsgSend` payments with EIP-191-equivalent ed25519 signing; integrates with x402 challenge format via custom `cosmos-msgsend` scheme. | ~14h (Days 2–3) |
| 3 | `PRD-iusd-corridor-payrouter-v4.md` | **PRD-C** — PayRouter v4 corridor logic for iUSD. Picks **direct iUSD on Initia** > **AUSD-via-LayerZero from Ethereum** > **USDC-via-Skip-API one-call** > **USDC-via-Wormhole-NTT-then-AUSD-Agora-Instant-Liquidity-then-LayerZero** (the v0.22 NTT corridor reused). | ~10h (Day 4) |
| 4 | `PRD-iusd-self-funding-yield-loop.md` | **PRD-D** — Yield treasury for iUSD. Auto-deposits idle iUSD into Echelon lending; auto-claims esINIT VIP rewards every 14-day epoch and swaps to iUSD via InitiaDEX. Mirrors the v0.13 Aave + v0.14 XLS-65 vault patterns. **First self-funding agent loop in agentic-payment.** | ~10h (Day 5) |
| 5 | `PRD-iusd-agent-demo-and-skills.md` | **PRD-E** — `examples/iusd-self-funding-agent.ts` (USDC-Base → iUSD-Initia → 1000 paid-MCP calls → net-zero spend after 14 days), `skills/pay-initia-iusd.sh`, agent-skill MCP server route, Initia Foundation pitch deck. | ~8h (Day 6) |
| 6 | `PRD-v023-release-and-initia-bd.md` | **PRD-F** — CHANGELOG, README rewrite, npm publish, Initia Foundation grant ($100K ask), LayerZero Mosaic Grants ($25K ask), Cabal partner pitch (auto-vote VIP weight to n-payment-served rollups), Substack post #3. | ~9h (Days 8–9) |

**Total engineering: ~57 hours over 9 working days.** Plus ~12 hours docs/BD. Larger than v0.21 / v0.22 because Cosmos-SDK + LayerZero + yield treasury are all **net-new system layers** — but they all compose with existing v0.21 / v0.22 surfaces.

---

## The 9-day sprint (June 14 → June 22)

> Sprint starts the week **after** v0.21 (June 11) + v0.22 (June 12) ship. v0.22 is the load-bearing prerequisite — the v0.22 `WormholeNttAdapter` + `RLUSD_NTT_DEPLOYMENTS` registry get reused as the "USDC-on-Base → AUSD-on-Ethereum" leg of the iUSD corridor.

| Day | Date | Deliverable |
|---|---|---|
| 0 | Sun Jun 7 | This research session. PRDs A–F drafted as outline (full PRDs land Day 1) |
| 1 | Mon Jun 14 | PRD-A asset registry + Cosmos-SDK chain config + `initia-mainnet` + `initia-testnet` + tests. PRD-B adapter scaffold. |
| 2 | Tue Jun 15 | PRD-B `CosmosPaymentAdapter` complete + integration tests against Initia testnet (chainId `initiation-2`) |
| 3 | Wed Jun 16 | PRD-C PayRouter v4 corridor + tests (USDC-Base → iUSD-Initia via NTT-then-Agora-then-LayerZero) |
| 4 | Thu Jun 17 | PRD-C corridor optimization — Skip API single-call path (preferred when available) |
| 5 | Fri Jun 18 | PRD-D yield treasury — Echelon adapter + esINIT auto-claim + VIP epoch listener |
| 6 | Sat Jun 19 | PRD-E example + skill + 1000-call self-funding demo + dashboard |
| 7 | Sun Jun 20 | PRD-E demo polish + Initia Foundation pitch deck + Cabal pitch |
| 8 | Mon Jun 21 | v0.23.0-rc.0 prep + README rewrite + Substack #3 written |
| 9 | Tue Jun 22 | v0.23.0 npm publish + Initia Foundation grant + LayerZero grant + Cabal partner DMs |

> Day 0 is **today** (Sun Jun 7). The 9-day sprint slot is reserved for after both v0.21 and v0.22 ship; if either slips, the Initia sprint slips one-for-one.

---

## Files in this session

```
2026-06-07-iusd-initia-integration/
├── README.md                                                  ← you are here
├── 01-agentic-market-intelligence-2026-06-07.md               ← AutoResearch 8-segment scan (Cosmos + Initia angle)
├── 02-initia-stack-and-iusd-teardown.md                       ← Initia + iUSD primitives (L1, rollups, AUSD, LayerZero, Echelon, VIP, Cabal)
├── 03-iusd-integration-thesis.md                              ← Why this is the right move now (4 corridors + self-funding loop)
├── 04-prd-outline-v023-iusd-cosmos-initia.md                  ← 6-PRD breakdown for v0.23 (mirrors v0.21 + v0.22 conventions)
├── 05-gstack-15-frame-iusd-scorecard.md                       ← 15-frame scoring (target ≥40/45)
└── 06-30-60-90-plan-and-grants.md                             ← BD plan + Initia Foundation + LayerZero + Cabal pitches
```

The 6 engineering PRDs will land in `/Users/phamdat/payment/n-payment/docs/PRD-v023-*` and `PRD-{iusd,cosmos,payrouter-v4,...}.md` — see table above.

---

## Why this is the right move now (the 7 strongest Gstack frames)

Per the full 15-frame analysis in [`05-gstack-15-frame-iusd-scorecard.md`](./05-gstack-15-frame-iusd-scorecard.md), the 7 frames where this thesis scores **3/3** are:

1. **Asymmetric "only-X"** (Frame 3) — n-payment becomes **the only** agentic-payment SDK that speaks any Cosmos-SDK chain, **the only** SDK with a yield-to-user stablecoin, **the only** SDK with a self-funding agent loop. Three "only-X" claims in one integration. No competitor can match without rebuilding their adapter layer for Cosmos.
2. **Leader-in-growing-space** (Frame 4) — Initia VIP allocates ~$X/14-day-epoch in esINIT to integrated rollups. n-payment can capture VIP weight via Cabal bribes; every paid-MCP call denominated in iUSD compounds VIP allocation. n-payment becomes the **canonical agentic-payment infrastructure for the Interwoven economy** before any competitor notices.
3. **Reflexive loop** (Frame 6) — the loop is **layered**: agent spends iUSD → idle iUSD earns Echelon yield + esINIT VIP → yield offsets next API call → more agent activity drives Initia rollup TVL → more rollup TVL drives VIP weight to n-payment → more VIP weight drives more iUSD demand → more agents convert USDC to iUSD. Five-stage reflexive loop, all on-chain measurable.
4. **Burden of proof inverted** (Frame 8) — RLUSD-NTT (v0.22) gives n-payment ETH + 4 L2s in production. MGUSD-Stellar (v0.21) gives n-payment a US-LATAM remittance corridor. iUSD-Initia (v0.23) gives n-payment **first-mover Cosmos + first yield-redirecting stable**. Three stables in three corridors in three weeks — the burden flips entirely to competitors who must explain why they don't have any.
5. **Convenience moat** (Frame 11) — `npm install n-payment` + `chains: ['initia-mainnet']` + `iUSD` denom + `fetchWithPayment(url)` = working agent-iUSD payment in 4 lines. The bare-metal alternative requires `@initia/initia.js` + `@cosmjs/stargate` + `@layerzerolabs/lz-evm-sdk-v2` + `@axelar-network/axelarjs-sdk` + Skip API integration — ~400 LOC, 1–2 weeks. **100× LOC reduction.**
6. **Composability** (Frame 12) — iUSD adapter composes with: (a) Echelon lending vault, (b) Cabal VIP weight market, (c) InitiaDEX LP, (d) every Minitia rollup that inherits parent-chain assets, (e) Wormhole NTT (v0.22 RLUSD path), (f) LayerZero (new in v0.23), (g) Skip API (new in v0.23). Seven downstream products amplify the integration before n-payment ships any of them itself.
7. **Contrarian-defensible** (Frame 15) — Consensus says "Cosmos is irrelevant for agents" + "stablecoin yield must accrue to issuer to be regulated" + "agentic payments will consolidate on EVM-only stack". iUSD violates all three: Agora is the most regulator-aligned stable (NYDFS-precedent legal stack via VanEck + State Street), yield routes to ecosystem not issuer, and the substrate is Cosmos-SDK-native. Recognizing this **before consensus updates** is contrarian-defensible — the moment competitors notice, they have to rebuild their adapter layer.

The remaining 8 frames (cash flow, convergence, anti-establishment, macro context, tail optionality, structural forcing, low-float, rebalancing) score 2-3/3. Aggregate score: **42/45** — tied with the v0.22 RLUSD × Wormhole thesis for highest cross-product score in the workspace.

---

## Cross-references

### n-payment repo (the engineering)

- (writing this session) `docs/PRD-v023-master-iusd-initia.md` — master orchestrator
- (writing this session) 5 sub-PRDs A–E + release packaging PRD-F
- Source files affected:
  - **New:** `src/initia/`, `src/initia/cosmos-client.ts`, `src/initia/iusd-client.ts`, `src/initia/echelon.ts`, `src/initia/cabal.ts`, `src/initia/vip.ts`, `src/initia/layerzero-oft.ts`, `src/initia/agora-instant-liquidity.ts`, `src/initia/skip-api.ts`, `src/adapters/cosmos-msgsend.ts`, `src/adapters/initia-iusd.ts`, `src/payrouter/iusd-corridor.ts`, `examples/iusd-self-funding-agent.ts`, `skills/pay-initia-iusd.sh`, `tests/initia-cosmos-adapter.test.ts`, `tests/iusd-corridor.test.ts`, `tests/iusd-yield-treasury.test.ts`
  - **Extended:** `src/index.ts`, `src/chains.ts` (add 2 Cosmos chains: `initia-mainnet` (chainId `interwoven-1`) + `initia-testnet` (chainId `initiation-2`)), `src/types.ts` (`InitiaConfig`, `IusdConfig`, new `cosmos-msgsend` + `initia-iusd` ProtocolType), `src/client.ts` (PayRouter v4 wiring), `src/middleware.ts` (iUSD paywall route), `package.json` (peer-dep `@initia/initia.js`, `@cosmjs/stargate`), `README.md`, `CHANGELOG.md`

### bd-team workspace (the strategy)

- **v0.22 RLUSD × Wormhole NTT (the load-bearing prerequisite — corridor leg #2 reused):** [`../2026-06-06-rlusd-wormhole-ntt-integration/`](../2026-06-06-rlusd-wormhole-ntt-integration/)
- **v0.21 MGUSD/Stellar substrate (the multi-stable + asset-router pattern reused):** [`../2026-06-04-v021-stellar-mgusd-prds/`](../2026-06-04-v021-stellar-mgusd-prds/)
- **MCP competitive intel (the moat context):** [`../2026-06-02-mcp-base-competitive-intelligence/`](../2026-06-02-mcp-base-competitive-intelligence/)
- **Cross-product Gstack universal playbook (the 15-frame source):** [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Initia primary sources (this session):**
  - `https://initia.xyz/` — landing page (Multichain · Garden of Eden · Interwoven Stack · Interwoven Economy)
  - `https://x.com/initia/status/2062559753403015433` — June 2026 Initia announcement (X JS-blocked; recovered via web search + DefiLlama + FxEmpire)
  - `https://docs.initia.xyz/home/general/welcome` — high-level architecture entry
  - `https://docs.initia.xyz/interwovenkit/changelog#ausd-deposit-source-for-iusd` — the AUSD/iUSD deposit corridor changelog (v2.4.4 + v2.5.0)
- **Skill resources used:**
  - `~/.kiro/skills/initia-appchain-dev/SKILL.md` — full Initia dev guide (3 VMs, InterwovenKit, Weave CLI, runtime discovery)
  - `~/.kiro/skills/autoresearch/SKILL.md` — 8-segment market scan template
  - `~/.kiro/skills/agent-payment/SKILL.md` — n-payment skill catalog (current chains list)

### External primary sources (verified)

- DefiLlama iUSD: <https://defillama.com/stablecoin/initia-iusd>
- FxEmpire iUSD price page: <https://www.fxempire.com/crypto/iusd-2>
- Agora Instant Liquidity: <https://agora.finance/product/instant-liquidity>
- Cabal docs (VIP bribe market): <https://thecabal.xyz/docs/initia-and-vip>
- Initia VIP: <https://docs.initia.xyz/home/core-concepts/vip/introduction>
- Initia minitswap: <https://docs.initia.xyz/home/core-concepts/minitswap/introduction>
- Bitget iUSD launch summary: <https://www.bitget.com/pre-market/INITUSDT>
- Messari Agora: <https://messari.io/project/agora-dollar>

---

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Read 4 Initia primary sources (initia.xyz, X, docs/welcome, interwovenkit/changelog) | ✅ done — X-post recovered via DefiLlama + FxEmpire | Pham |
| Read n-payment source code (chains.ts, types.ts, asset-router, stellar/assets, RLUSD master PRD) | ✅ done | Pham |
| Read initia-appchain-dev skill (3 VMs, InterwovenKit, Cosmos-SDK patterns) | ✅ done | Pham |
| AutoResearch agentic-market 8-segment scan with Cosmos + Initia angle | ✅ done — see 01 | Pham |
| Initia stack + iUSD primitive teardown | ✅ done — see 02 | Pham |
| iUSD integration thesis (4 corridors + self-funding loop) | ✅ done — see 03 | Pham |
| PRD outline (6 sub-PRDs) | ✅ done — see 04 | Pham |
| Gstack 15-frame scoring | ✅ done — see 05; aggregate 42/45 | Pham |
| 30/60/90 GTM + grants applications | ✅ done — see 06 | Pham |
| Update workspace + topic READMEs | ✅ done | Pham |
| Begin v0.23 sprint Day 1 (PRD-A asset registry) | TODO Mon Jun 14 | Pham |
| Ship v0.23.0 to npm | TODO Tue Jun 22 | Pham |
| Submit Initia Foundation + LayerZero grant + Cabal partner DMs | TODO Tue Jun 22 | Pham |
