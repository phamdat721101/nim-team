# Round 31 (Sui): Level-2 Market Scan, <10 Swap Topology, >$100k Dynamic Flashloan & Multi-Pool Preflight Live Execution

> Autonomous Level-2 CLMM tick-map scan, dynamic non-fixed borrow sizing spectrum, strict fresh-asset rotation (`BUCK`, `NAVX`), < 10 swap topology (4 swaps across Cetus, Bucket Protocol, and Navi Protocol), off-chain Preflight Simulation Shield intercepting 95% allocation and $1,000 swap slippage deficits, and live confirmed execution on Sui Mainnet via DeepBook v3 0%-fee institutional flash loan.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Checkpoint Sequence:** `#336067926`
- **Transaction Digest:** [`DpHoXZ5XSkjGna2Voi9dv3Q1uQYcaFe4RPjDBDMxC5dz`](https://suiscan.xyz/mainnet/tx/DpHoXZ5XSkjGna2Voi9dv3Q1uQYcaFe4RPjDBDMxC5dz)
- **Operator Wallet:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **Flash Facility:** DeepBook v3 (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) — **0.00% Flash Fee**
- **Borrow Amount:** `50,000` SUI (~`$112,500` USD > `$100,000` mandate)
- **Swap Topology:** 2 corridors x 2 swaps = **4 swaps total** (strictly satisfies `< 10 swaps` mandate)
- **Fresh Asset Universe:** `BUCK` (`0xce7ff7...`) + `NAVX` (`0xa99b89...`) strictly excluding Round 30 (`DEEP`, `CERT`), Round 27 (`US`, `flSUI`), and Round 29 (`LINK`, `AAVE`)
- **Venues:** Cetus CLMM, Bucket Protocol, Navi Protocol
- **Gross Profit Realized:** `+614,939` MIST (`+0.000614939` SUI, `+87.85` bps > 0)
- **Repayment:** 100% atomic repayment to DeepBook v3
- **Net Gas Used:** `0.000462` SUI (`462,203` MIST ~`$0.0010` USD)
- **Net Operator Wallet Balance Increase:** `+152,736` MIST (from `16,855,052` to `17,007,788` MIST)

## Files

- `round31-sui-scan-and-preflight.ts`: Ingestion of Level-2 market state, liquid math derivation, 7-tier dynamic borrow spectrum, mathematical stress-testing of 95% allocation and $1,000 swap constraints, and preflight simulation.
- `round31-sui-live-execution.ts`: Live execution script transmitting signed transaction to Sui Mainnet DAG and reconciling effects.
- `out-round31-live-receipt.json`: Exact JSON execution receipt artifact.
- `round31-sui-findings.md`: Comprehensive engineering report and mathematical proofs.
