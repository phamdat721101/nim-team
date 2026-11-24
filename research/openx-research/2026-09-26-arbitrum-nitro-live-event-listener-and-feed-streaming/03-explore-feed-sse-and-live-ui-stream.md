# 03 — Explore Feed Server-Sent Events (SSE) & Real-Time UI Architecture

**Session:** `2026-09-26-arbitrum-nitro-live-event-listener-and-feed-streaming`  
**Topic:** `research/openx-research`  
**Specification Version:** v1.1.0  

---

## 1. Protocol Selection: Why SSE Outperforms WebSockets for Live Risk Feeds

For unidirectional real-time data push—such as streaming on-chain debt events and health factor shifts—**Server-Sent Events (SSE)** offers distinct architectural advantages over WebSockets:

| Dimension | Server-Sent Events (SSE) | WebSockets (WS) |
| :--- | :--- | :--- |
| **Transport Layer** | Standard HTTP/1.1 or HTTP/2 | Upgraded TCP protocol (`ws://` / `wss://`) |
| **Multiplexing** | Native HTTP/2 multiplexing over single TCP connection | Requires dedicated TCP connection per socket |
| **Corporate Firewalls & Proxies**| Passes through standard reverse proxies (Cloudflare, Nginx, ALB) without special configuration | Often dropped or severed by stateful proxies and corporate proxies |
| **Client Reconnection** | Built-in browser automatic retry with `Last-Event-ID` | Requires custom client reconnect & backoff logic |
| **Server Resource Footprint** | Extremely low (stateless HTTP stream response) | Higher (persistent bidirectional socket state) |
| **Directionality** | Unidirectional (Server → Client, perfect for data feeds) | Full-duplex (necessary only if client sends binary stream) |

---

## 2. Wire Format & Event Stream Protocol

The endpoint `/api/explore/stream` conforms strictly to the W3C EventSource standard (`Content-Type: text/event-stream; charset=utf-8`):

### 2.1. Initial Backlog Delivery
Upon connection, the stream immediately sends:
1. A connection handshake `HEARTBEAT` payload.
2. A backlog of the **10 most recent lending events** from the circular buffer, allowing the client to render immediate context without waiting for the next block:

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream; charset=utf-8
Cache-Control: no-cache, no-transform
Connection: keep-alive

data: {"type":"HEARTBEAT","status":"CONNECTED","source":"arbitrum-nitro-live","timestamp":"2026-09-26T02:17:50.000Z"}

data: {"type":"EVENT","event":{"id":"evt-101","protocol":"dolomite_margin","eventType":"BORROW","borrower":"0x1111…1111","amountUsd":"20000.00","healthFactorBefore":"1.450","healthFactorAfter":"1.085","blockNumber":"271048102"},"snapshot":{...},"timestamp":"2026-09-26T02:17:51.000Z"}

```

### 2.2. Keep-Alive Heartbeats
To prevent intermediary reverse proxies (e.g. Cloudflare 100-second idle timeout) from closing idle streams, the route emits a lightweight ping every **15 seconds**:
```http
data: {"type":"HEARTBEAT","timestamp":"2026-09-26T02:18:05.000Z"}

```

---

## 3. Frontend Architecture & Optimistic Card Updates

### 3.1. React `useEffect` EventSource Hook
The Explore Page establishes a persistent connection to `/api/explore/stream`:
- **Pulsing Beacon:** Renders a green neon beacon when `streamStatus === "LIVE"`, transitioning to amber during reconnection attempts.
- **Live Event Ticker:** Extracts the latest `LendingEvent` and scrolls a readable summary:
  $$\text{[AAVE\_V3] BORROW \$15,000 USDC · Borrower 0x82af…bab1 · HF 1.320 } \rightarrow \text{ 1.140 ⚠️ · Block \#271048101}$$
- **Optimistic State Merge:** When an incoming message contains a `snapshot`, the feed array is updated in-place:
  - If the position key (`protocol:borrower:collateral:debt`) already exists in the grid, its metrics (LTV, Health Factor, Cash Flow) are updated dynamically.
  - If it is a newly discovered position, it is prepended to the top of the grid.
- **Pause / Resume Controls:** Allows analysts to freeze feed updates (`livePaused = true`) so that cards do not shift positions during detailed review.

```
       Incoming SSE Event (Borrow on Morpho Blue)
                          │
                          ▼
            Parse JSON Event & Snapshot
                          │
         ┌────────────────┴────────────────┐
         ▼                                 ▼
Update Event Ticker              Check Existing Feed Items
(Latest On-Chain Event)                   │
                                ┌─────────┴─────────┐
                                ▼                   ▼
                        [Position Found]     [New Position]
                        Update metrics       Prepend to Feed
                        (LTV, HF, APY)       (Display Badge)
```
