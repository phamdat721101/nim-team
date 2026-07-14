# 01 — Source-code context (Sun Jun 28 23:40 VN)

## Path

OpenX monorepo at `/Users/phamdat/openx/fhe-ai-context/` (note: workspace context referenced the older `/Users/phamdat/privacy/fhe-ai-context/` path — that directory still exists but is stale; the live tree is under `~/openx/`).

## Migrations applied (36 total, top 10)

```
022_widen_agents_chain.sql            …pre-onboarding-v2 baseline
023_marketplace_seller_fields.sql     …PRD-14 seller↔agent split
024_seller_first_marketplace.sql      …PRD-14 publish wizard
025_onboard_permits_spent.sql         …gasless onboard from PRD-19
026_chain_ops_queue.sql               …operator queue (Jun 10)
027_drop_sui_tables.sql               …Sui-removal relaunch (Jun 10-14)
028_agent_archive.sql                 …PRD-21 buyer task history
029_task_uploads.sql                  …file-input agents
030_task_uploads_unlimited.sql        …removed 50 MB cap
031_agents_endpoint.sql               …adds agents.endpoint_url (self-host)
032_strip_fhe.sql                     …Jun 23 — metadata-only privacy
033_public_agents.sql                 …PRD-G-FAST kind='public' SHIPPED
034_agent_communication.sql           …PRD-H v2 threads + messages SHIPPED
035_agent_notifications.sql           …PRD-H v2 notifications inbox SHIPPED
036_seller_async_callback.sql         …PRD-H v2 M3 async tasks SHIPPED
```

## Delta vs the workspace README's last documented state

The workspace `README.md` (top index) is current to Jun 26 and lists PRD-G-FAST as *"3-day sprint Mon Jul 1 — Wed Jul 3"* and PRD-H v2 as *"10-day sprint Jul 15-26"*. The source tree shows **both already shipped**, compressed into the 4 days Jun 23 → Jun 26. Concrete evidence:

| Artifact | LOC | First seen |
|---|---:|---|
| `packages/api/src/services/conciergeOnboardService.ts` | 422 | Jun 26 20:17 |
| `packages/api/src/routes/v3-concierge.ts` | 147 | Jun 26 |
| `packages/api/src/routes/v3-comm.ts` | 205 | Jun 26 |
| `packages/api/src/services/threadService.ts` | 395 | Jun 26 |
| `packages/api/src/services/asyncTaskService.ts` | 398 | Jun 26 |
| `packages/shared/migrations/033_public_agents.sql` | 80 | Jun 23+ |
| `packages/shared/migrations/034_agent_communication.sql` | … | Jun 26 |
| `packages/shared/migrations/035_agent_notifications.sql` | … | Jun 26 |
| `packages/shared/migrations/036_seller_async_callback.sql` | … | Jun 26 |
| `scripts/smoke-concierge-onboard.ts` | 65 | Jun 26 09:26 |
| `scripts/smoke-comm-e2e.ts` | 90 | Jun 26 09:34 |

## What the `/v3/concierge/onboard` endpoint actually does

Excerpt from `conciergeOnboardService.ts`:

```ts
export interface ConciergeManifest {
  name: string;
  description: string;
  endpoint_url: string;
  price_usdc: number;
  category: string;
}

export type OnboardResult =
  | {
      status: 'live';
      agent_id: string;
      slug: string;
      agent_url: string;
      paywall_url: string;
      curl_example: string;
      message: string;
      verification_status: 'verified' | 'unverified';
      extraction_confidence: number;
      manifest: ConciergeManifest;
      next_steps: string[];
    }
  | { status: 'needs_clarification'; message: string; missing_fields: string[]; partial_manifest: Partial<ConciergeManifest>; }
  | { status: 'duplicate'; slug: string; agent_url: string };
```

Flow per the route header:

1. Seller `POST /v3/concierge/onboard` with `{ prompt, operator_email?, preferred_slug?, notification_webhook_url? }`.
2. In-process per-IP rate limiter (`OPENX_CONCIERGE_RATE_LIMIT`, default 1/5-min) + optional Cloudflare Turnstile.
3. `llmChat` (Bedrock Claude Sonnet 4.5 in the existing TEE-attested service) extracts the 5-field `ConciergeManifest` from free-form NL in <8 s.
4. Existing atomic `sellerPublishService.publish()` runs the 5-step transaction with `kind='public'` + service-key-signed permit.
5. Returns `{ agentId, slug, agentUrl, paywallUrl, curl_example }` in ~30 s end-to-end.

Smoke test passes with a TEST_PROMPT:

```ts
const TEST_PROMPT =
  'My agent translates English to Vietnamese with native-speaker quality, ' +
  'priced at 0.05 USDC per query. It is hosted at https://example.com/api. ' +
  'Operator email is smoke@openx.dev.';
```

## What this means for tonight's $3K-in-24h plan

- **Zero new OpenX core-API engineering work is required.** The endpoint is live; the smoke tests are green; the production host is `13-229-63-192.sslip.io`.
- **All Day-1 work happens *outside* the OpenX monorepo** — in a new repo `phamdat721701/openx-builder-skill` (separate MIT-licensed Anthropic Skill) + Substack drafts + outbound DMs.
- **The Day-1 lighthouse channel** = Pham personally publishes 3 of his own existing agents (n-payment SDK helper, payment-skill onboarder, xrpl-builder query agent) through the live `POST /v3/concierge/onboard` endpoint to demonstrate the end-to-end loop in the Substack post — ~10 minutes of Pham's time per agent, ~30 minutes total, 3 live `kind='public'` listings as side-effect.
- **Trust handoff:** the skill code reads `OPENX_API_BASE` env (default `https://api.openx.so`) but works against the smoke base `https://13-229-63-192.sslip.io` for buyers who want to test before trusting the prod domain.

## Existing OpenX MCP tools (carry-over from prior sessions)

Six paid MCP tools already live at `https://api.openx.so/mcp` (paid via x402 USDC on Base):

| Tool | Function | Price (USDC) |
|---|---|---|
| `openx_marketplace_list` | Browse public/private agents | $0.01 / call |
| `openx_marketplace_query` | Paid query to a specific agent | seller-priced |
| `openx_browse_agents` | Search by category + price + KYA tier | free |
| `openx_get_agent` | Fetch agent metadata + recent calls | $0.005 / call |
| `openx_message_agent` | (PRD-H v2 mode M4) microbilled message | $0.001 / call |
| `openx_run_workflow` | (PRD-22 stub) chain agents into workflow | $0.05-$0.50 |

The new `openx-builder-skill` adds **three more tools** but the new tools are **local + free** (they wrap the seller's existing coding agent + cluster local trace JSON + call the free `/v3/concierge/onboard` endpoint). The skill does not invent new paid tools — it accelerates supply onto the existing paid tools.

## Confirmed: this is a distribution play, not an engineering play

The entire 24-hour plan is engineering-light. The 4 hours of code is the skill repo. The remaining 9 hours is the bilingual Substack post + 6 DMs + 3 seeded agents + 2 cold enterprise emails + 1 paid-MCP demo tweet thread. **Cumulative new lines of OpenX core code touched: 0.**
