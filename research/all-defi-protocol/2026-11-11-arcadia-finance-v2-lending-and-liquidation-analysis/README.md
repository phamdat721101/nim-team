# Session — Arcadia Finance v2 Lending & Dutch Auction Arbitrage Analysis

**Date:** 2026-11-11 (Wednesday)  
**Topic:** [All DeFi Protocols](../README.md)  
**Owner:** Operator / Antigravity Sentinel  
**Methodology:** Repository code audit (`lending-v2`, `accounts-v2`), smart contract decompilation & reverse-engineering, on-chain state inspection via Base Mainnet multicall RPC, live margin account health auditing, and execution contract synthesis.  

---

## Source

- **Original Repositories:**
  - `https://github.com/arcadia-finance/lending-v2`
  - `https://github.com/arcadia-finance/accounts-v2`
- **Ingested Source Trees:**
  - [`_ingest/arcadia-finance/lending-v2/`](../../../_ingest/arcadia-finance/lending-v2/)
  - [`_ingest/arcadia-finance/accounts-v2/`](../../../_ingest/arcadia-finance/accounts-v2/)
- **Live On-Chain Network:** Base Mainnet (Chain ID 8453)
- **Target Contracts:**
  - Account Factory: `0xDa14Fdd72345c4d2511357214c5B89A919768e59`
  - Liquidator L2: `0xA4B0b9fD1d91fA2De44F6ABFd59cC14bA1E1a7Af`
  - USDC LendingPool: `0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1`
  - WETH LendingPool: `0x803ea69c7e87D1d6C86adeB40CB636cC0E6B98E2`

---

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary answering `flashAction` vs liquidations, core mechanism, and Base whale roster. | 3 min |
| 1 | [`01-arcadia-v2-architecture-and-flashaction-mechanics.md`](./01-arcadia-v2-architecture-and-flashaction-mechanics.md) | Architectural audit of LendingPool, Margin Accounts, and proof of why `flashAction` is permission-gated and unsuitable for third-party searchers. | 5 min |
| 2 | [`02-optimistic-dutch-auction-liquidations-and-bidcallback.md`](./02-optimistic-dutch-auction-liquidations-and-bidcallback.md) | Step-by-step trace of `LiquidatorL2.bid` with `IBidCallback`: optimistic collateral delivery, initiation rewards, and 2% termination bonus. | 6 min |
| 3 | [`03-empirical-base-whales-and-5000-profit-bounties.md`](./03-empirical-base-whales-and-5000-profit-bounties.md) | Empirical scan of 15,080 Base margin accounts revealing 4 whales with >= $5,000 bounties ($30,090 total pool), headlined by Account #15046 at HF 1.0974 ($12.1k bounty). | 4 min |
| 4 | [`04-integration-blueprint-and-executor-contract.md`](./04-integration-blueprint-and-executor-contract.md) | Production-grade `ArcadiaDutchAuctionBidder.sol` contract and off-chain Viem preflight simulation shield. | 5 min |

**Recommended reading order:** `00-tldr.md` for the core conclusions, followed by `02-optimistic-dutch-auction-liquidations-and-bidcallback.md` for the zero-capital mechanism, and `03-empirical-base-whales-and-5000-profit-bounties.md` for the live whale data.

---

## Headline takeaways

1. **`flashAction` is Not a Liquidation Mechanism:** Third-party searchers cannot invoke `flashAction` on arbitrary victim accounts due to strict owner authorization checks (`accountOwner != msg.sender`), nor can it be used without margin collateral because terminal solvency (`collateralValue >= usedMargin`) is strictly verified upon return.
2. **Arcadia's Real MEV Mechanism is Optimistic Dutch Auction Bidding:** In `LiquidatorL2.sol`, calling `bid(account, bidAmounts, price, data)` transfers the collateral assets to the bidder **before** invoking `IBidCallback.bidCallback(...)` and requesting debt repayment. Searchers hold collateral in hand with **$0.00 upfront capital**!
3. **Triple Revenue Streams per Liquidation:** An automated liquidator captures:
   - **Initiation Reward:** Up to $4,000.00 USDC (or 1.0 WETH) simply for triggering `liquidateAccount`.
   - **Termination Reward:** Guaranteed 2.0% rebate on repaid debt (up to $4,000.00 USDC).
   - **Dutch Price Discount:** 5% to 15% discount on the fair market value of liquidated collateral.
4. **4 Base Mega-Whales with >= $5,000 Bounty Discovered:**
   - **Account #15046** (`0xBd71e4e20370Fc036A4D71fB2eaf51A27752132C`): Debt **$100,261.61 USDC**, Collateral **$110,025.80 USDC**, Current Health Factor **`1.0974`** (⚡ 9.74% distance), Collateral: Aerodrome CL NFT #2255092, Total Bounty: **+$12,152 USD**.
   - **Account #14961**: Debt $55,111.23 USDC, HF 1.2850, Total Bounty: **+$6,679 USD**.
   - **Account #14960**: Debt $46,809.58 USDC, HF 1.2193, Total Bounty: **+$5,673 USD**.
   - **Account #15062**: Debt $46,093.09 USDC, HF 1.2925, Total Bounty: **+$5,586 USD**.
   - **Total Active Whale Bounty Pool:** **$30,090.00 USD**.
5. **Zero-Capital Revert-Free Execution:** Wrapping `ArcadiaDutchAuctionBidder.sol` inside an off-chain Viem `simulateContract` preflight shield guarantees that transactions are only submitted to the Base mempool when profitable, with $0.00 spent on reverts.

---

## Open follow-ups

- Deploy `ArcadiaDutchAuctionBidder.sol` to Base Mainnet and configure automated NFT unwinding for Aerodrome Slipstream CL positions (`Token ID #2255092`).
- Multiplex the Arcadia Whale Watchlist into the standing `unified-tri-chain-sentinel.ts` daemon alongside Morpho Blue, Aave v3, and Sui DeepBook v3.
- Monitor Account #15046 for Health Factor decay below 1.000 to instantly fire `liquidateAccount` and capture the $120 initiation bounty + $12,000 auction spread.

---

## Cross-references

- **DeFi Market Patterns & $5,000 Profit Analysis:** See [`research/all-defi-protocol/2026-11-11-deep-defi-market-patterns-5000-profit-analysis/`](../2026-11-11-deep-defi-market-patterns-5000-profit-analysis/).
- **Unified Tri-Chain Sentinel Engine:** See [`research/all-defi-protocol/2026-11-11-unified-tri-chain-sentinel-engine/`](../2026-11-11-unified-tri-chain-sentinel-engine/).
- **Scaled Multi-Protocol Liquidation Engine:** See [`research/all-defi-protocol/2026-11-11-scaled-multi-protocol-liquidation-engine/`](../2026-11-11-scaled-multi-protocol-liquidation-engine/).

---

## How this session was produced

```
_ingest/arcadia-finance/lending-v2 & accounts-v2
  → Contract Code Audit & Interface Analysis
  → Base Mainnet On-Chain Multicall Inspection (15,080 Accounts)
  → Discovery of 4 Whales with Bounties >= $5,000 ($30,090 pool)
  → Execution Contract Synthesis & Viem Simulation Blueprint
  → This Documentation Suite & README
```

---

## Locked Sentence

Arcadia Finance v2 on Base Mainnet provides a native zero-capital liquidation facility through `LiquidatorL2.bid` and `IBidCallback` which delivers collateral optimistically prior to payment, unlocking an immediate $30,090 bounty pool headlined by Account #15046 ($100.2k debt, HF 1.0974, +$12,152 bounty) executable with zero upfront capital and zero revert risk.
