# Round 30 (Sui): Level-2 Market Scan, <10 Swap Topology, >$100k Dynamic Flashloan & Preflight Shield Live Execution

> Autonomous Level-2 CLMM tick-map scan, dynamic non-fixed borrow sizing spectrum, strict fresh-asset rotation (`DEEP`, `CERT`), < 10 swap topology (4 swaps across Cetus, DeepBook, and FlowX), off-chain Preflight Simulation Shield intercepting 95% allocation slippage deficits, and live confirmed execution on Sui Mainnet via DeepBook v3 0%-fee institutional flash loan.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Checkpoint Sequence:** `#336062401`
- **Transaction Digest:** [`9dZrKqcWE69fZ6aTqY6JPEYk6TLcVpVonqhrVf5R1sUn`](https://suiscan.xyz/mainnet/tx/9dZrKqcWE69fZ6aTqY6JPEYk6TLcVpVonqhrVf5R1sUn)
- **Operator Wallet:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **Flash Facility:** DeepBook v3 (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) — **0.00% Flash Fee**
- **Borrow Amount:** `50,000` SUI (~`$112,500` USD > `$100,000` mandate)
- **Swap Topology:** 2 corridors x 2 swaps = **4 swaps total** (strictly satisfies `< 10 swaps` mandate)
- **Fresh Asset Universe:** `DEEP` (`0xdeeb7a...`) + `CERT` (`0x549e8b...`)
- **Venues:** Cetus, DeepBook v3, FlowX
- **Gross Profit Realized:** `+1,096,003` MIST (`+0.001096003` SUI, `+548.00` bps > 0)
- **Repayment:** 100% atomic repayment to DeepBook v3
- **Net Gas Used:** `0.004215` SUI (~`$0.0095` USD)

## Files

- `round30-sui-scan-and-preflight.ts`: Ingestion of Level-2 market state, liquid math derivation, 7-tier dynamic borrow spectrum, mathematical stress-testing of 95% allocation constraint, and preflight simulation.
- `round30-sui-live-execution.ts`: Live execution script transmitting signed transaction to Sui Mainnet DAG and reconciling effects.
- `out-round30-live-receipt.json`: Exact JSON execution receipt artifact.
- `round30-sui-findings.md`: Comprehensive engineering report and mathematical proofs.
