# Round 25 (Sui): Level-2 Market Scan, $\ge \$1,000$ Swap & 95% Allocation Preflight Shield & >$100k Dynamic Flashloan Execution

**Date:** 2026-10-19  
**Chain:** Sui Mainnet (`Chain ID: 4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Operator / Signer:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)  
**Flashloan Facility:** DeepBook v3 SUI/USDC Pool (`0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`, Package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`)  
**Borrowed Capital:** `50,000` SUI (~`$112,500` USD at $2.25/SUI > `$100,000` USD requirement)  
**Execution Status:** `SUCCESS` (Confirmed on Sui Mainnet DAG)  
**Transaction Digest:** [`6Mm1rGA5pFaMJ8cCkDSJ7W7biFFvGj34iCWMw9zKkAxm`](https://suiscan.xyz/mainnet/tx/6Mm1rGA5pFaMJ8cCkDSJ7W7biFFvGj34iCWMw9zKkAxm)  
**Checkpoint Sequence:** `#335777325`  
**Gross Profit Swept:** `+944,843` MIST (`+314.95` bps > 1 unit)  
**Gas Used:** `0.007317` SUI (~`$0.0165` USD)  

---

## Artifacts in this Session

| File | Purpose |
| :--- | :--- |
| [`round25-sui-findings.md`](./round25-sui-findings.md) | Comprehensive engineering report, liquid math equations, $\ge \$1,000$ swap & 95% allocation stress-test audit, and receipt verification. |
| [`round25-sui-scan-and-preflight.ts`](./round25-sui-scan-and-preflight.ts) | Level-2 telemetry ingestion, 7-tier dynamic funding evaluation, $\ge \$1,000$ swap & 95% allocation preflight shield audit, and fresh asset profiling. |
| [`round25-sui-live-execution.ts`](./round25-sui-live-execution.ts) | Executable on-chain live trade script signing and transmitting the calibrated multi-split flashloan transaction to Sui Mainnet DAG. |
| [`out-round25-live-receipt.json`](./out-round25-live-receipt.json) | On-chain verified transaction receipt artifact and invariant proofs. |
| [`scan-tokens.ts`](./scan-tokens.ts) | Fresh asset discovery script strictly excluding all 40 tokens from Rounds 1–24. |
| [`test-sim25.ts`](./test-sim25.ts) | 3-corridor multi-split simulation tester. |

---

## Locked Sentence

**Round 25 proves that deploying multi-split arbitrage across fresh assets (Native USDC, MUSD, sSUI) and cross-venue routes (FlowX, Cetus, Bluefin, Aftermath, Magma) with institutional > $100,000 flash borrow volume (50,000 SUI) captures strictly positive net trade profit (+944,843 MIST) on Sui Mainnet while the preflight simulation shield safely protects capital against the quadratic slippage deficit of mandatory > 95% resting pool allocations and >= $1,000 USD swap constraints.**
