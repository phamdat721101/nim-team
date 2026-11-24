# 02 — Subgraph Poller & Dual-Source State Reconciliation

**Session:** `2026-09-26-arbitrum-nitro-live-event-listener-and-feed-streaming`  
**Topic:** `research/openx-research`  
**Specification Version:** v1.1.0  

---

## 1. Why Subgraphs Complement Direct RPC Ingestion

While direct RPC filter polling (`eth_getLogs`) provides immediate block-level event receipts, it suffers from two notable limitations:
1. **Unindexed Address Filtering:** Querying global logs across multiple protocol contracts without specifying borrower address requires wide topic filters, which public RPC providers frequently rate-limit or reject (`query returned more than 10,000 results`).
2. **Missing Historical State Relationships:** An isolated `Borrow` log provides transaction amounts, but does not provide the borrower's total accumulated collateral, accrued interest shares, or global protocol utilization.

**The Graph Network** solves this by maintaining indexed, relational GraphQL entities (`borrows`, `repays`, `liquidations`, `markets`, `positions`).

---

## 2. Subgraph GraphQL Entity Queries

The `LiveArbitrumNitroListener` polls decentralized Subgraph Studio or local Graph Node endpoints using a bounded query structure:

```graphql
query GetRecentLendingEvents($lastPolledTimestamp: BigInt!) {
  borrows(
    first: 20
    orderBy: timestamp
    orderDirection: desc
    where: { timestamp_gt: $lastPolledTimestamp }
  ) {
    id
    hash
    timestamp
    amount
    amountUSD
    borrower {
      id
    }
    market {
      id
      collateralToken {
        id
        symbol
        decimals
      }
      loanToken {
        id
        symbol
        decimals
      }
      lltv
    }
  }
  repays(
    first: 20
    orderBy: timestamp
    orderDirection: desc
    where: { timestamp_gt: $lastPolledTimestamp }
  ) {
    id
    hash
    timestamp
    amount
    amountUSD
    borrower {
      id
    }
  }
}
```

---

## 3. Dual-Source Reconciliation Algorithm

When both `ARBITRUM_RPC_URL` and `SUBGRAPH_URL` are configured, the listener executes a **reconciliation protocol** to ensure consistency:

```
                  ┌────────────────────────────────────────┐
                  │          Dual-Source Ingestion         │
                  └───────┬────────────────────────┬───────┘
                          │                        │
               (Direct RPC Logs)          (Subgraph GraphQL)
                          │                        │
                          ▼                        ▼
                  [Event Arrival: t=0]     [Event Arrival: t+3s]
                          │                        │
                          ▼                        │
                  Check Dedup LRU                  │
                  [Token: 0xabc:42]                │
                          │                        │
                   (Key Recorded)                  │
                          │                        │
                          │                        ▼
                          │                 Check Dedup LRU
                          │                 [Token: 0xabc:42]
                          │                        │
                          ▼                        ▼
                 [Mutate Snapshot]            [Key Matches!]
                 [Emit SSE Stream]            Discard Duplicate
```

1. **Precedence to RPC Logs:** RPC logs arrive first (~250ms latency). The listener synthesizes the immediate snapshot and broadcasts the SSE event.
2. **Deduplication on Subgraph Arrival:** When the Subgraph entity arrives 2–5 seconds later, its transaction hash and log index match the recorded key in `processedLogKeys`. It is discarded, preventing double-firing.
3. **Fallback Resiliency:** If the RPC node drops connections or throttles, the Subgraph poller seamlessly acts as the primary feed. If the Subgraph indexer falls behind, the RPC log listener sustains the live feed.

---

## 4. Error Isolation & Backoff Strategy

In accordance with `nim-error-handler` discipline:
- **Transient HTTP Errors (`429 Too Many Requests`, `502 Bad Gateway`, `ETIMEDOUT`):**
  - Classified as `transient`.
  - Poller delays next execution with exponential jitter backoff:
    $$T_{\text{wait}} = \min(60\,000\text{ms}, 2^{\text{retries}} \times 1\,000\text{ms} + \text{jitter})$$
- **Permanent Errors (`400 Invalid GraphQL Query`, `401 Unauthorized`):**
  - Classified as `permanent`.
  - Poller logs a diagnostic alert and pauses the Subgraph branch while allowing the RPC or fixture branch to continue operating unhindered.
- **Process Protection:** The polling loop is wrapped in unhandled rejection catch blocks; worker threads never crash on remote network failures.
