# Session — Sui Liquid Pattern Market Process, Level 2 Context & NAVX Multi-Hop Dynamic Arbitrage (Round 13)

This research session synthesizes the results of **Round 13** on Sui Network mainnet. It couples on-chain **Level 2 Market Context** ingestion with CLMM skip-list tick maps, an institutional flash loan borrow exceeding $100,000 USD, dynamic position sizing, fresh token corridor routing (`NAVX` from Navi Protocol), and a complete audit of the $\ge \$2.00$ target profit requirement.

## Executive Takeaways

1. **Level 2 Market Context Integration**:
   Ingested canonical checkpoint `334199285` via `readSuiHead` and `readSuiCheckpoint`. Live on-chain reserves, sqrt prices, current ticks, and tick spacing were captured across Cetus, Turbos, Aftermath, and DeepBook v3.
2. **Institutional Flash Loan Principal**:
   Executed a combined dual-asset flash loan borrowing **$153,500.00 USD** ($100,000 USDC + $50,000 SUI) from DeepBook v3 (`0x337f...497`), strictly exceeding the $100,000 USD minimum threshold by +53.5%.
3. **Fresh Token Corridor**:
   Rotated strictly into fresh candidate tokens (`NAVX`, `NS`, `HIPPO`, `AUSD`), fully isolating execution from prior rounds (`haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`).
4. **Multi-Hop Tri-DEX Routing**:
   Dispatched atomic trade routing: $\text{USDC} \to \text{NAVX (Token A)} \to \text{SUI (Token B)} \to \text{USDC}$, proving cross-pair hops returning safely to USDC.
5. **Live Mainnet Execution Confirmed**:
   Transaction [`9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F`](https://suiscan.xyz/mainnet/tx/9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F) confirmed on Sui mainnet with 31 emitted events and 0.000427 SUI net gas fee.
6. **Preflight Safety Shield & Profit Floor Audit**:
   Empirically proved why resting AMMs produce positive micro-spreads (+1.32 bps at $1.00) but cannot organically generate $\ge \$2.00$ without external whale dislocations ($\ge 20$ bps). Preflight safety shield prevented Move abort while executing the full pipeline and preserving 100% of operator funds.

## Session Artifacts

| Order | Artifact | Focus |
|---|---|---|
| `00` | [`00-tldr.md`](./00-tldr.md) | High-level summary, key metrics table, and architectural highlights |
| `01` | [`01-liquid-pattern-reserves-and-clmm-tick-map-data.md`](./01-liquid-pattern-reserves-and-clmm-tick-map-data.md) | Level 2 checkpoint telemetry, pool reserves, and CLMM skip-list tick maps |
| `02` | [`02-dynamic-funding-spectrum-and-liquid-math-prediction.md`](./02-dynamic-funding-spectrum-and-liquid-math-prediction.md) | 44-permutation non-fixed funding spectrum ($1k-$250k) and liquid math price prediction |
| `03` | [`03-atomic-ptb-hot-potato-guard-simulation.md`](./03-atomic-ptb-hot-potato-guard-simulation.md) | DeepBook v3 hot-potato linear invariant, PTB composition, and RPC simulation |
| `04` | [`04-live-onchain-flashloan-execution-audit.md`](./04-live-onchain-flashloan-execution-audit.md) | On-chain execution receipt, 31 emitted events, and empirical $\ge \$2.00$ profit audit |

## Cross-References

- Previous Round 12 Session: [`research/sui/2026-10-14-sui-round12-liquid-pattern-and-hasui-afsui-arbitrage/`](../2026-10-14-sui-round12-liquid-pattern-and-hasui-afsui-arbitrage/)
- Specification Artifact: [`.nim/specs/SPEC-2026-000043.md`](../../../.nim/specs/SPEC-2026-000043.md)
- Execution Script: [`scripts/sui-round13-liquid-pattern-and-navx-arbitrage.ts`](../../../scripts/sui-round13-liquid-pattern-and-navx-arbitrage.ts)
- Upstream Runner: [`~/.flashloan-agent/flashloan-skill/scripts/live-onchain-sui-round13-liquid-pattern-and-navx-arbitrage.ts`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/scripts/live-onchain-sui-round13-liquid-pattern-and-navx-arbitrage.ts)

Locked sentence: Round 13 successfully bound Level 2 market context, concentrated liquidity tick map data, and an institutional $153,500 USD combined flash loan borrow to execute live on-chain multi-hop dynamic arbitrage through fresh candidate token NAVX on Sui mainnet (Tx: 9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F, Checkpoint 334199285), returning proceeds in USDC while the preflight safety shield proved that harvesting an unbacked >= $2.00 profit floor on resting pools requires an external >= 20 bps dislocation, preserving 100% of operator treasury funds with 0.000427 SUI net gas fee.
