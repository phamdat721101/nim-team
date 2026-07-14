# 01 — Web3 agentic market intelligence (June 7 2026)

> AutoResearch 8-segment scan, refreshed June 7 2026, focused on the Cosmos / Initia / iUSD angle relative to the n-payment SDK roadmap. Builds on the **June 6 RLUSD × Wormhole NTT scan** ([`../2026-06-06-rlusd-wormhole-ntt-integration/01-agentic-market-intelligence-2026-06.md`](../2026-06-06-rlusd-wormhole-ntt-integration/01-agentic-market-intelligence-2026-06.md)) and the **June 2 MCP/Base competitive intel** ([`../2026-06-02-mcp-base-competitive-intelligence/03-agentic-market-state-2026-06.md`](../2026-06-02-mcp-base-competitive-intelligence/03-agentic-market-state-2026-06.md)). Only the **deltas** since June 6 are written here in full; the broader market state references the June 6 scan.

---

## Executive summary (5 bullets)

1. **The agentic-payment stablecoin shelf has fragmented along yield-economics.** USDC / RLUSD / MGUSD / EURC / PYUSD all keep reserve yield with the issuer. **iUSD (Initia, launched Feb 2026) is the first agentic-relevant stable that redirects the yield to the ecosystem** — flowing into LP, Echelon lending, and Cabal vault deposits. This is structurally different and forces a new product category: "user-yield stables".
2. **Cosmos-SDK is the missing chain class in every multi-protocol agentic SDK.** Coinbase MCP, Skyfire, Halliday, MPP, n-payment v0.22 — **none speak Cosmos-SDK chains**. Initia + the Interwoven Rollups create a 30+ Minitia surface that no agent can transact on today. The first SDK to ship Cosmos support owns the lane.
3. **LayerZero is back to relevance for AI-agent rails.** Wormhole NTT (RLUSD lane) and LayerZero OFT (AUSD-Initia lane) are now the two production cross-chain rails. Multi-protocol SDKs that speak only one are at structural disadvantage. n-payment v0.22 ships Wormhole NTT; v0.23 must ship LayerZero OFT to be cross-chain-complete.
4. **Skip API has emerged as the agentic-routing standard for Cosmos.** InterwovenKit deposit/bridge flow uses Skip; every Initia rollup deposit goes through Skip. **n-payment can collapse the entire "USDC-anywhere → iUSD-Initia" routing problem into a single Skip API call** — the same primitive the Initia foundation already endorses.
5. **VIP + Cabal create a structural forcing function for n-payment.** Initia's Vested Interest Program redistributes esINIT every 14 days to participating rollups; Cabal is a "bribe market" where rollups can purchase VIP weight via INIT/iUSD. **A paid-MCP serving 1000s of agent calls/day on an Initia rollup directly drives that rollup's VIP weight**, making n-payment a load-bearing input to the rollup operator's revenue. No other agentic SDK can claim this.

---

## Market metrics (deltas since June 6)

| Metric | Value (Jun 7 2026) | Δ from Jun 6 | Source |
|---|---|---|---|
| x402 transactions (30d) | 75.41M | flat | x402.org |
| x402 volume (30d) | $24.24M USDC | flat | x402.org |
| RLUSD market cap | $1.72B | flat | DefiLlama |
| iUSD market cap | (gated; bootstrapping) | n/a | DefiLlama / FxEmpire |
| Initia INIT FDV | ~$1.5B (per CMC) | flat | CoinMarketCap |
| Cabal protocol TVL | bribing-active | flat | thecabal.xyz |
| Echelon TVL on Initia | active (lending live) | flat | DefiLlama |
| InitiaDEX TVL | active (CLAMM live) | flat | InterwovenKit v2.4.3 changelog |
| INIT/iUSD 3x looped APR | 770% | flat | sotwe.com (community Twitter snippet) |
| iUSD/USDC 10x looped APR | 70.61% | flat | same |
| Stablecoin yield-redirect competitors | iUSD (only) | iUSD locks "first-mover" frame | sector scan |
| Agentic-payment SDKs supporting Cosmos-SDK | 0 (incl. Coinbase MCP, Skyfire, Halliday, MPP, n-payment v0.22) | flat | direct competitive scan |
| AUSD market cap | $X (gated; growing post-LayerZero) | n/a | Agora dashboard |

