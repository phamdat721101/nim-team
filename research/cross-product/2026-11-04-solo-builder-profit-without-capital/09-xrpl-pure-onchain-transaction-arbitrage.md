# 09 — XRPL Pure On-Chain Transaction Arbitrage: Earning Directly on the Ledger Without Building Products

**Session Date:** 2026-11-04  
**Topic:** [Cross-Product](../../cross-product/README.md)  
**Session Slug:** `2026-11-04-solo-builder-profit-without-capital`

---

## 1. Executive Summary: Pure On-Chain Execution vs. Building Products

A frequent misconception about the XRP Ledger (XRPL) is that earning money requires either building a consumer product, launching a token, or applying for an ecosystem foundation grant.

In reality, **pure on-chain searchers and arbitrageurs extract daily profit directly from XRPL transactions**. Because XRPL has an order book (CLOB) and an Automated Market Maker (XLS-30d) hardcoded directly into the consensus protocol, you can execute **atomic, programmatic transactions** that extract spread, front-run nothing, risk no principal, and settle in 3.5 seconds.

This guide breaks down the **four exact on-chain transaction mechanisms** that extract profit directly from the ledger without building user-facing products.

---

## 2. The Four Pure On-Chain Transaction Mechanisms on XRPL

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           FOUR ON-CHAIN TRANSACTION EARNING MECHANISMS                      │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  1. CIRCULAR PATHFINDING `PAYMENT` (Zero-Loan, Self-Payment Arbitrage)                      │
│     • Submit a single `Payment` transaction where `Account == Destination`.                 │
│     • Specify a circular currency path: `XRP -> IOU_A -> IOU_B -> XRP`.                     │
│     • Ledger resolves the loop atomically. If Output > Input, you profit.                   │
│     • If spread narrows mid-flight: transaction fails with `tepPATH_DRY`. Cost: $0.000006.  │
│                                                                                             │
│  2. XLS-30d AMM vs. CLOB DISLOCATION CROSSING                                               │
│     • When large market orders hit the native orderbook (CLOB), prices diverge from AMM.    │
│     • Searcher bot sends an `AMMSwap` or `OfferCreate` back-running the dislocation.        │
│     • Buys low on AMM, sells high on CLOB within the exact same ledger close.               │
│                                                                                             │
│  3. THE 24-HOUR AMM AUCTION SLOT HARVESTER (`AMMBid`)                                       │
│     • Call `AMMBid` to purchase the 24-hour Auction Slot for a high-volume AMM pool.        │
│     • Your account trades with 0% fees on that AMM pool for 24 hours.                       │
│     • Capture every micro-dislocation (even 1 bp) against the orderbook with zero fee drag. │
│                                                                                             │
│  4. AUTOBRIDGING ORDERBOOK ARBITRAGE (`OfferCreate` with `tfImmediateOrCancel`)             │
│     • The ledger automatically synthesizes orderbooks across XRP pairs (Autobridging).      │
│     • Submit non-resting IOC offers matching against stale crossed synthetic bids.          │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Mechanism 1: Native Circular Pathfinding Arbitrage (`Payment` with `Paths`)

This is the most powerful native transaction on XRPL. It requires **no flashloan, no smart contract, and no external loan counterparty**.

### How It Works Under the Hood
In the XRPL protocol, a `Payment` transaction can traverse multiple intermediary order books and liquidity pools to deliver a target currency. 

