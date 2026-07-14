# 09 — Sub-PRD S3: Mode B Hosted + Registry + Dashboard (Jul 15-22)

> **For agentic workers:** REQUIRED SUB-SKILL: writing-plans.

**Goal:** Wire the existing WebMCP v0.2 Mode B hosted-proxy (mcp-host at port :3002) into the `hypermove.dev` domain via Caddy reverse-proxy, ship the `/registry` public catalog (with `hypermove.dev` itself as registration #1, eat-own-dog-food), ship the `/dashboard` per-MCP analytics page with on-chain USDC payout history, and seed 5 lighthouse Mode B registrations from Pham's own portfolio.

**Architecture:** Caddy routes `https://hypermove.dev/h/*` → `localhost:3002/h/*` (the existing mcp-host). One new Postgres migration flags hypermove.dev's self-row. `/registry` reads from `webmcp.mcp_servers` filtered to `mode='B'`. `/dashboard/<slug>` reads from `webmcp.revenue_ledger` joined to `webmcp.payout_history`.

**Tech Stack:** Caddy reverse proxy + DNS · existing WebMCP mcp-host package · Postgres migration 4 (`20260715000001_hypermove_dev_owner.sql`) · Recharts for charts.

**Pham hours:** ~24h over 8 days = 3.0h/day.

---

## Files in S3

- Create: `web-mcp/supabase/migrations/20260715000001_hypermove_dev_owner.sql`
- Create: `apps/hypermove-site/src/app/registry/page.tsx` (~220 LOC)
- Create: `apps/hypermove-site/src/app/registry/[slug]/page.tsx` (~140 LOC — detail drawer)
- Create: `apps/hypermove-site/src/components/registry/{McpCatalogGrid,McpDetailDrawer,CategoryFilter,InstallButton}.tsx` (~70 LOC each)
- Create: `apps/hypermove-site/src/app/dashboard/page.tsx` (~80 LOC — login gate + per-MCP list)
- Create: `apps/hypermove-site/src/app/dashboard/[slug]/page.tsx` (~280 LOC — analytics + ledger)
- Create: `apps/hypermove-site/src/components/dashboard/{RevenueLedgerTable,CallVolumeChart,LatencyP95Chart,QuotaIndicator,PayoutHistory}.tsx` (~100 LOC each)
- Create: `apps/hypermove-site/src/app/api/registry/route.ts` (~60 LOC — GET catalog)
- Create: `apps/hypermove-site/src/app/api/registry/self-register/route.ts` (~80 LOC — POST hypermove.dev registers itself)
- Modify: `deploy/Caddyfile` — add `hypermove.dev` reverse-proxy rules
- Modify: `apps/hypermove-site/public/.well-known/webmcp.json` — sign with ed25519 DNS-TXT
- Modify: `apps/hypermove-site/src/app/portal/page.tsx` — add Mode B "Register your dApp" CTA at step 4

---

## Task list (26 bite-sized tasks)

### Task 26: Postgres migration for hypermove.dev self-registration

- [ ] **Step 26.1: Write the migration**

```sql
-- web-mcp/supabase/migrations/20260715000001_hypermove_dev_owner.sql
ALTER TABLE webmcp.mcp_servers
  ADD COLUMN IF NOT EXISTS is_hypermove_self BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS goat_funded BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS verified_dns_txt TEXT;

CREATE INDEX IF NOT EXISTS idx_mcp_servers_mode_b_verified
  ON webmcp.mcp_servers (mode, verified_dns_txt)
  WHERE mode = 'B';

INSERT INTO webmcp.mcp_servers (slug, domain, mode, is_hypermove_self, goat_funded, owner_user_id, created_at)
VALUES ('hypermove-dev', 'hypermove.dev', 'B', TRUE, TRUE,
  (SELECT id FROM webmcp.users WHERE email = 'pham@phamnim.dev' LIMIT 1),
  NOW())
ON CONFLICT (slug) DO NOTHING;
```

- [ ] **Step 26.2: Test** — run migration against `.run-data/pg/` embedded Postgres; verify the row exists.

- [ ] **Step 26.3: Commit** — `feat(db): migration 4 for hypermove.dev self-row + GOAT funded flag`.

### Task 27: Caddy reverse-proxy for hypermove.dev/h/*

- [ ] **Step 27.1: Modify** `deploy/Caddyfile`:

```caddyfile
hypermove.dev {
    # Marketing pages and dynamic content -> hypermove-site Next.js
    handle / {
        reverse_proxy hypermove-site:3003
    }
    handle /docs/* { reverse_proxy hypermove-site:3003 }
    handle /pricing { reverse_proxy hypermove-site:3003 }
    handle /portal* { reverse_proxy hypermove-site:3003 }
    handle /dashboard* { reverse_proxy hypermove-site:3003 }
    handle /registry* { reverse_proxy hypermove-site:3003 }
    handle /.well-known/* { reverse_proxy hypermove-site:3003 }
    handle /api/agent* { reverse_proxy hypermove-site:3003 }
    handle /api/paid-endpoint { reverse_proxy hypermove-site:3003 }
    handle /api/mcp { reverse_proxy hypermove-site:3003 }
    handle /api/registry* { reverse_proxy hypermove-site:3003 }

    # Mode B hosted-proxy -> existing mcp-host
    handle /h/* {
        reverse_proxy mcp-host:3002
    }

    # Webhooks pass through to existing apps/api
    handle /api/webhooks/* { reverse_proxy api:3001 }
}
```

- [ ] **Step 27.2: Test** locally with `caddy run --config deploy/Caddyfile --adapter caddyfile` after adding `127.0.0.1 hypermove.dev` to `/etc/hosts`.

- [ ] **Step 27.3: Commit** — `feat(caddy): reverse-proxy rules for hypermove.dev`.

### Task 28: ed25519 self-signing of `hypermove.dev/.well-known/webmcp.json`

- [ ] **Step 28.1: Generate** the keypair via `npx web3-webmcp sign hypermove.dev` (existing v0.2 CLI).

- [ ] **Step 28.2: Add** the DNS-TXT record at the registrar.

- [ ] **Step 28.3: Update** `apps/hypermove-site/public/.well-known/webmcp.json` with the signature.

- [ ] **Step 28.4: Verify** via `npx web3-webmcp verify hypermove.dev` — should print `✓ verified`.

- [ ] **Step 28.5: Commit** — `feat(hypermove-site): signed .well-known/webmcp.json with DNS-TXT ed25519`.

### Task 29: `/api/registry` GET endpoint

- [ ] **Step 29.1: Test the endpoint returns Mode B verified MCPs only**

- [ ] **Step 29.2: Implement** `src/app/api/registry/route.ts` — Postgres query joining `webmcp.mcp_servers` with `webmcp.revenue_ledger` (last-7d count + total).

- [ ] **Step 29.3: Commit** — `feat(hypermove-site): /api/registry GET endpoint`.

### Task 30: `/api/registry/self-register` POST endpoint

- [ ] **Step 30.1: Test rejects non-verified DNS-TXT**

- [ ] **Step 30.2: Implement** — verifies ed25519 signature against the domain's DNS-TXT, then upserts a `webmcp.mcp_servers` row with `mode='B'`, `verified_dns_txt=true`.

- [ ] **Step 30.3: Commit** — `feat(hypermove-site): /api/registry/self-register POST + DNS-TXT verify`.

### Task 31: `/registry` UI (catalog grid + filter)

- [ ] **Step 31.1: Test catalog renders the seed row for hypermove.dev**

- [ ] **Step 31.2: Implement** `src/app/registry/page.tsx` + `src/components/registry/McpCatalogGrid.tsx` — 3-column grid, card-per-domain, shows last-7d calls + ★ rating + 1-click install button.

- [ ] **Step 31.3: Implement** `src/components/registry/CategoryFilter.tsx` — category / chain / protocol / price-tier filters.

- [ ] **Step 31.4: Implement** `src/components/registry/InstallButton.tsx` — modal with copy-paste `claude mcp add` command for Claude Desktop + Cursor + ChatGPT + AWS Bedrock.

- [ ] **Step 31.5: Commit** — `feat(hypermove-site): /registry catalog UI + InstallButton`.

### Task 32: `/registry/[slug]` detail drawer

- [ ] **Step 32.1: Test detail drawer renders 12 tools for the hypermove-dev slug**

- [ ] **Step 32.2: Implement** `src/app/registry/[slug]/page.tsx` — shows full tool list, prices, last-30d call count, install commands, .well-known/webmcp.json viewer.

- [ ] **Step 32.3: Commit** — `feat(hypermove-site): /registry/[slug] detail drawer`.

### Task 33: `/dashboard` login gate + per-MCP list

- [ ] **Step 33.1: Implement** `src/app/dashboard/page.tsx` — Privy login gate + table of MCPs owned by the logged-in user.

- [ ] **Step 33.2: Commit** — `feat(hypermove-site): /dashboard login gate + per-MCP list`.

### Task 34: `/dashboard/[slug]` analytics + ledger + payout history

- [ ] **Step 34.1: Test RevenueLedgerTable renders a row per paid call**

- [ ] **Step 34.2: Implement** `src/app/dashboard/[slug]/page.tsx` composing 5 components:
  - `<RevenueLedgerTable>` — last-100 rows from `webmcp.revenue_ledger`
  - `<CallVolumeChart>` — Recharts bar chart 1d/7d/30d/90d toggle
  - `<LatencyP95Chart>` — Recharts line chart p95 latency 24h
  - `<QuotaIndicator>` — current free quota + Pro tier badge
  - `<PayoutHistory>` — weekly payout history with on-chain tx hashes

- [ ] **Step 34.3: Verify** `/dashboard/hypermove-dev` renders all charts and the ledger for the seed row.

- [ ] **Step 34.4: Commit** — `feat(hypermove-site): /dashboard/[slug] analytics + ledger + payout history`.

### Task 35: Seed 5 lighthouse Mode B registrations

The 5 seed registrations from Pham's existing portfolio (no Kinetic):

1. `hypermove.dev` itself (seed row from migration; demonstrates dog-food)
2. `xrpl-builder.phamnim.dev` (Pham's 23-tool XRPL MCP server)
3. `flare-fxrp.phamnim.dev` (planned operational Flare MCP)
4. `amm-v2.phamnim.dev` (XLS-547 curve simulator)
5. `rlusd-calc.phamnim.dev` (multichain RLUSD calculator)

- [ ] **Step 35.1: For each domain**, generate the DNS-TXT signature + add `<script>` tag to `<head>` + register via the new `POST /api/registry/self-register`.

- [ ] **Step 35.2: Verify** each appears on `/registry` with status ✓ verified.

- [ ] **Step 35.3: Commit** — `feat(hypermove-site): seed 5 lighthouse Mode B registrations`.

### Task 36: Vietnamese tutorial #3 draft + publish

- [ ] **Step 36.1: Write** *"Bán API như paid MCP với x402-USDC"* — ~1 400 words, screenshots from `/dashboard`, target audience: sqrDAO + APAC DAO.

- [ ] **Step 36.2: Publish** to phamnim.substack.com + Notion mirror.

### Task 37: Mode B "Register your dApp" CTA in `/portal` step 4

- [ ] **Step 37.1: Modify** `src/app/portal/page.tsx` step 4 — when the visitor picks "Mode B Hosted", show the 1-line `<script>` paste + a "Register on hypermove.dev/registry" button that calls `/api/registry/self-register` after DNS-TXT verification.

- [ ] **Step 37.2: Commit** — `feat(hypermove-site): /portal step 4 Mode B register CTA`.

### Task 38: S3 ship-gate smoke

- [ ] **Step 38.1: Run** all tests; verify 100% pass.

- [ ] **Step 38.2: Manual click-through** — `/registry` shows 5 verified dApps + hypermove.dev itself; clicking any card opens the detail drawer; `/dashboard/hypermove-dev` shows the live ledger.

- [ ] **Step 38.3: Day-21 ship-gate** — see [`12-pre-mortem.md`](./12-pre-mortem.md). If ≥3 of 5 criteria green, proceed to S4. If <3, freeze S4 and write a 1-page retro.

- [ ] **Step 38.4: Tag** `git tag s3-shipped` and push.

---

## Acceptance criteria (S3 ship-gate)

- ✓ Caddy routes `hypermove.dev/h/*` → mcp-host port 3002.
- ✓ `hypermove.dev/.well-known/webmcp.json` returns a signature that verifies via `npx web3-webmcp verify hypermove.dev`.
- ✓ `/registry` renders ≥5 Mode B verified dApps including hypermove.dev itself.
- ✓ `/dashboard/[slug]` renders revenue ledger + 2 charts + payout history.
- ✓ `/portal` step 4 includes a working "Register on hypermove.dev/registry" CTA.
- ✓ Vietnamese tutorial #3 published.
- ✓ Day-21 ship-gate decision documented.
- ✓ All tests pass; Pham time logged ≤24h.

End of S3 sub-PRD.
