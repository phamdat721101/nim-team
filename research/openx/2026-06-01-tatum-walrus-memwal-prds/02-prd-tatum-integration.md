# 02 — PRD: Tatum Integration

**PRD ID:** OPENX-TATUM-2026-06-01
**Status:** Draft → execution Day 1 + Day 4 of sprint
**Owner:** Pham
**Depends on:** PRD 01 (Walrus + SEAL must be live)
**Blocks:** PRD 05 (hackathon submission)
**Methodology:** `gstack create-prd` 8-section template

---

## §1. Problem

The Tatum × Walrus hackathon explicitly requires **"Tatum API key + Tatum's Sui RPC nodes"** as a hard requirement, and weights "Walrus + Tatum integration" at **30%** of the score. A second prize bucket — **"Best Use of Tatum Tools" ($200, stackable)** — explicitly rewards multi-product Tatum integration (RPC + Data API + MCP).

Strategically, OpenX also needs a production-grade RPC layer regardless of hackathon. Direct Sui RPC public endpoints don't have:

- Failover routing
- Geo-load-balancing
- MEV protection
- Caching for repeated reads
- Webhook-style event subscriptions
- A multi-product analytics dashboard

Tatum delivers all of the above as one platform. The integration is small (the OpenX SDK already abstracts RPC behind `SuiClient`). The leverage is large.

---

## §2. Objectives

**Primary.** Route 100% of OpenX Trustless-tier Sui RPC traffic through Tatum Gateway by Day 1 of sprint. Demonstrate Tatum's smart-routing, failover, and analytics in the demo video.

**Secondary.** Use **at least three** Tatum products for full "Best Use of Tatum Tools" credit:
1. **Smart RPC Routing (Gateway)** — Sui mainnet endpoint.
2. **Notifications** — webhook on paid-query events.
3. **Data API** — power the seller cost dashboard's USD pricing.

**Tertiary (optional, Day 5 polish).**
- **Crypto Price API** — live USD↔WAL conversion in the cost dashboard.
- **Tatum MCP server** — composes alongside `@openx/mcp` (PRD 04) in the same Claude Desktop session.

**Non-objectives.**
- ❌ Don't build a custom indexer — Tatum Data API covers what we need.
- ❌ Don't migrate Standard tier (Arbitrum Sepolia) to Tatum in this sprint. Defer post-hackathon.
- ❌ Don't build a Tatum analytics dashboard inside OpenX — the existing Tatum Dashboard at `dashboard.tatum.io` suffices for ops.

---

## §3. Segments / personas

### P1 — Hackathon judge (Tatum side)

Will inspect `process.env.TATUM_API_KEY` usage, the Gateway URL in the codebase, and the Tatum Dashboard analytics for the submitted API key. **Will fail submissions where Tatum API is not actually called.** Cares about: variety of Tatum products used + traffic volume during the demo.

### P2 — OpenX seller (post-hackathon)

Wants webhook notifications when their brain is queried so they can react in realtime (Discord/Slack alerts, ML retraining triggers). Wants live cost-in-USD display.

### P3 — OpenX ops (you)

Wants a single dashboard for Sui RPC traffic across the Trustless tier, with method-level cost analytics and failover visibility.

---

## §4. Value propositions

| Persona | Pain | Value with Tatum |
|---|---|---|
| Hackathon judge | "Did they really use Tatum or just `npm install`?" | Multi-product integration (Gateway + Notifications + Data API + Crypto Price + MCP) — visible in dashboard analytics |
| OpenX seller | No realtime visibility into brain queries | Webhook fires within 10s of any paid-query Sui transaction |
| OpenX ops | Public Sui RPC endpoints unreliable; no analytics | 99.99% uptime, sub-50ms latency, geo-routed, full method-level analytics in one dashboard |

---

## §5. Solution

### 5.1 Sui Gateway as RPC transport

Replace direct Sui RPC URL with Tatum Gateway. Single-line change in `packages/sdk/src/client/sui.ts`:

```typescript
// Before
const suiClient = new SuiClient({
  url: 'https://fullnode.mainnet.sui.io:443',
});

// After
const suiClient = new SuiClient({
  url: process.env.SUI_RPC_URL ?? 'https://sui-mainnet.gateway.tatum.io',
  // Tatum API key in header (Tatum docs)
  headers: { 'x-api-key': process.env.TATUM_API_KEY! },
});
```

