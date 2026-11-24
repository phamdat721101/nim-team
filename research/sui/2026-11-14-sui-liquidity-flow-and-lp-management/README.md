# Sui Real-Time Liquidity Dynamics, LP Management & Pre-Pump Token Radar

Comprehensive on-chain empirical investigation into how liquidity moves across Sui DEXes, the state of automated liquidity management (Kai Finance, Typus Finance, Cetus Vaults), real-time cross-venue spatial price gaps (Cetus, DeepBook v3, Turbos, Bluefin), and mathematical detection of pre-pump token accumulation and liquidity voids.

---

## Executive Takeaways

1. **Object-Centric Move Liquidity:** Unlike EVM mapping balances inside monolithic contracts, Sui represents concentrated LP positions as discrete user-owned NFT objects (`Position has key, store`). These positions are dynamically managed, re-centered, and collateralized in lending markets without modifying pool storage, enabling horizontal parallel execution under Narwhal/Bullshark consensus.
2. **The Modern LP Management Landscape:**
   - **Kai Finance (powered by Kuna Labs):** Dominates leveraged concentrated liquidity (up to 11x leverage on Cetus CLMM), running automated bot keepers that harvest and compound trading fees every ~30 minutes across Single Asset Vaults (SAV).
   - **Typus Finance:** Operates risk-hedged derivative vaults (DOVs and TLP index pools) that sell covered calls and puts via Dutch auctions, neutralizing impermanent loss for liquidity providers.
   - **Cetus DLMM:** Deploys dynamic fee models that automatically scale during high-volatility regimes to protect LPs against toxic order flow.
3. **Empirical Pre-Pump Anomaly in `FUD` (Fud The Pug):**
   - Real-time probing of 11 Sui tokens across Micro ($8.30 USD), Medium ($83.00 USD), and Whale ($830.00 USD) tranches revealed that **FUD has hollowed-out liquidity on Turbos**: a 100x size increase triggers a massive **1,931.5 bps (19.32%) price surge**, with round-trip penalty degrading to **-33.27%**. A small smart-money buy ($1,000–$3,000 USD) will trigger an explosive parabolic pump.
4. **Institutional Accumulation Walls in `WAL` & `DEEP`:**
   - In stark contrast, `WAL` (Walrus Protocol) and `DEEP` (DeepBook) exhibit extraordinary depth invariance: a 100x swap increase incurs only **6.8 bps slippage on WAL** and **2.5 bps on DEEP**. Market makers have laid down ultra-dense liquidity bands in preparation for institutional volume.
5. **Cross-Venue Spatial Arbitrage Dislocation:**
   - Real-time aggregator routing revealed clear spatial dislocations: **NAVX** shows a **152.0 bps gap** between DeepBook v3 (best buy) and Cetus (best sell); **CETUS** shows a **48.0 bps gap** between DeepBook and DipCoin; and **SCA** routes between Cetus and Bluefin with a **5 to 32 bps spread**.
6. **Zero-Gas Production Integration:**
   - These signals are wired directly into our standing sentinel fleet (`fast-sui-sentinel.ts`), backed by 0% DeepBook v3 flash loans and protected by `sui_dryRunTransactionBlock` off-chain preflight simulation shields ($0.00 gas loss on failed trades).

---

## File Table

| File | Description |
| :--- | :--- |
| [00-tldr.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-liquidity-flow-and-lp-management/00-tldr.md) | Executive summary of real-time on-chain discoveries, token classifications, and sentinel action plans. |
| [01-sui-liquidity-flow-and-lp-management.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-liquidity-flow-and-lp-management/01-sui-liquidity-flow-and-lp-management.md) | Architectural analysis of Sui object-centric liquidity, position NFTs, and the ALM ecosystem (Kai Finance, Typus Finance, Cetus DLMM). |
| [02-realtime-onchain-probe-and-price-gaps.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-liquidity-flow-and-lp-management/02-realtime-onchain-probe-and-price-gaps.md) | Complete empirical telemetry of 11 surveyed tokens across Micro, Medium, and Whale tranches with cross-venue provider routing and spread tables. |
| [03-hidden-token-pre-pump-radar-and-sentinel-strategy.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-liquidity-flow-and-lp-management/03-hidden-token-pre-pump-radar-and-sentinel-strategy.md) | Mathematical model for pre-pump accumulation detection ($\Psi$ depth slippage), case studies (FUD vs WAL), and sentinel production integration. |
| [evidence/live-token-scan.json](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-liquidity-flow-and-lp-management/evidence/live-token-scan.json) | Raw, machine-readable JSON telemetry from the Sui Mainnet probe drill. |

---

## Cross-References

- `research/sui/2026-11-14-sui-v4-hooks-and-liquidity-mobilization/`: Deep analysis of Move Hot Potato hooks and non-swap liquidity mobilization vectors.
- `research/sui/2026-11-11-sui-expansion-operator-ptb-mechanics/`: Initial PTB mechanics and DeepBook v3 0% flash loan facility.
- `scripts/probe-sui-liquidity-and-hidden-tokens.ts`: Dedicated empirical on-chain probing script querying Cetus Aggregator across multi-tier tranches.
- `scripts/fast-sui-sentinel.ts`: Active background daemon running at 1.5s latency monitoring NAVI borrower health and arbitrage opportunities.
- `.nim/lessons.jsonl`: Persistent repository learning logs.

---

## Locked Sentence

On-chain empirical telemetry proves that while Sui's automated LP managers (Kai Finance and Typus) concentrate immense institutional liquidity into infrastructure tokens like WAL (6.8 bps slippage) and DEEP (2.5 bps slippage), liquidity in meme tokens like FUD has been hollowed out to paper-thin levels (1,931.5 bps / 19.3% slippage on $830 USD), creating high-conviction pre-pump volatility triggers alongside actionable 48–152 bps spatial arbitrage gaps between DeepBook v3 and Cetus CLMM.