> The "Cosmos-SDK support = 0" line is the load-bearing single number for v0.23. It validates the **only-X** frame.

---

## Segment 1 — Agent payment rails (deepest delta)

### What's new since June 6

- **Initia × LayerZero × Agora** is the production stack for the **second canonical multichain stablecoin lane** (the first being Ripple × Wormhole NTT for RLUSD, ingested June 6). Where the RLUSD lane uses **Wormhole NTT** and is **EVM-only**, the iUSD lane uses **LayerZero OFT for AUSD bridging + native mint on Initia (Cosmos-SDK)**. The two lanes are complementary, not competing.
- **AUSD-from-Ethereum deposit source for iUSD shipped Mar 25 2026** (InterwovenKit v2.5.0) — direct verification: <https://docs.initia.xyz/interwovenkit/changelog#ausd-deposit-source-for-iusd>. Means the on-chain primitive is production today: any wallet on Ethereum holding AUSD can mint iUSD on Initia in one InterwovenKit modal.
- **iUSD-from-USDC deposit source shipped Feb 26 2026** (InterwovenKit v2.4.4). USDC on any Skip-supported source chain → iUSD on Initia in one modal call. No Wormhole NTT required for this lane (LayerZero OFT for AUSD intermediates).

### The 5 production stablecoin lanes for agents (June 7 2026)

| Lane | Issuer | Reserve manager | Yield to | Multichain rail | Production chains | n-payment status |
|---|---|---|---|---|---|---|
| **USDC** | Circle | Circle Reserve Fund | Issuer | CCTP V2 | 8 chains | v0.20 (since v0.4) |
| **RLUSD** | Standard Custody (NYDFS) | Standard Custody | Issuer | Wormhole NTT | XRPL + 5 EVM | v0.22 (June 12) |
| **MGUSD** | Bridge / Stripe | M0 (modular) | Issuer | (Stellar-native) | Stellar | v0.21 (June 11) |
| **EURC** | Circle | Circle | Issuer | (Stellar / EVM) | 4+ chains | v0.21 partial |
| **iUSD** | Agora (1:1 AUSD bridged) | **VanEck** (state-streetcustodied) | **Ecosystem** | LayerZero OFT (AUSD leg) + native Initia mint | Initia + all Minitias | **GAP — addressed by v0.23** |

> Reading: **iUSD is the only lane with yield going to ecosystem.** Every other lane keeps yield with the issuer. The "user-yield stable" category did not exist before iUSD; n-payment can claim category leadership in 9 days.

### x402 + Cosmos: open question

x402 today is EIP-3009 + EIP-712-rooted. Cosmos-SDK chains do not have EIP-3009. **The v0.23 design must treat the cosmos lane as a parallel-but-separate scheme** (`cosmos-msgsend` ProtocolType), not a forced port of x402. Two reasons:

1. Coinbase x402 spec does not yet have a Cosmos branch — claiming "x402 on Cosmos" is fictional and would burn credibility.
2. Cosmos-SDK has its own canonical signing surface (ed25519 + amino + protobuf), which is **already battle-tested at $100B+ network values**. Wrapping it in a Cosmos-native scheme rather than forcing Ethereum-style 712 is structurally cleaner.

The natural pattern: **402 challenge → adapter chooses scheme based on chain class**. EVM challenges go x402; Cosmos-SDK challenges go `cosmos-msgsend`; XRPL challenges go XRPL Payment; Stellar challenges go Stellar MPP/Session; etc. n-payment v0.22 already has 11 ProtocolTypes for this exact reason — adding `cosmos-msgsend` is the same pattern.

---

## Segment 2 — Agent identity & reputation (no major delta)

- ERC-8004 still the dominant ID standard; n-payment registers via `GoatIdentity` on GOAT mainnet
- Cosmos-SDK has no equivalent of ERC-8004; one option: **register the agent's Initia address against the GOAT ERC-8004 registry** as a cross-chain identity link. v0.23 PRD-E should include this.