Equivalent change in `packages/api/src/lib/suiClient.ts` (server-side).

Env additions in `.env.example`:
```bash
TATUM_API_KEY=t-... # from dashboard.tatum.io
SUI_RPC_URL=https://sui-mainnet.gateway.tatum.io
SUI_TESTNET_RPC_URL=https://sui-testnet.gateway.tatum.io
```

### 5.2 Notifications webhook for paid-query events

Subscribe to Tatum Notifications when a brain is published, listening for the brain owner's wallet address. Whenever a paid-query Sui transaction touches that address, Tatum POSTs a webhook to OpenX → OpenX forwards to the seller's configured webhook URL (Discord, Slack, custom).

```typescript
// packages/api/src/services/tatumNotifications.ts
import { Tatum } from '@tatumio/tatum';

export class TatumNotificationsService {
  private tatum: Tatum;

  constructor(apiKey: string) {
    this.tatum = new Tatum({ apiKey, network: 'sui-mainnet' });
  }

  async subscribeToBrainOwner(ownerAddress: string, openxWebhookUrl: string) {
    return await this.tatum.notifications.subscribe({
      type: 'ADDRESS_EVENT',
      attr: {
        chain: 'SUI',
        address: ownerAddress,
        url: openxWebhookUrl,                     // OpenX backend webhook
      },
    });
  }

  async unsubscribeFromBrainOwner(subscriptionId: string) {
    return await this.tatum.notifications.unsubscribe(subscriptionId);
  }
}
```

OpenX backend forwards to seller's configured webhook:

```typescript
// packages/api/src/routes/v3-webhooks.ts
router.post('/v3/webhooks/tatum-notifications', async (req, res) => {
  const event = req.body;  // { txId, address, value, ... }

  // Look up the seller's brain + webhook URL
  const brain = await db.brains.findByOwner(event.address);
  if (!brain || !brain.sellerWebhookUrl) return res.status(200).end();

  // Forward to seller's webhook (with retry + DLQ)
  await sellerWebhookForwarder.send(brain.sellerWebhookUrl, {
    type: 'paid_query',
    brainId: brain.id,
    transactionHash: event.txId,
    valueUsd: event.value,
    timestamp: event.timestamp,
  });

  res.status(200).end();
});
```

UI: add a "Webhook URL" field to the seller's brain settings page. Optional; defaults to none.

### 5.3 Tatum Data API for cost dashboard

The cost dashboard endpoint from PRD 01 (`/v3/brains/:id/cost`) needs Walrus storage data. Two paths to compute it:

- **Option A — direct Walrus query.** Read Sui chunk_refs, count blobs, multiply by Walrus pricing. Works but requires manual aggregation.
- **Option B — Tatum Data API for blob analytics.** Single call returns blob count, total bytes, transaction history.

**Pick Option B for the demo + the judging-bonus-credit**, with Option A as fallback if Tatum Data API doesn't yet support Walrus blob analytics.

