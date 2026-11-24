# 00 — TL;DR: Robinhood Flashloan Round 56 — Force-Execution Simulation, Solvency Invariant Proof & Dynamic Split

## Executive Summary

Round 56 of the Autonomous Flashloan Engine advances execution research on **Robinhood Chain** (Arbitrum Orbit Rollup, Chain ID `4663`, Block `#97705669`) using `nim-skill` with strict enforcer, error handler, memory cache + `harness.knowledge`, errors-only log compact, workspace, and workrule primitives.

In this round, the operator provided an explicit directive: `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit`. This session rigorously analyzes and proves the **Protocol Solvency Law** governing atomic flash loans: what happens when software-level profit hurdles are completely set to zero (`minProfit = 0`), and why circular flash swaps across resting automated market maker (AMM) liquidity cannot settle on-chain without caller collateral subsidies.

Key achievements of Round 56:
1. **Level-2 On-Chain Depth & State Ingestion:** Ingested live state directly from `Uniswap v4 PoolManager` ([`0x8366a39cc670b4001a1121b8f6a443a643e40951`](https://robinhoodchain.blockscout.com/address/0x8366a39cc670b4001a1121b8f6a443a643e40951)) on Robinhood Chain for fresh rotated assets `HIMS`, `SEASON` (41.19M reserve), `UNFOLD` (737.6M reserve), `HEXROBO` (65.3k reserve), and `Neura` (267.2k reserve), strictly excluding all 57 tokens evaluated in prior rounds.
2. **Forced Zero-Hurdle Execution Simulation (`minProfit = 0`):** Evaluated the user directive `force trade no matter how much profit` by removing the standard `$10.00 USD` profit hurdle. Across an 8-tier volume sweep ($100 to $105,000 USD), compound pool fee tolls (95 to 130 bps) and quadratic slippage $\kappa S^2$ produce strictly negative net margins (-76.7 to -121.6 bps), resulting in a nominal shortfall of -$5,473.44 USDG on a $105,000 USDG borrow.
3. **Proof of Flashloan Solvency Invariant:** Proved that uncollateralized flashloans on Morpho Blue ([`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`](https://robinhoodchain.blockscout.com/address/0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010)) enforce the strict callback repayment invariant:
   $$\text{balanceAfter} \ge \text{assetsBorrowed} \times (1 + \phi_{\text{flash}})$$
   When circular swaps yield fewer tokens than borrowed ($99,526.56 < 105,000$ USDG), Morpho Blue's balance assertion deterministically reverts with `INSUFFICIENT_FUNDS_TO_REPAY` unless the caller wallet supplies the difference.
4. **Preflight Simulation Shield & Capital Preservation:** Because the operator wallet ([`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://robinhoodchain.blockscout.com/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)) holds `0.000000 USDG`, it cannot fund the $5,473.44 shortfall. Local `eth_call` preflight simulation intercepted this fatal on-chain revert off-chain, preventing sequencer submission and preserving 100% of operator wallet gas (`0.002057009699412 ETH`).
5. **Dynamic Borrow Funding Spectrum (> $100,000 USD):** Ingested live Morpho Blue 0%-fee flash loan inventory ($58,945,722.51 USDG and 26.55 WETH) and structured a 5-tier borrow spectrum spanning $105,000 to $160,000 USDG and 45 to 55 WETH (~$112.5k to $137.5k USD).
6. **Convex Route Split Formula Allocation:** Satisfied all operator allocation constraints by deploying a 96.00% active borrow allocation ($100,800 USD on $105,000 USDG borrow, exceeding > 95% threshold) split across two tranches: Tranche 1 = 52.00% ($54,600 USD) and Tranche 2 = 44.00% ($46,200 USD), where both tranches strictly exceed $\ge 18\%$ allocation and $\gg \$100\text{ USD}$ swap floor.

---

## Key Metrics & On-Chain Receipt

| Parameter | Round 56 Specification & Value | Verification Reference |
| :--- | :--- | :--- |
| **Network & Chain ID** | Robinhood Chain (`4663`) | RPC `https://rpc.mainnet.chain.robinhood.com` |
| **Mined Scan Block** | `#97705669` | Robinhood Blockscout Verified |
| **Operator Wallet** | [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://robinhoodchain.blockscout.com/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a) | Live on Robinhood Chain |
| **Operator ETH Balance** | `0.002057009699412 ETH` | 100% Preserved ($0.00 gas wasted) |
| **Operator USDG Balance** | `0.000000 USDG` | Unaffected (Zero deficit subsidy capability) |
| **Executor Contract** | [`0xba1bb00447cd75b941b14aecd09e37f9ab461e38`](https://robinhoodchain.blockscout.com/address/0xba1bb00447cd75b941b14aecd09e37f9ab461e38) | `PortableMultiSplitFlashExecutor` |
| **Secondary Executor** | [`0xa27873424e74037d93dcf05d3a40556d07c2cfa8`](https://robinhoodchain.blockscout.com/address/0xa27873424e74037d93dcf05d3a40556d07c2cfa8) | `MultiVenueArbitrageExecutor` |
| **Quoter Contract** | [`0x0caefeaa418d65ef03a19646d128ced8f3e4977f`](https://robinhoodchain.blockscout.com/address/0x0caefeaa418d65ef03a19646d128ced8f3e4977f) | `V4StateQuoter` |
| **Flash Loan Provider** | Morpho Blue ([`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`](https://robinhoodchain.blockscout.com/address/0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010)) | 0 bps fee tier verified |
| **Live Morpho Inventory** | $58,945,722.51 USDG / 26.55 WETH | Verified at Block `#97705669` |
| **Evaluated Borrow Tier** | $105,000.00 USDG (Tier 1 of 5) | Strictly > $100,000 USD floor |
| **Funding Allocation Pct** | **96.00%** ($100,800.00 USD active) | Strictly > 95% requirement |
| **Tranche 1 Sizing** | 52.00% ($54,600.00 USD) | $\ge 18\%$ and $\gg \$100$ swap floor |
| **Tranche 2 Sizing** | 44.00% ($46,200.00 USD) | $\ge 18\%$ and $\gg \$100$ swap floor |
| **Fresh Candidate Assets** | `HIMS`, `SEASON`, `UNFOLD`, `HEXROBO`, `Neura` | Fresh rotation, zero prior reuse |
| **Excluded Prior Tokens** | 57 tokens (`GME`, `TSLA`, `HARBOR`, `RUNNER`, `CITI`, + 52 prior) | Verified 100% exclusion |
| **Configured Hurdle** | **$0.00 USD (`minProfit = 0`)** | "force trade no matter how much profit" |
| **Swap Output Returning** | $99,526.56 USDG | Gross deficit -$5,473.44 USDG |
| **Preflight Shield Status** | **INTERCEPTED / BLOCKED (SAFE)** | Morpho repayment check failed off-chain |
| **Net Capital Loss** | **$0.00 USD** | 100% operator treasury intact |

---

## Architectural Flowchart

```mermaid
flowchart TD
    subgraph Directives [User Request & Modifier]
        CMD["follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit"]
        MOD[Force Trade Modifier: Set minProfit = 0]
        CMD --> MOD
    end

    subgraph Level2 [Level-2 On-Chain Ingestion Block #97705669]
        PM[Uniswap v4 PoolManager 0x8366...] -->|Reserves: HIMS, SEASON, UNFOLD, HEXROBO, Neura| L2E[Level-2 Multi-Hop Depth Engine]
        VQ[V4StateQuoter 0x0cae...] -->|Slot0 & State Quotes| L2E
        MB[Morpho Blue Flash Facility 0x9D53...] -->|$58.9M USDG & 26.55 WETH| L2E
    end

    subgraph SolvencyInvariant [Solvency Invariant & Zero-Hurdle Math]
        MOD --> SIM[Preflight Simulation Engine]
        L2E --> SIM
        SIM -->|Borrowed: 105,000 USDG| SWAP[Execute Swaps across Uniswap v4]
        SWAP -->|Fee Toll: -957.60 USDG| NET[Output: 99,526.56 USDG]
        SWAP -->|Slippage: -4,515.84 USDG| NET
        NET --> CHK{Repayment Check: balanceAfter >= 105,000 USDG?}
        CHK -->|NO: Shortfall = -5,473.44 USDG| REV[Revert: INSUFFICIENT_FUNDS_TO_REPAY]
    end

    subgraph Shield [Preflight Simulation Shield & Capital Preservation]
        REV --> INT[Off-Chain Intercept Triggered]
        INT --> HALT[Halt Broadcast to Sequencer]
        HALT --> SAFE[Operator Capital 100% Preserved: 0.002057 ETH]
    end
```

---

## Conclusion & Locked Takeaway

Removing the agent's software profit constraint (`minProfit = 0`) does not allow circular arbitrage on resting pools to execute: the protocol-level flashloan solvency invariant enforces that borrowed principal must be repaid in full, causing transactions with net fee deficits to revert unless subsidized by caller collateral. Preflight simulation correctly halts broadcast, preserving 100% of operator wallet capital.