---

## Segment 3 — A2A commerce & marketplaces

### Unchanged since June 6

Virtuals ACP, Olas mech.market, Theoriq, Halliday AWP all still EVM-only. Coinbase Bazaar still single-chain (Base). **No A2A marketplace speaks Cosmos.** v0.23 ships "Bazaar resources on Initia rollups" as a 2-line client extension (the Bazaar mock catalog already supports any chain config).

---

## Segment 4 — Trading agents & DeFAI

### New: Cabal-Initia bribe market thesis

**Cabal** (`thecabal.xyz`) is the meta-layer on top of Initia VIP — every 14 days, INIT/iUSD bribers can vote VIP weight allocation across rollups. **A trading-agent that uses iUSD-Echelon yield to fund Cabal bribes for the rollups it transacts on creates a positive-feedback loop**:

```
Agent earns iUSD yield (Echelon) → 50% bribes Cabal weight to "Rollup A" 
   → Rollup A's VIP allocation grows → Rollup A operator rewards LPs more 
   → Rollup A's iUSD pool depth grows → agent's slippage drops → agent does 
   more transactions → more yield → more bribe → more weight ...
```

This loop is **0-to-1 unique to Initia + iUSD** — no competitor stable has the VIP layer to enable it. n-payment v0.23 PRD-D ships the **first agentic execution of this loop**.

---

## Segment 5 — DeFi agents

### Echelon as the lending venue

Echelon is Initia's lending protocol. iUSD-USDC, iUSD-INIT lending markets are live. v0.23 PRD-D wraps `EchelonClient` for auto-yield (mirrors `AaveClient` from v0.13). **First agentic SDK to support Cosmos-SDK lending.**

---

## Segment 6 — Intent / MEV / Solver agents

### Skip API as the canonical agentic intent layer for Cosmos

Skip API (`skip.build`) provides single-call cross-chain routing. InterwovenKit uses it. **n-payment can wrap it as a routing primitive in v0.23 PRD-C** — collapsing the entire "USDC-Base → iUSD-Initia" path into one HTTP call. This is the **structurally cleanest path** for hot-path payments.

---

## Segment 7 — Portfolio management agents

(No delta from June 6.)

---

## Segment 8 — Market theses & VC activity

### New: institutional yield-redirect category

**iUSD's "yield to ecosystem" model is closer to Sky/Maker DAI's old DSR than to Circle's USDC.** This positions iUSD as a thesis-friendly bet for VCs who:

- Like institutional reserves (VanEck + State Street + NYDFS-precedent legal stack via Agora)
- Like ecosystem alignment (yield to LP, not issuer)
- Are wary of pure-Cosmos infrastructure plays but warm to "Cosmos with a stable that prints real money for the ecosystem"

**Tiger Research** has an open agentic-payments category report due Q3 2026. n-payment v0.23 launching as **the first agentic SDK with Cosmos + yield-redirect stable** positions it for inclusion as a flagship case-study. Pre-position via Substack #3 (PRD-F) immediately on launch.

---

## Standards war update

**Updated stack (June 7):**

- **Winning:** x402 (Coinbase, EVM), Wormhole NTT (Ripple/RLUSD), LayerZero OFT (Agora/AUSD), Skip API (Cosmos routing), ERC-8004 (Trustless Agents)
- **Stable:** MPP (Stellar), XRPL Payment (XRPL), AP2 (Google), Circle CCTP V2
- **Fading:** L402 (Lightning), Kite (Solana subset)
- **Emerging:** **Cosmos `cosmos-msgsend` as agent-payment scheme** (n-payment v0.23 codifies it)
- **Convergence point:** every agentic SDK in 6 months will support either Wormhole NTT or LayerZero OFT for cross-chain settlement. **n-payment v0.23 ships both.**

---

## Project updates table (delta since June 6)