```typescript
// packages/api/src/services/tatumDataApi.ts
import axios from 'axios';

export async function getBrainStorageStats(brainSuiObjectId: string): Promise<StorageStats> {
  const res = await axios.get(
    `https://api.tatum.io/v3/sui/object/${brainSuiObjectId}`,
    { headers: { 'x-api-key': process.env.TATUM_API_KEY! } },
  );
  return parseChunkRefsFromObject(res.data);
}
```

### 5.4 Tatum Crypto Price API for live WAL→USD conversion

The cost dashboard shows the brain cost in both USD and WAL. The Tatum Crypto Price API gives a live WAL price:

```typescript
// packages/sdk/src/lib/walPrice.ts
export async function getWalPriceUsd(): Promise<number> {
  const res = await axios.get(
    'https://api.tatum.io/v3/tatum/rate/WAL?basePair=USD',
    { headers: { 'x-api-key': process.env.TATUM_API_KEY! } },
  );
  return res.data.value;
}
```

Cached for 60 seconds in Redis (or in-memory for the hackathon).

### 5.5 Tatum MCP composition (Day 5 polish)

PRD 04 specs `@openx/mcp`. This subsection notes the **co-installation flow** with Tatum's MCP server: a developer adds both to Claude Desktop config:

```jsonc
// ~/.config/claude-desktop/config.json
{
  "mcpServers": {
    "tatum": {
      "command": "npx",
      "args": ["-y", "@tatumio/mcp-server"],
      "env": { "TATUM_API_KEY": "t-..." }
    },
    "openx": {
      "command": "npx",
      "args": ["-y", "@openx/mcp"],
      "env": { "OPENX_API_KEY": "ox_...", "TATUM_API_KEY": "t-..." }
    }
  }
}
```

Demo dialogue:
- User: *"What's my Sui balance?"* → Tatum MCP `tatum_get_balance`
- User: *"Search for paid agent-memory brains about DeFi yield strategies."* → OpenX MCP `openx_brain_search`
- User: *"Pay $0.05 to query that top result."* → OpenX MCP `openx_brain_ask` returns 402 with x402 envelope; agent host signs + retries.

Both MCP servers active in the same session. **Demonstrates the "Best Use of Tatum Tools" bonus claim.**

---

## §6. Acceptance criteria

- [ ] All Sui mainnet RPC traffic routes through `sui-mainnet.gateway.tatum.io` with correct API key auth.
- [ ] Tatum Dashboard analytics show >100 RPC calls during a 5-minute demo session.
- [ ] Subscribing to a brain owner's address registers a Notifications subscription; subscription appears in dashboard.
- [ ] A test paid-query Sui transaction triggers a webhook within 10 seconds; webhook reaches the seller's configured URL.
- [ ] `/v3/brains/:id/cost` returns USD + WAL figures using Tatum Crypto Price API.
- [ ] Demo video shows: Tatum Dashboard analytics tab + Notifications subscription + cost dashboard with live WAL price.
- [ ] At least 3 Tatum products visibly used in the codebase (Gateway, Notifications, Data API minimum).

---

## §7. Release plan

| Day | Task |
|---|---|
| Day 1 (Mon Jun 2) AM | Tatum signup; obtain API key; verify Sui mainnet RPC works |
| Day 1 PM | Replace Sui RPC URLs in SDK + API; smoke test 100 calls |
| Day 4 (Thu Jun 5) AM | Build `TatumNotificationsService`; subscribe a test brain owner |
| Day 4 PM | Build webhook forwarder; UI field for seller webhook URL |
| Day 5 (Fri Jun 6) AM | Wire Tatum Crypto Price API into cost dashboard |
| Day 5 AM | Verify Tatum Dashboard analytics visible during demo recording |

Total dev time: ~1.5 person-days. Most of it is config + boilerplate.

---

## §8. Open questions

| # | Question | Resolution |
|---|---|---|
| 1 | Tatum free tier has rate limits — sufficient for demo? | Verify on Day 1; upgrade to $9/mo Developer if needed (covered as expense) |
| 2 | Does Tatum Data API expose Walrus-specific endpoints (blob lookups)? | Check on Day 1; fallback to direct Walrus query if not |
| 3 | Tatum MCP server: which exact tool names are exposed? | Document on Day 5 from `tatum.io/mcp` docs; align demo dialogue |
| 4 | Is there a Tatum hackathon channel / direct contact for support? | Yes — `discord.gg/Ttp9zJwPqa` per hackathon page; join Day 1 |
| 5 | Webhook DLQ retry policy — what if seller's URL is down? | 3 retries with exponential backoff; drop after that, log to ops dashboard |

## §9. Cross-references

- Master PRD: [`00-master-prd.md`](./00-master-prd.md)
- Walrus PRD (substrate this builds on): [`01-prd-walrus-trustless-tier.md`](./01-prd-walrus-trustless-tier.md)
- MCP PRD (composes alongside Tatum MCP): [`04-prd-openx-mcp-server.md`](./04-prd-openx-mcp-server.md)
- Tatum hackathon page: https://tatum.io/tatum-x-walrus-hackathon
- Tatum Sui RPC docs: https://docs.tatum.io/reference/rpc-sui
- Tatum MCP: https://tatum.io/mcp
- Tatum Notifications docs: https://docs.tatum.io/docs/notifications
- Tatum Discord (hackathon channel): https://discord.gg/Ttp9zJwPqa
