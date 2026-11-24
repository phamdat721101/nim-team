# 01 — Sui Liquidity Flow Architecture & LP Management Ecosystem

## 1. Object-Centric Liquidity Architecture in Sui Move

To understand how liquidity moves in Sui, one must first contrast Sui Move's **Object-Centric Model** with the EVM's **Monolithic Contract Storage Model**:

| Architectural Dimension | EVM (Solidity) | Sui (Move) |
| :--- | :--- | :--- |
| **Liquidity Representation** | Mappings inside singleton contract storage (`mapping(bytes32 => Position)`) | Independent, strongly-typed **Objects** (`UID`) |
| **Position Ownership** | Contract-controlled internal ledger | User-owned NFT object (`Position has key, store`) |
| **Execution Path** | Sequential contract function calls | Atomic **Programmable Transaction Blocks (PTBs)** |
| **Cross-Pool Concurrency** | Global lock contention on single contract accounts | **Full parallel DAG execution** for disjoint pools |
| **Composability Primitives** | Re-entrant contract callbacks | **Linear typing & Hot Potato receipts** |

```
+---------------------------------------------------------------------------------+
|                       Sui Object-Centric Liquidity Flow                         |
|                                                                                 |
|   +-----------------------+              +-----------------------+              |
|   |   User / ALM Vault    |              |   Cetus CLMM Pool     |              |
|   |  (Owned Object State) |              |    (Shared Object)    |              |
|   +-----------+-----------+              +-----------+-----------+              |
|               |                                      |                          |
|               | 1. Mint Position (Passes Coin<A, B>)  |                          |
|               +------------------------------------->|                          |
|               |                                      |                          |
|               | 2. Returns Position NFT Object       |                          |
|               |<-------------------------------------+                          |
|               |   (id: UID, tick_lower, tick_upper)  |                          |
|               |                                      |                          |
|               v                                      |                          |
|   +-----------------------+                          |                          |
|   | Kai / Typus Vault     | 3. Collateralize /       |                          |
|   | (Rebalancing Engine)  |    Borrow Debt Against   |                          |
|   +-----------+-----------+    Position NFT          |                          |
|               |                                      |                          |
|               +--------------------------------------+                          |
+---------------------------------------------------------------------------------+
```

### The Power of the `Position` Object
In Cetus and Turbos, an LP position is a first-class Move object:
```move
public struct Position has key, store {
    id: UID,
    pool_id: ID,
    tick_lower_index: I32,
    tick_upper_index: I32,
    liquidity: u128,
    fee_growth_inside_a: u128,
    fee_growth_inside_b: u128,
    tokens_owed_a: u64,
    tokens_owed_b: u64,
}
```
Because the `Position` struct has both `key` and `store` abilities:
1. It can be transferred to another user, escrowed, or deposited into a secondary protocol without modifying pool state.
2. It can be used as collateral in lending markets (NAVI, Scallop) or leveraged yield vaults (Kai Finance).
3. Automated Liquidity Management (ALM) keepers can interact with the position directly within PTBs to harvest fees, re-center ranges, or split liquidity without touching user balances.

---

## 2. The Current State of LP Management on Sui

Managing concentrated liquidity manually is impractical for retail users due to impermanent loss and fast price oscillations. In 2026, the Sui DeFi ecosystem has converged on three dominant automated LP management architectures:

### Protocol 1: Kai Finance (Powered by Kuna Labs) — Leveraged CLMM
Kai Finance is the premier automated and leveraged liquidity protocol on Sui:
- **Dual-Vault Architecture:**
  - **Single Asset Vaults (SAV):** Passive depositors deposit single assets (e.g. SUI or USDC) to earn lending interest paid by leveraged farmers.
  - **Leveraged LP Vaults:** Active yield strategies borrow from SAV to open concentrated liquidity positions on Cetus CLMM with up to **11x leverage**.
- **Automated Re-Centering & Compounding:** Kai operates automated off-chain bot keepers that trigger PTBs every ~30 minutes:
  1. Harvests accrued swap fees and farm rewards (`CETUS`, `SUI`).
  2. Sells a portion of rewards to match the current pool ratio $\frac{P_A}{P_B}$.
  3. Re-injects the compounded capital back into the position.
- **Safety & De-leveraging:** If price drifts near the liquidation threshold, Kai's smart contract triggers automated de-leveraging to repay the SAV loan, protecting the protocol from bad debt.

### Protocol 2: Typus Finance — Derivatives & Risk-Hedged Real Yield
Typus Finance solves the fundamental flaw of CLMMs: **unhedged directional risk and impermanent loss**:
- **Typus Options Vaults (DOVs):** Typus wraps concentrated liquidity positions inside covered call and put options. When an LP places liquidity in a narrow tick band, Typus sells an out-of-the-money option on the underlying asset to derivative traders via Dutch auctions.
- **Typus Liquidity Pool (TLP):** An index-based liquidity pool that serves as the counterparty for on-chain perpetuals and options. The fees generated from derivative trading offset the impermanent loss suffered on the DEX.
- **Oracle Integration:** Typus relies on Pyth Network and Cetus CLMM time-weighted average prices (TWAP) to execute automated option settlements.

### Protocol 3: Cetus Vaults & DLMM
Cetus itself provides native automated vaults and Dynamic Liquidity Market Maker (DLMM) infrastructure:
- **Dynamic Fee Modeling:** In high-volatility regimes (detected via rapid tick crossing), pool fees automatically scale upwards to compensate LPs for adverse selection.
- **Liquidity-as-a-Service (LaaS):** New protocols partner with Cetus to deploy protocol-owned liquidity (POL) into automated ranges, preventing mercenary capital drain.

---

## 3. Cross-Venue Routing: How Liquidity Flows Across Sui

On Sui, liquidity is not trapped inside isolated AMMs. A dense network of aggregators and cross-venue routers continuously equalizes prices:

```
+---------------------------------------------------------------------------------+
|                       Sui Multi-Venue Routing Matrix                            |
|                                                                                 |
|                        +-----------------------+                                |
|                        |   Cetus Aggregator    |                                |
|                        | (Smart Order Routing) |                                |
|                        +-----------+-----------+                                |
|                                    |                                            |
|         +--------------------------+--------------------------+                 |
|         |                          |                          |                 |
|         v                          v                          v                 |
|   [Cetus CLMM]             [DeepBook v3 CLOB]          [Turbos / Bluefin]       |
|   Concentrated tick        On-chain Central Limit      Alternative concentrated |
|   liquidity pools          Order Book (0% flashloans)  & dynamic AMM curves     |
|         |                          |                          |                 |
|         +--------------------------+--------------------------+                 |
|                                    |                                            |
|                                    v                                            |
|                        [Unified Output Settlement]                              |
|                        (Delivered in single PTB)                                |
+---------------------------------------------------------------------------------+
```

### The Aggregator Landscape
- **Cetus Aggregator SDK:** Integrates 8 distinct liquidity providers: `CETUS`, `TURBOS`, `DEEPBOOKV3`, `BLUEFIN`, `AFTERMATH`, `FLOWXV3`, `MOMENTUM`, and `KRIYA`.
- **7K & Hop Aggregators:** Route multi-hop split orders across long-tail tokens.
- **PTB Atomic Multi-Routing:** Because a single PTB can execute swaps across multiple DEXes simultaneously, large trades are fractured across venues (e.g. 50% Cetus CLMM + 50% DeepBook v3 CLOB) to minimize total slippage.
