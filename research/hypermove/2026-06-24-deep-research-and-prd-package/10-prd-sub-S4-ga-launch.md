# 10 — Sub-PRD S4: GA Launch + Substack #17 (Jul 23-30)

> **For agentic workers:** REQUIRED SUB-SKILL: writing-plans.

**Goal:** Take `hypermove.dev` to production GA — DNS live on Hetzner VPS, HTTPS via Caddy, all 8 routes serving p95 < 1s, Substack #17 published Mon Aug 3 with the 30-day build retro, 8 outbound DMs sent to named contacts, 4th Vietnamese tutorial live, and Day-30 KPIs measured + Substack #18 retro drafted.

**Architecture:** Production deployment is the same `docker-compose.yml` already used by WebMCP v0.3, extended with the hypermove-site service. Telemetry via PostHog OSS self-hosted on the same VPS. Outbound DMs scripted via individual personal outreach (no automation). The Substack post drafts are written manually following the 06-15 bd-team agent-OS pattern.

**Tech Stack:** Caddy production · Hetzner VPS · PostHog OSS · Substack post (Markdown) · Vietnamese tutorial (Markdown + Notion).

**Pham hours:** ~16h over 8 days = 2.0h/day.

---

## Files in S4

- Modify: `deploy/Caddyfile` — production block for `hypermove.dev`
- Modify: `docker-compose.yml` — add `hypermove-site` service
- Create: `apps/hypermove-site/Dockerfile`
- Create: `apps/hypermove-site/healthcheck.sh`
- Create: `apps/hypermove-site/src/app/api/telemetry/route.ts` — PostHog ingestion proxy
- Create: `bd-team/research/hypermove/2026-06-24-deep-research-and-prd-package/16-substack-17-launch-post-draft.md`
- Create: `bd-team/research/hypermove/2026-06-24-deep-research-and-prd-package/17-vietnamese-tutorial-4-draft.md`
- Create: `bd-team/research/hypermove/2026-06-24-deep-research-and-prd-package/18-outbound-dms-batch.md`

---

## Task list (18 bite-sized tasks)

### Task 39: Production Dockerfile for hypermove-site

- [ ] **Step 39.1: Author** `apps/hypermove-site/Dockerfile` (Next.js standalone output mode, multi-stage build, distroless runtime).

- [ ] **Step 39.2: Build** locally — `docker build -t hypermove-site:latest apps/hypermove-site/`.

- [ ] **Step 39.3: Commit** — `feat(hypermove-site): production Dockerfile`.

### Task 40: docker-compose addition

- [ ] **Step 40.1: Modify** `web-mcp/docker-compose.yml` — add `hypermove-site` service depending on `api` and `mcp-host`. Internal port 3003, no public port (Caddy fronts it).

- [ ] **Step 40.2: Commit** — `feat(docker-compose): hypermove-site service`.

### Task 41: Caddy production block

- [ ] **Step 41.1: Verify** `deploy/Caddyfile` `hypermove.dev` block (from Task 27).

- [ ] **Step 41.2: Add** ACME auto-HTTPS issuance for `hypermove.dev` (Caddy default).

- [ ] **Step 41.3: Add** `hypermove.dev` to DNS at the registrar — A record to Hetzner VPS IP.

- [ ] **Step 41.4: Deploy** — `ssh hetzner-vps "cd web-mcp && git pull && docker compose up -d --build"`.

- [ ] **Step 41.5: Verify** `curl https://hypermove.dev/health` and `curl https://hypermove.dev/.well-known/webmcp.json` return 200.

- [ ] **Step 41.6: Commit** — `feat(caddy): production hypermove.dev block + ACME`.

### Task 42: PostHog OSS for telemetry

- [ ] **Step 42.1: Add** `posthog` service to `docker-compose.yml`.

- [ ] **Step 42.2: Author** `src/app/api/telemetry/route.ts` — proxies typed events to PostHog with sanitized headers.

- [ ] **Step 42.3: Instrument** the 11 telemetry events from the 06-23 brief §10 (`hero_view`, `code_tab_switched`, `demo_animation_complete`, `agent_panel_opened`, `cta_clicked`, `portal_step_completed`, `scan_completed`, `bundle_downloaded`, `mcp_call`, `payment_settled`, `payout_executed`).

- [ ] **Step 42.4: Verify** events stream to PostHog dashboard.

- [ ] **Step 42.5: Commit** — `feat(hypermove-site): PostHog telemetry pipeline`.

### Task 43: Substack #17 launch post draft

