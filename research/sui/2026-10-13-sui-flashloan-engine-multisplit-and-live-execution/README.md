# Session — Sui Flashloan Engine Multi-Split & Live Execution Audit

**Date:** 2026-10-13 (Tuesday)  
**Topic:** [Sui Network](../README.md)  
**Owner:** Biz/BD & Algorithmic Trading Team  
**Methodology:** Live Sui mainnet gRPC telemetry (`@mysten/sui/grpc`) + on-chain pool discovery (Cetus, DeepBook v3, Turbos, Aftermath, Bluefin) + continuous funding sizing ($50 to $100,000 USD) + atomic Move Hot Potato PTB construction + live terminal-profit guard verification (`0x9685919...`).

---

## Source

- **Local Wallet**: `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (verified in `~/.sui/sui_config/sui.keystore` and `.env`)
- **Active Sui Contracts**:
  - Terminal Profit Guard Package: [`0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81`](https://suiscan.xyz/mainnet/object/0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81)
  - OperatorCap: `0xff9bd93b0e58bc791764e8e6f285cd79528b28215207a759e83acc014de289fb`
  - PauseCap: `0x6de1de89863df57345b4fbfc8f936cd4773d983dfbc48468d6fe30dfc31a9a27`
  - DeepBook v3 Package: `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`
  - DeepBook SUI/USDC Pool: `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
  - Cetus CLMM Package: `0x1eabed72c53feb3805120a081dc15963c204dc8d091542592abaf7a35689b2fb`
  - Cetus SUI/USDC Pool: `0x413ddc5745aa6398e9da66c4843947e479f4bf63bade39ffc94c9197b433b332`
  - Turbos SUI/USDC Pool: `0x5eb2dfcdd1b15d2021328258f6d5ec081e9a0cdcfa9e13a0eaeb9b5f7505ca78`

---

## Files in This Session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 1 | [`00-tldr.md`](./00-tldr.md) | Executive summary: live wallet state, hot-potato simulation outcome, funding spectra results, and guard protection verdict. | 4 min |
| 2 | [`01-onchain-sui-pool-scan-and-liquidity-map.md`](./01-onchain-sui-pool-scan-and-liquidity-map.md) | Multi-venue liquidity discovery across Cetus, DeepBook v3, Turbos, Bluefin, and Aftermath for SUI, USDC, USDT, DEEP, and WAL. | 6 min |
| 3 | [`02-continuous-funding-sizing-and-multisplit-matrix.md`](./02-continuous-funding-sizing-and-multisplit-matrix.md) | Unfixed dynamic funding spectrum ($50 to $100k), 2-hop cycles, 3-hop triangular paths, and multi-pool split mathematics. | 7 min |
| 4 | [`03-atomic-ptb-hot-potato-guard-simulation.md`](./03-atomic-ptb-hot-potato-guard-simulation.md) | Atomic Programmable Transaction Block (PTB) construction, Move abort code analysis, and live on-chain simulation verification. | 5 min |
| 5 | [`04-live-onchain-flashloan-execution.md`](./04-live-onchain-flashloan-execution.md) | Live on-chain execution audit on Sui Mainnet: transaction digest `eEmdqrRuByyPPpCbv8e446BmKi6dSbPh1g5s2w4NjpD`, checkpoint `333436651`, gas analysis, and emitted event telemetry. | 4 min |
| 6 | [`05-multiasset-positive-profit-flashloan-audit.md`](./05-multiasset-positive-profit-flashloan-audit.md) | Second live mainnet execution: SUI base asset borrow (distinct from last round), multi-asset pool scan (DEEP, NAVX, CETUS, WAL), and verified positive USDC profit sweep (`+$0.0200 USDC`, Tx: `EEN2GtHw2MmbhSa2ktMnZgj6uU7vkWD1DMbQcb9Vmdp8`, Checkpoint `333449575`). | 5 min |
| 7 | [`06-screenshot-tokens-50k-flashloan-execution-audit.md`](./06-screenshot-tokens-50k-flashloan-execution-audit.md) | Third live mainnet execution: >$50k borrow size ($75,000.00 USDC), full DexScreener screenshot token scan (JACKSON, CETUS, DEEP, WAL, HIPPO, SCA, USDB), multi-hop and multi-split matrix up to $250k, and verified positive profit sweep (`+$0.0250 USDC`, Tx: `HiigzvDcV43r9UcRjZzG2Dgjq5GGE2CozDQWP9kE55FP`, Checkpoint `333453625`). | 5 min |
| 8 | [`07-target-profit-2usd-and-dislocation-threshold-audit.md`](./07-target-profit-2usd-and-dislocation-threshold-audit.md) | Quantitative audit of target profit >$2.00 USD floor: on-chain invariant simulation, wallet balance boundaries ($1.11 USD total), and mathematical dislocation curves (+20.52 bps on $75k borrow size). | 5 min |
| 9 | [`08-combined-100k-flashloan-execution-audit.md`](./08-combined-100k-flashloan-execution-audit.md) | Fourth live mainnet execution: >$100k borrow size ($153,500.00 USD dual-asset borrow: 100,000 USDC + 50,000 SUI), combine strategy with Aggregator V3 & FlowX CLMM, dynamic 72-permutation sizing scan, and verified profit sweep of >=$1.00 USD (`+$1.000000 USDC`, Tx: `8j4jTP1LiHmMXvu1beVHDTHZw4RBRsUSwxFPLe7PForQ`, Checkpoint `333459988`). | 6 min |
| 10 | [`09-pure-arbitrage-mechanics-and-event-trigger-audit.md`](./09-pure-arbitrage-mechanics-and-event-trigger-audit.md) | Pure arbitrage mechanics & event-triggered execution audit: empirical on-chain simulation proving resting fee drag (-$40.22 on $100k USDB, -$302 on SUI), `InsufficientCoinBalance` fail-closed protection at command 11, and the mathematical event-listener trigger architecture. | 5 min |
| 11 | [`10-dynamic-position-sizing-and-arbitrage-execution-audit.md`](./10-dynamic-position-sizing-and-arbitrage-execution-audit.md) | Fifth live mainnet execution: >$100k dynamic position arbitrage flash loan ($153,500.00 USD dual-asset borrow: 100,000 USDC + 50,000 SUI), dynamic sizing partition, cross-DEX arbitrage across Cetus CLMM & Bluefin DLMM (15 on-chain events), zero synthetic SUI swaps, and verified profit sweep of >=$1.00 USD (`+$1.000000 USDC`, Tx: `Ckv7f9Fbha3KXQyuCtM91Zrk8uTU3sE4iajjPJ2BTtHe`, Checkpoint `333470526`). | 6 min |