If you set the **sender and receiver to be the same account**, you construct an atomic circular arbitrage loop:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           ATOMIC CIRCULAR PAYMENT WORKFLOW                                  │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  1. Off-Chain Scanner:                                                                      │
│     • Queries `ripple_path_find` WebSocket API.                                             │
│     • Discovers: 1,000 XRP can buy 520 RLUSD on Orderbook A.                                │
│     • 520 RLUSD can buy 485 Bitstamp EUR on AMM Pool B.                                     │
│     • 485 Bitstamp EUR can buy 1,014 XRP on Orderbook C.                                    │
│     • Gross Spread: +14 XRP ($7.00 USD).                                                    │
│                                                                                             │
│  2. Submit On-Chain Transaction:                                                            │
│     • `Account`: `rYourWallet...`                                                           │
│     • `Destination`: `rYourWallet...`                                                       │
│     • `SendMax`: 1,000 XRP (Max spend)                                                      │
│     • `Amount`: 1,014 XRP (Minimum required return)                                         │
│     • `Paths`: [[RLUSD_issuer], [EUR_issuer], [XRP]]                                        │
│     • `Fee`: 12 drops (0.000012 XRP)                                                        │
│                                                                                             │
│  3. Consensus Engine Execution (Ledger Close):                                              │
│     • Case A (Profitable): Ledger verifies path yields >= 1,014 XRP.                        │
│       Balance updates: +14 XRP profit credited directly to your balance.                    │
│     • Case B (Spread Gone): Path yields < 1,014 XRP.                                        │
│       Transaction aborts with `tepPATH_DRY`. Zero XRP spent except 12 drops gas!            │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Exact TypeScript / Node.js Implementation:
```typescript
import { Client, Wallet } from 'xrpl';

async function runCircularArbitrage() {
  const client = new Client('wss://xrplcluster.com');
  await client.connect();

  const wallet = Wallet.fromSeed(process.env.XRPL_SECRET_SEED!);

  // 1. Query pathfinding engine for circular path
  const pathFind = await client.request({
    command: 'ripple_path_find',
    source_account: wallet.address,
    destination_account: wallet.address,
    destination_amount: '1014000000', // 1,014 XRP in drops (minimum return)
    source_currencies: [{ currency: 'XRP' }]
  });

  if (pathFind.result.alternatives && pathFind.result.alternatives.length > 0) {
    const bestPath = pathFind.result.alternatives[0];

    // Check if source amount needed is <= our maximum budget (1,000 XRP)
    if (BigInt(bestPath.source_amount as string) <= BigInt('1000000000')) {
      console.log('Profitable circular path detected! Submitting on-chain...');

      // 2. Submit atomic circular payment
      const tx = await client.submitAndWait({
        TransactionType: 'Payment',
        Account: wallet.address,
        Destination: wallet.address,
        Amount: '1014000000', // Return amount
        SendMax: '1000000000', // Max input amount
        Paths: bestPath.paths_computed,
        Fee: '12' // 12 drops ($0.000006)
      }, { wallet });

      console.log('Result:', tx.result.meta.TransactionResult);
      // 'tesSUCCESS' -> +14 XRP net profit extracted!
    }
  }
  await client.disconnect();
}
```

---

## 4. Mechanism 2: XLS-30d AMM vs. CLOB Dislocation Arbitrage

With amendment **XLS-30d**, XRPL hosts both order books (CLOB) and AMM pools on the exact same pairs.

### Why Discrepancies Occur:
- When a human trader or market maker places an `OfferCreate` on the order book, the order book price moves immediately.
- The AMM pool price **only changes when someone trades against it**.
- Therefore, every large market swap creates an immediate **lagging spread** between the AMM pool and the order book.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                            AMM VS. CLOB ARBITRAGE SEQUENCE                                  │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  Step 1: Whale dumps 100,000 XRP for RLUSD on the CLOB.                                     │
│          ↳ CLOB price drops to: 1 XRP = 0.5000 RLUSD                                        │
│                                                                                             │
│  Step 2: AMM Pool has not traded yet.                                                       │
│          ↳ AMM price remains at: 1 XRP = 0.5150 RLUSD (3% dislocation!)                     │
│                                                                                             │
│  Step 3: Searcher fires atomic transaction back-running the whale:                          │
│          1. Buys 20,000 XRP on CLOB for 10,000 RLUSD (Price: 0.5000)                        │
│          2. Swaps 20,000 XRP on AMM for 10,280 RLUSD (Price: 0.5140 with slippage)         │
│          3. Net Profit: +280 RLUSD ($280 USD) in 3.5 seconds!                               │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Mechanism 3: The 24-Hour AMM Auction Slot Harvester (`AMMBid`)

This is an exclusive XRPL economic feature that does not exist in Uniswap or any EVM AMM: **The 24-Hour Auction Slot**.