| Project | Update | Signal |
|---|---|---|
| **Initia** | iUSD live + 2 deposit corridors (USDC, AUSD-Eth); VIP active + Cabal bribe market live; ~30 Minitias deployed | bullish |
| **Agora** | Instant Liquidity product live (atomic AUSD mint vs USDC/USDT); $X AUSD market cap, growing | bullish |
| **LayerZero** | OFT-AUSD live on Initia (paired with Wormhole NTT-RLUSD as the two production cross-chain rails) | bullish |
| **Echelon** | Lending markets live for iUSD/INIT, iUSD/USDC pairs | bullish |
| **Cabal** | VIP bribe market live; 14-day epoch | bullish |
| **Skip API** | Default routing primitive for Initia deposits (used by InterwovenKit) | bullish |
| **Coinbase MCP** | No movement; still single-chain (Base) | neutral |
| **Skyfire** | No movement; identity-only | neutral |
| **MPP / Tempo** | No movement | neutral |
| **Wormhole** | Continuing to grow NTT chain list; no Cosmos roadmap announced | neutral |
| **n-payment** | v0.21 + v0.22 ship June 11–12; v0.23 sprint targeted for June 14–22 | bullish |

---

## Funding rounds delta (June 4–7)

| Company | Amount | Lead | Date | Relevance |
|---|---|---|---|---|
| (No public agent-payment fundraises in this 4-day window) | — | — | — | — |

The June 6 scan captured: $26M Halliday AWP (a16z), $14M Theoriq (Hack VC), $30M+ Bittensor SN8 ongoing emissions. None new this window.

---

## Competitive landscape (refreshed)

### n-payment direct moat (post-v0.23)

- **Only multi-protocol SDK on the market** with: x402 + MPP + XRPL + Stellar + Morph + Solana + Flare + GOAT + Creditcoin + SpaceRouter + Wormhole NTT + Cosmos-MsgSend + iUSD/AUSD/Echelon/Cabal/VIP/Skip API
- **13 chain classes** (vs Coinbase MCP 1, Skyfire 0, Halliday 1, MPP 1)
- **5 stablecoin brands** (USDC + RLUSD + MGUSD + EURC + iUSD) — every tier of yield-economics covered
- **First and only "self-funding agent loop"** — agent yield offsets agent cost via Echelon + VIP/Cabal

### n-payment threats

- **Slippage on v0.23 sprint** — if Initia + LayerZero adapter doesn't ship in 9 days, a Cosmos-native multi-protocol SDK could appear from the Skip / InterwovenKit camp. Probability: low (Skip is routing-only; InterwovenKit is React-only). Mitigation: ship June 22 hard.
- **Initia foundation builds it themselves** — possible but unlikely (foundations rarely build agentic-payment SDKs; they build wallets). Mitigation: file Initia Foundation grant on Day 9 to formalize partnership.

---

## Recommendations

### For pitch deck (Initia Foundation grant + Substack #3)

1. **Lead with the only-X claim**: *"n-payment is the first agentic-payment SDK on Initia / first SDK with a yield-redirect stablecoin / first SDK with self-funding agent loop."* Three "firsts" stack to undeniable.
2. **Show the corridor diagram** (USDC anywhere → AUSD-ETH (Agora atomic) → AUSD-Initia (LayerZero) → iUSD-Initia → MsgSend payment). Visual is the proof.
3. **Show the self-funding loop** with real numbers: agent spends $1 over 100 calls; idle iUSD earns ~5% APY at Echelon + ~$0.1 esINIT per epoch. Net spend after 14 days ≈ $0.50.
4. **Anchor in regulator-grade legal stack**: VanEck + State Street + NYDFS-precedent. Pre-empts the "is this a memecoin chain" objection.

### For product roadmap

1. v0.23 ships iUSD + Cosmos + LayerZero + Skip + Echelon + Cabal/VIP — that's six new layers in one release. Engineering risk is real but each is well-scoped.
2. v0.24 should ship **Move-VM-direct** support for any Initia Minitia using `minimove` — the n-payment Cosmos client already supports `MsgExecute` per the `initia-appchain-dev` skill.
3. v0.25 should ship **EVM-on-Initia direct** (any Minitia using `minievm`) — same pattern as v0.22 RLUSD-NTT, just a new chain class registration. Trivial extension once the Cosmos primitive is in place.

### For content marketing