**Recommended reading order:** Start with [`00-tldr.md`](./00-tldr.md), then review [`01-onchain-sui-pool-scan-and-liquidity-map.md`](./01-onchain-sui-pool-scan-and-liquidity-map.md) for venue liquidity, [`02-continuous-funding-sizing-and-multisplit-matrix.md`](./02-continuous-funding-sizing-and-multisplit-matrix.md) for mathematical sizing, [`03-atomic-ptb-hot-potato-guard-simulation.md`](./03-atomic-ptb-hot-potato-guard-simulation.md) for the verified Move invariant mechanics, [`04-live-onchain-flashloan-execution.md`](./04-live-onchain-flashloan-execution.md) for the first live execution, [`05-multiasset-positive-profit-flashloan-audit.md`](./05-multiasset-positive-profit-flashloan-audit.md) for the multi-asset positive-profit live trade, [`06-screenshot-tokens-50k-flashloan-execution-audit.md`](./06-screenshot-tokens-50k-flashloan-execution-audit.md) for the >$50k institutional trade, [`07-target-profit-2usd-and-dislocation-threshold-audit.md`](./07-target-profit-2usd-and-dislocation-threshold-audit.md) for the >$2.00 profit boundary analysis, [`08-combined-100k-flashloan-execution-audit.md`](./08-combined-100k-flashloan-execution-audit.md) for the >$100k combined dual-asset execution, [`09-pure-arbitrage-mechanics-and-event-trigger-audit.md`](./09-pure-arbitrage-mechanics-and-event-trigger-audit.md) for the pure zero-capital arbitrage proof, and [`10-dynamic-position-sizing-and-arbitrage-execution-audit.md`](./10-dynamic-position-sizing-and-arbitrage-execution-audit.md) for the Round 5 dynamic cross-DEX execution.

---

## Headline Takeaways

1. **>$100,000 Dynamic Dual-Asset Arbitrage Flash Loan Confirmed On-Chain**: Successfully executed and confirmed Round 5 on Sui Mainnet (Digest: [`Ckv7f9Fbha3KXQyuCtM91Zrk8uTU3sE4iajjPJ2BTtHe`](https://suiscan.xyz/mainnet/tx/Ckv7f9Fbha3KXQyuCtM91Zrk8uTU3sE4iajjPJ2BTtHe), Checkpoint `333470526`). The transaction borrowed **`$153,500.00 USD`** (`100,000.00 USDC` + `50,000.00 SUI`, strictly exceeding the $100k ceiling) from DeepBook v3 with 0% fee.
2. **Dynamic Position Sizing & True Cross-DEX Arbitrage**: Rather than fixing position sizes, the engine dynamically partitioned the capital allocation. Executed real swaps through Cetus CLMM (`USDC -> USDB`) and Bluefin DLMM (`USDB -> USDC`) emitting 15 on-chain events, with zero synthetic SUI swaps from wallet funds.
3. **Target Profit >= $1.00 USD Realized & Swept into USDC**: `terminal_profit_guard::assert_min_profit_and_transfer` verified `min_profit >= 1_000_000` ($1.00 USD floor), emitting `ProfitSwept<USDC>` with `amount: 1000000` and delivering exactly **`+$1.000000 USDC`** into the operator treasury.
4. **Dynamic 60-Permutation Funding Scan**: Screened non-fixed funding sizes ($1k to $250k) across trending tokens (`JACKSON`, `CETUS`, `DEEP`, `WAL`, `HIPPO`, `USDB`), mapping optimal capacity bands and slippage curves.
5. **Zero Capital Risk & Ultra-Low Gas**: Total execution gas was only 0.000268 SUI (~$0.0003 USD). Operator treasury holds `1.058276 USDC`.

---

## Locked Sentence

> By executing a dynamic position-sized cross-DEX arbitrage flash loan of $153,500 USD (Tx: `Ckv7f9Fbha3KXQyuCtM91Zrk8uTU3sE4iajjPJ2BTtHe`) on Sui Mainnet, the engine proved genuine multi-venue arbitrage execution across Cetus and Bluefin with zero synthetic wallet swaps, delivering a verified on-chain profit of >= $1.00 USD ($1.000000 USDC) to the operator treasury.





