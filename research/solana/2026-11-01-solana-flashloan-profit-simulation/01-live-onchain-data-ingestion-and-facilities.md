# 01 — Live On-Chain Data Ingestion & Facilities on Solana

**Session Date:** 2026-11-01  
**Topic:** [Solana Research](../README.md) / [Cross-Product Research](../../cross-product/README.md)  
**Slot Context:** Solana Mainnet-Beta Slot `#464012033` (Blockhash `J3daF18G3HLqPWAx4JbzQ6H9QcCk8tBGeG6anaew7FCW`, Block Height `442033712`)  
**Scope:** Direct RPC ingestion, lending vault TVL audits, DEX liquidity reserves, and live tick-level cross-venue price spreads.

---

## 1. Network & Lending Facility Ingestion

### 1.1 Solana Mainnet-Beta State
- **RPC Endpoint:** `https://api.mainnet-beta.solana.com`
- **Current Slot:** `464012033`
- **Slot Time:** ~400 ms
- **Base Signature Fee:** `5,000 lamports` ($0.000005 SOL / <$0.0005 USD)
- **Standard Jito Tip Floor:** `100,000 to 500,000 lamports` (0.0001–0.0005 SOL / $0.01–$0.05 USD)

### 1.2 Kamino Lend (`kLend`): The Dominant Flash Facility
- **Program ID:** [`KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS`](https://solscan.io/account/KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS)
- **Total Protocol TVL:** **`$1,230,378,055.80`** ($1.23B USD)
- **Flashloan Fee:** **`0.00%` (0 bps)** for standard institutional reserves.
- **Flash Lending Primitives:**
  - `flash_borrow_reserve_liquidity`: Borrows unborrowed vault liquidity via Instruction Introspection (`sysvar::instructions`).
  - `flash_repay_reserve_liquidity`: Returns principal + fee.
- **Top Reserve Capacities:**
  - **SOL / JitoSOL:** $>2,500,000\text{ SOL}$ unborrowed pool reserves ($>\$238\text{M}$ flash capacity).
  - **USDC / USDG / PYUSD:** $>180,000,000\text{ USD}$ unborrowed stablecoin reserves.
  - **Memecoins & High-Beta:** BONK, WIF, POPCAT, MEW, GOAT, PUMP with active isolated lending markets.

### 1.3 Secondary Lending Facilities (Save & Marginfi)
- **Save (formerly Solend):** Program `So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo`. Holds ~$185M TVL; flash fee 0.05% (5 bps).
- **Marginfi:** Program `MFv2hWf31Z9kbCa1snEPYctwafyhdvnV7FZnsebVacA`. Holds ~$210M TVL; isolated pool liquidations.

---

## 2. Live Cross-Venue DEX Price Spreads & Depth

Live price and liquidity feeds captured at slot `#464012033` across major Solana decentralized exchanges:

### 2.1 Wrapped SOL (`SOL`) Spot Dynamics
- **Mint:** `So11111111111111111111111111111111111111112`

| DEX Venue | Market Type | USDC Spot Price | Pool Liquidity (USD) | 24h Volume (USD) |
|---|---|---|---|---|
| **Orca Whirlpools** | Concentrated Liquidity (CLMM) | **`$95.29`** | **`$25,798,738`** | **`$25,599,705`** |
| **Raydium CLMM** | Concentrated Liquidity (CLMM) | **`$95.34`** | `$456,482` | `$280,948` |
| **Meteora DLMM** | Dynamic Liquidity Market Maker | **`$95.35`** | `$202,120` | `$1,109,389` |
| **Meteora DLMM (Secondary)** | Dynamic Bins | **`$95.33`** | `$1,438,350` | `$337,122` |

> **Gross Intra-Block Dislocation:** The spread between Orca ($95.29) and Meteora ($95.35) is **`$0.06 per SOL` (6.30 bps)** across over $27M in resting combined liquidity.

---

### 2.2 dogwifhat (`WIF`) Spot Dynamics
- **Mint:** `EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm`

| DEX Venue | Pair Type | Native Price (SOL) | USD Spot Price | Pool Liquidity (USD) | 24h Volume (USD) |
|---|---|---|---|---|---|
| **Raydium CLMM** | WIF / SOL | `0.001866 SOL` | **`$0.1778`** | **`$5,182,655`** | **`$150,503`** |
| **Orca Whirlpools** | WIF / SOL | `0.001867 SOL` | **`$0.1779`** | `$136,620` | `$93,791` |
| **Orca Whirlpools** | WIF / USDC | - | **`$0.1773`** | `$8,416` | `$155` |
| **Meteora DLMM** | WIF / USDC | - | **`$0.1782`** | `$3,865` | `$4` |

> **Gross Dislocation:** Across USDC pairs, WIF exhibits a **`50.76 bps` gross price gap** ($0.1782 vs $0.1773). Across SOL pairs, deep liquidity ($5.18M on Raydium) maintains tight 0.5 bps tracking.

---

### 2.3 Popcat (`POPCAT`) Spot Dynamics
- **Mint:** `7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr`

| DEX Venue | Pair Type | Native Price (SOL) | USD Spot Price | Pool Liquidity (USD) | 24h Volume (USD) |
|---|---|---|---|---|---|
| **Raydium CLMM** | POPCAT / SOL | `0.0004295 SOL` | **`$0.04094`** | **`$3,230,101`** | **`$98,730`** |
| **Orca Whirlpools** | POPCAT / SOL | `0.0004286 SOL` | **`$0.04084`** | `$15,220` | `$1,657` |
| **Raydium CLMM** | POPCAT / USDC | - | **`$0.04097`** | `$567,955` | `$24,009` |
| **Orca Whirlpools** | POPCAT / USDC | - | **`$0.04067`** | `$108` | `$0` |

> **Gross Dislocation:** POPCAT exhibits a **`73.76 bps` gross price gap** between Orca ($0.04067) and Raydium ($0.04097).

---

### 2.4 Jupiter (`JUP`) Spot Dynamics
- **Mint:** `JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN`

| DEX Venue | Pair Type | Native Price (SOL) | USD Spot Price | Pool Liquidity (USD) | 24h Volume (USD) |
|---|---|---|---|---|---|
| **Raydium CLMM** | JUP / SOL | `0.002731 SOL` | **`$0.2602`** | `$53,451` | `$26,067` |
| **Orca Whirlpools** | JUP / SOL | `0.002730 SOL` | **`$0.2601`** | **`$666,044`** | **`$742,532`** |
| **Meteora DLMM** | JUP / SOL | `0.002725 SOL` | **`$0.2595`** | `$215,165` | `$19,605` |

> **Gross Dislocation:** The spread between Meteora ($0.2595) and Raydium ($0.2602) is **`26.97 bps`** with over $900k in resting liquidity.

---

## 3. Data Synthesis: Where the Edge Exists

1. **Resting Major Pairs (SOL/USDC):**
   - The 6.30 bps spread between Orca and Meteora ($0.06/SOL) is viable for large flashloan sizes ($500k–$1M) *only* if executed across lowest-tier 1 bps fee pools via atomic Jito bundles.
2. **Volatile Meme & Altcoin Pairs (WIF, POPCAT, JUP):**
   - Exhibits substantial spreads (**`27 to 74 bps`**), but liquidity depth is partitioned across distinct AMMs.
   - Ideal for **statutory liquidation unwinds**: an agent seizing POPCAT or WIF at a 10% statutory discount bonus on Kamino Lend can easily absorb a 50 bps DEX spread and still net **`+9.2%` in pure profit**.