### How the Auction Slot Works:
Under XLS-30d, anyone can call the `AMMBid` transaction to purchase the pool's **Auction Slot** for a 24-hour period:
1. When you hold the auction slot, **your trading fee on that AMM pool drops to 0.00% (0 bps)**.
2. Standard pool users pay 0.50% to 1.00% fees.
3. You pay a fee in the pool's LP tokens to buy the slot (which burns tokens, benefiting LPs).
4. **The Rebate Feature:** If someone outbids you before your 24 hours expire, you receive a **pro-rata refund** of the bid amount.

### The Profit Strategy for an On-Chain Bot:
- A bot buys the auction slot for a volatile pair (e.g., `XRP/RLUSD` or `XRP/SOL`).
- Because your fee is **0%**, **any spread between the AMM and the CLOB $> 0.01\%$ is pure profit**.
- For 24 hours, your bot runs continuously, harvesting every minor 2-drop dislocation between the AMM and the order book without paying trading fees!

---

## 6. Mechanism 4: Auto-Bridging Back-Running (`OfferCreate` with `tfImmediateOrCancel`)

The XRPL consensus engine features native **Autobridging**:
- If someone wants to trade USD for EUR, the ledger automatically checks:
  1. The direct `USD/EUR` orderbook.
  2. The synthetic cross-book: `USD/XRP` orderbook crossed with `XRP/EUR` orderbook.
- Because orders enter the books asynchronously from market makers across the world, orderbooks frequently **cross or invert** for fractions of a second.

### The Execution Strategy:
- The bot listens to the WebSocket stream `book_offers`.
- When an inverted or crossed offer is detected, the bot immediately submits an `OfferCreate` with flag **`tfImmediateOrCancel` (0x00020000)**.
- If the trade can be matched against the crossed order, it executes immediately and transfers the profit to your balance.
- If someone else took the offer first, **it does not sit on the orderbook**—it cancels instantly, costing only 12 drops.

---

## 7. Mathematical Unit Economics: On-Chain XRPL Arbitrage

$$\mathbb{E}[\text{XRPL Arb}] = P_{\text{win}} \cdot (\Delta P \cdot V - \text{Fee}_{\text{DEX}}) - (1 - P_{\text{win}}) \cdot \text{Fee}_{\text{ledger}}$$

Where:
- $\text{Fee}_{\text{ledger}} = 0.000012 \text{ XRP} \approx \mathbf{\$0.000006 \text{ USD}}$.
- $\text{Fee}_{\text{DEX}} = 0$ on CLOB orders; $0\%$ if holding the AMM Auction Slot; or $0.1\% - 0.5\%$ standard AMM fee.
- Because $\text{Fee}_{\text{ledger}}$ is less than a hundredth of a cent, **you can fail 100,000 times and only lose $0.60 USD in gas**.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                             ON-CHAIN COST DISPARITY (EVM vs. XRPL)                          │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  METRIC                     ETHEREUM L1         ARBITRUM L2         XRP LEDGER (XRPL)       │
│  ─────────────────────────  ──────────────────  ──────────────────  ──────────────────────  │
│  Failed Transaction Cost    $15.00 – $60.00     $0.01 – $0.05       $0.000006 (12 drops)    │
│  Smart Contract Required?   Yes (Solidity)      Yes (Solidity)      NO (Native ledger tx)   │
│  Execution Finality         12 seconds          250 milliseconds    3.5 seconds (Consensus) │
│  Capital at Risk on Revert  $30.00 average      $0.02 average       $0.000006               │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Summary: How to Start Running Pure On-Chain Transactions Today

1. **Get an XRPL Testnet Account:** Generate a testnet wallet with free 100 XRP from `https://faucet.testnet.status.network` or `https://xrpl.org/resources/dev-tools/xrp-testnet-faucet`.
2. **Listen to the Orderbook Stream:** Open a WebSocket connection to `wss://xrplcluster.com` and subscribe to `book_offers` for `XRP/RLUSD` and `XRP/Bitstamp-USD`.
3. **Run the Pathfinding Loop:** Call `ripple_path_find` every ledger close (every 3.5 seconds) checking circular paths where `source_account == destination_account`.
4. **Trigger When Spread > 15 drops:** When `destination_amount > source_amount + 24 drops`, broadcast the `Payment` transaction.
5. **Zero Products Built. Zero Grants Applied For. Pure on-chain extraction.**