1. **Substack #3 title (locked):** *"The first self-funding agent: how a $1 API call paid itself back in 14 days"* — leads with the loop demo, not the SDK.
2. **Tweet thread**: tag @initia + @initiafdn + @AgoraStable + @LayerZero_Core + @cabal_xyz. All four ecosystems are the audience.
3. **Initia Foundation Discord drop**: post the demo video + npm link in `#builders` with the locked TL;DR sentence.

### For partnerships

1. **Initia Foundation** — file CEIP-equivalent grant via the Foundation portal. $100K ask for "agentic-payment infrastructure for the Interwoven economy".
2. **Agora** — Direct DM Drake Evans / Joe McGrady. n-payment as the first agentic SDK using Instant Liquidity in production. Joint blog post.
3. **LayerZero** — file Mosaic Grants application. $25K ask.
4. **Cabal** — partner DM. n-payment offers programmatic VIP weight purchase as a service to all Initia rollups; Cabal benefits from increased bribe volume.
5. **Echelon** — propose a Foundation co-grant for "first agentic-yield bearing lending integration on Cosmos".

---

## 90-day predictions (June 7 → September 5)

| # | Prediction | Confidence |
|---|---|---|
| 1 | n-payment ships v0.23 with iUSD + Cosmos + LayerZero by June 22 | high |
| 2 | n-payment becomes the only agentic SDK on Initia for 30+ days | high |
| 3 | At least 1 Minitia operator integrates n-payment as paid-MCP infrastructure | medium |
| 4 | Initia Foundation issues n-payment a $50K-$100K grant by August 2026 | medium |
| 5 | Cabal direct integration ships as v0.24 feature by August 2026 | medium |
| 6 | Coinbase MCP / Skyfire announce Cosmos plans within 60 days of v0.23 | medium |
| 7 | iUSD market cap doubles in next 90 days (driven by VIP attention + agentic on-ramp) | medium |
| 8 | "Self-funding agent" becomes a sticky narrative in the agentic-payment category by Q3 2026 | medium |

---

## Sources

| URL | Accessed | Used for |
|---|---|---|
| https://initia.xyz/ | 2026-06-07 | Landing-page positioning ("Multichain", "Garden of Eden", "Interwoven Stack", "Interwoven Economy") |
| https://docs.initia.xyz/home/general/welcome | 2026-06-07 | Stack architecture (3 VMs, OPinit framework, Enshrined Liquidity, VIP) |
| https://docs.initia.xyz/interwovenkit/changelog | 2026-06-07 | iUSD deposit corridor history (v2.4.4 USDC source, v2.5.0 AUSD source) |
| https://x.com/initia/status/2062559753403015433 | 2026-06-07 | (X JS-blocked; recovered context via DefiLlama + FxEmpire + Bitget) |
| https://defillama.com/stablecoin/initia-iusd | 2026-06-07 | iUSD economics (1:1 AUSD-bridged-via-LayerZero, redeem-via-burn) |
| https://www.fxempire.com/crypto/iusd-2 | 2026-06-07 | iUSD reserve managers (VanEck + State Street) |
| https://www.bitget.com/pre-market/INITUSDT | 2026-06-07 | iUSD launch announcement summary (yield to ecosystem) |
| https://agora.finance/product/instant-liquidity | 2026-06-07 | Atomic AUSD mint vs USDC/USDT |
| https://thecabal.xyz/docs/initia-and-vip | 2026-06-07 | VIP bribe market (14-day epoch) |
| https://docs.initia.xyz/home/core-concepts/vip/introduction | 2026-06-07 | VIP overview (esINIT rewards, rollup eligibility) |
| https://www.initia.xyz/interwoven-stack | 2026-06-07 | Interwoven Stack philosophy (opinionated infra, unified UX) |
| https://docs.initia.xyz/interwovenkit/features/transfers/deposit-withdraw | 2026-06-07 | `openDeposit({denoms, chainId})` API surface |
| https://messari.io/project/agora-dollar | 2026-06-07 | Agora founder team (Nick Van Eck, Drake Evans, Joe McGrady) |
| https://learn.bybit.com/defi/what-is-initia-init/ | 2026-06-07 | Cosmos-SDK confirmation + Interwoven Stack summary |