- [ ] **Step 43.1: Author** the post `16-substack-17-launch-post-draft.md` covering:
  - Lede: *"30 days ago, GOAT Network funded my n-payment SDK under the HyperMove brand. Today, hypermove.dev is live."*
  - The 3 architectural ideas verbatim from the GOAT article (keys, BTC-treasury, five-lines)
  - The 8 routes + 35 features tour
  - The Mode A / Mode B duality
  - 4 published Vietnamese tutorials with links
  - 5 seed Mode B dApps with screenshots
  - The Day-30 KPIs (vs target)
  - **Explicit: no Kinetic citation in the post.** Kinetic referenced only in a single footnote about the GOAT article quote provenance.
  - CTA: "Register your dApp on hypermove.dev/registry today"

- [ ] **Step 43.2: Review** the draft against the 06-23 brief headline language; verify the locked sentence is reused verbatim.

- [ ] **Step 43.3: Schedule** publish for Mon Aug 3 09:00 GMT+7.

### Task 44: Vietnamese tutorial #4 draft + publish

- [ ] **Step 44.1: Write** *"Đăng ký dApp của bạn trên hypermove.dev/registry"* — ~1 200 words, screenshots from `/registry` + `/portal` step 4, target audience: sqrDAO + Risein + Superteam VN.

- [ ] **Step 44.2: Publish** to phamnim.substack.com + Notion mirror.

### Task 45: 8 outbound DMs

The 8 named contacts and the DM templates:

- [ ] **Step 45.1: DM Kevin Liu** (`@kevinliu` on X) — *"hypermove.dev is live. Want to align on a /about/hypermove-x-goat cross-link page + a $25-75K expansion grant for v2 (multi-language SDK ports + Vietnamese DevRel chair)?"*

- [ ] **Step 45.2: DM Ben** (`@0x1164`) — *"Day-30 KPIs hit. Live demo at hypermove.dev. Want to schedule the expansion conversation?"*

- [ ] **Step 45.3: DM Tara** (Google Chrome DevRel) — *"We're the only WebMCP-enabled dApp on the agent-payment stack. Day-30 KPIs: 25 Mode B dApps, 1000 npm DLs/wk. Want to schedule a Chrome 146 integration review?"*

- [ ] **Step 45.4: DM Anthropic Skills** team — *"Our 4-file Mode A bundle and our hosted-proxy Mode B are both Claude-Desktop-installable today. Want to feature hypermove.dev in the Skills Catalog?"*

- [ ] **Step 45.5: DM Cursor MCP** team — *"Cursor can install hypermove.dev/registry entries in one click. Want a partner co-mkt post?"*

- [ ] **Step 45.6: DM Cloudflare AI Labs** — *"WebMCP v0.2 honesty envelope ships today on hypermove.dev. Want to review against the Cloudflare RFC 9457 mapping?"*

- [ ] **Step 45.7: DM Datacamp / freeCodeCamp** — *"We're the live counter-example to the freeCodeCamp 'WebMCP is a 0% adoption standard' Jun 2026 piece. Want a follow-up co-write?"*

- [ ] **Step 45.8: DM Rafael / Bright Data** — *"hypermove.dev is the proxy-WebMCP destination for any agent that hits Cloudflare AI Labyrinth fake content. Want to align?"*

- [ ] **Step 45.9: Log** every DM into `18-outbound-dms-batch.md` with reply tracking.

### Task 46: Day-30 KPI measurement

- [ ] **Step 46.1: Pull** the 30-day PostHog data — paid_calls/day, npm DLs/wk, Mode B registrations, unique visitors, conversion funnel.

- [ ] **Step 46.2: Compare** against the master PRD §4 Day-30 targets.

- [ ] **Step 46.3: Write** the 30-day retro into `bd-team/research/hypermove/2026-07-30-day-30-retro/` (future session).

### Task 47: S4 ship-gate

- [ ] **Step 47.1: Run** the full test suite — all green.

- [ ] **Step 47.2: Production smoke** — visit every route on `https://hypermove.dev`, verify <1s p95 on each.

- [ ] **Step 47.3: Substack #17** scheduled + previewed.

- [ ] **Step 47.4: All 8 DMs** sent.

- [ ] **Step 47.5: Tag** `git tag s4-shipped` and push.

- [ ] **Step 47.6: Update** the workspace README and topic README with Day-30 numbers.

---

## Acceptance criteria (S4 ship-gate)

- ✓ `https://hypermove.dev` returns 200 on all 8 routes with HTTPS valid.
- ✓ All telemetry events stream to PostHog.
- ✓ Substack #17 scheduled to publish Mon Aug 3 09:00 GMT+7.
- ✓ Vietnamese tutorial #4 published.
- ✓ All 8 outbound DMs sent + tracking sheet populated.
- ✓ Day-30 KPIs measured + retro drafted.
- ✓ All tests pass; Pham time logged ≤16h.

End of S4 sub-PRD.
