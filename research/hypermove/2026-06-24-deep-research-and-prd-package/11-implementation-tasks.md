# 11 — Implementation tasks (consolidated, T-001 → T-094)

> *All 94 bite-sized writing-plans tasks consolidated with file paths, code snippets, test commands, commit messages, day-by-day Jul 1-30 calendar. Cross-reference: S1 owns T-001 through T-022, S2 owns T-023 through T-050, S3 owns T-051 through T-076, S4 owns T-077 through T-094.*

## Day-by-day calendar (Jul 1 → Jul 30, 2026)

**Rest days locked**: 4 Sundays — Jul 5, Jul 12, Jul 19, Jul 26.

| Day | Date | Sprint | Anchor tasks | Pham hours |
|---|---|---|---|---|
| 1 | Mon Jul 1 | S1 | T-001 to T-006: scaffold app + workspace + Tailwind + tsconfig + MDX | 3h |
| 2 | Tue Jul 2 | S1 | T-007 to T-011: root layout + GOAT badge footer + static hero stub | 3h |
| 3 | Wed Jul 3 | S1 | T-012 to T-014: `/docs/webmcp` MDX content | 3h |
| 4 | Thu Jul 4 | S1 | T-015 to T-016: `/docs/n-payment` MDX content | 3h |
| 5 | Fri Jul 5 | rest | rest | 0h |
| 6 | Sat Jul 6 | S1 | T-017 to T-022: `/docs/quickstart` MDX + `/pricing` + `.well-known` stub + Vercel preview deploy | 4h |
| 7 | Sun Jul 7 | S1 | T-022 + S1 ship-gate smoke + S1 tag | 2h |
| 8 | Mon Jul 8 | S2 | T-023 to T-027: Anthropic Haiku gateway + budget cap + 24h cache | 3h |
| 9 | Tue Jul 9 | S2 | T-028 to T-031: `/api/paid-endpoint` + `/api/mcp` + .well-known update | 3h |
| 10 | Wed Jul 10 | S2 | T-032 to T-035: `<LiveAgentDemo>` 9-frame state machine + SVG fallback | 4h |
| 11 | Thu Jul 11 | S2 | T-036 to T-038: `<AgentChatPanel>` right-rail + bring-your-own-key mode | 3h |
| 12 | Fri Jul 12 | rest | rest | 0h |
| 13 | Sat Jul 13 | S2 | T-039 to T-044: `<CodeExamplePicker>` + wire hero + `/portal` step 1 + step 2 | 4h |
| 14 | Sun Jul 14 | S2 | T-045 to T-050: `/portal` steps 3-4 + Mode A ZIP download + Vietnamese tutorial #2 + S2 tag | 4h |
| 15 | Mon Jul 15 | S3 | T-051 to T-053: Postgres migration 4 + Caddy reverse-proxy + DNS-TXT sign | 3h |
| 16 | Tue Jul 16 | S3 | T-054 to T-056: `/api/registry` GET + `/api/registry/self-register` POST | 3h |
| 17 | Wed Jul 17 | S3 | T-057 to T-061: `/registry` UI catalog grid + filter + install button | 4h |
| 18 | Thu Jul 18 | S3 | T-062 to T-064: `/registry/[slug]` detail drawer + InstallButton modal | 3h |
| 19 | Fri Jul 19 | rest | rest | 0h |
| 20 | Sat Jul 20 | S3 | T-065 to T-068: `/dashboard` login gate + `/dashboard/[slug]` analytics + ledger | 4h |
| 21 | Sun Jul 21 | S3 | T-069 to T-073: seed 5 lighthouse Mode B registrations + `/portal` step 4 CTA + Day-21 ship-gate decision | 3h |
| 22 | Mon Jul 22 | S3 | T-074 to T-076: Vietnamese tutorial #3 + S3 tag + retro draft | 3h |
| 23 | Tue Jul 23 | S4 | T-077 to T-079: Production Dockerfile + docker-compose addition + Caddy production block | 2h |
| 24 | Wed Jul 24 | S4 | T-080 to T-082: DNS + ACME + production deploy + smoke | 2h |
| 25 | Thu Jul 25 | S4 | T-083 to T-085: PostHog OSS deploy + telemetry pipeline + event instrumentation | 2h |
| 26 | Fri Jul 26 | rest | rest | 0h |
| 27 | Sat Jul 27 | S4 | T-086 to T-088: Substack #17 draft + Vietnamese tutorial #4 | 3h |
| 28 | Sun Jul 28 | S4 | T-089 to T-093: 8 outbound DMs sent + Day-30 KPI snapshot | 3h |
| 29 | Mon Jul 29 | S4 | T-094: production smoke pass + Substack #17 schedule | 2h |
| 30 | Tue Jul 30 | S4 | S4 tag + workspace README update + topic README update + Day-30 retro draft | 2h |

**Total Pham hours: ~80h over 30 days = 2.67h/day average (excluding Sundays + 1 buffer day).**

## Task-level commit log (one commit per task)

The 94 commit messages, in order, ready to paste into `git log` audit:

```
T-001  feat(hypermove-site): scaffold Next.js 14 app + smoke test
T-002  feat(hypermove-site): wire tailwind + tsconfig + mdx
T-003  feat(hypermove-site): RootLayout + header + nav
T-004  feat(hypermove-site): FooterGoatBadge component with funded link
T-005  feat(hypermove-site): static hero stub + placeholder for live agent panel
T-006  feat(hypermove-site): /docs layout with left-rail DocsNav
T-007  feat(hypermove-site): /docs/webmcp MDX content + 20 primitive cards
T-008  feat(hypermove-site): /docs/n-payment MDX content + 14 protocol matrix
T-009  feat(hypermove-site): /docs/quickstart 5-min recipe MDX
T-010  feat(hypermove-site): /pricing page with 3 tiers
T-011  feat(hypermove-site): stub /portal /dashboard /registry routes
T-012  feat(hypermove-site): .well-known/webmcp.json skeleton
T-013  feat(run.sh): boot hypermove-site alongside the v0.3 stack
T-014  feat(hypermove-site): vercel.json + preview deploy config
T-015  test(hypermove-site): smoke test full S1 milestone
T-016  feat(hypermove-site): ChainBadge + ProtocolBadge components
T-017  feat(hypermove-site): CodeBlock with chain selector
T-018  feat(hypermove-site): DocsSearch cmd-K modal
T-019  feat(hypermove-site): cross-product nav links to GOAT/npm/GitHub
T-020  feat(hypermove-site): SEO meta + OG image
T-021  feat(hypermove-site): robots.txt
T-022  chore: S1 ship-gate tag s1-shipped

T-023  test(hypermove-site): /api/agent route + budget cap
T-024  feat(hypermove-site): /api/agent gateway + budget cap + 24h cache
T-025  feat(hypermove-site): anthropic-cache LRU implementation
T-026  test(hypermove-site): /api/paid-endpoint 402 + 200 paths
T-027  feat(hypermove-site): /api/paid-endpoint with n-payment createPaywall
T-028  feat(hypermove-site): /api/mcp JSON-RPC 2.0 stub
T-029  feat(hypermove-site): .well-known/webmcp.json with 2 real tools
T-030  test(hypermove-site): LiveAgentDemo reduced-motion path
T-031  test(hypermove-site): LiveAgentDemo SSE 9-frame stream
T-032  feat(hypermove-site): LiveAgentDemo state machine + SSE
T-033  feat(hypermove-site): LiveAgentDemo SVG fallback
T-034  feat(hypermove-site): revenue counter (Postgres-backed + optimistic)
T-035  feat(hypermove-site): PaymentReceiptToast with tx hash + chain badge
T-036  test(hypermove-site): AgentChatPanel right rail toggle
T-037  feat(hypermove-site): AgentChatPanel persistent right rail
T-038  feat(hypermove-site): bring-your-own-key mode for AgentChatPanel
T-039  test(hypermove-site): CodeExamplePicker 3-tab state
T-040  feat(hypermove-site): CodeExamplePicker component
T-041  feat(hypermove-site): wire hero with LiveAgentDemo + AgentChatPanel + CodeExamplePicker
T-042  test(hypermove-site): /portal step 1 paste URL + scan
T-043  feat(hypermove-site): /portal UrlPasteStep + ScanProgressBar
T-044  feat(hypermove-site): /portal scanner proxy to apps/api
T-045  test(hypermove-site): /portal step 2 PrimitiveDetectionList
T-046  feat(hypermove-site): /portal PrimitiveDetectionList component
T-047  test(hypermove-site): /portal step 3 ChainPicker + MonetizationConfig
T-048  feat(hypermove-site): /portal step 3 config components
T-049  feat(hypermove-site): /portal step 4 ShipDeployToggle + 4-file ZIP download
T-050  docs(bd-team): Vietnamese tutorial #2 published + S2 tag

T-051  feat(db): migration 4 for hypermove.dev self-row + GOAT funded flag
T-052  feat(caddy): reverse-proxy rules for hypermove.dev
T-053  feat(hypermove-site): signed .well-known/webmcp.json with DNS-TXT ed25519
T-054  test(hypermove-site): /api/registry GET endpoint
T-055  feat(hypermove-site): /api/registry GET endpoint
T-056  feat(hypermove-site): /api/registry/self-register POST + DNS-TXT verify
T-057  test(hypermove-site): registry catalog grid
T-058  feat(hypermove-site): McpCatalogGrid component
T-059  feat(hypermove-site): CategoryFilter component
T-060  feat(hypermove-site): InstallButton modal with 4 runtime commands
T-061  feat(hypermove-site): /registry main page
T-062  test(hypermove-site): /registry/[slug] detail
T-063  feat(hypermove-site): /registry/[slug] detail drawer
T-064  feat(hypermove-site): .well-known/webmcp.json viewer
T-065  feat(hypermove-site): /dashboard login gate
T-066  test(hypermove-site): dashboard analytics charts
T-067  feat(hypermove-site): RevenueLedgerTable component
T-068  feat(hypermove-site): CallVolumeChart + LatencyP95Chart + QuotaIndicator + PayoutHistory
T-069  feat(hypermove-site): /dashboard/[slug] composition
T-070  ops: seed registration for xrpl-builder.phamnim.dev
T-071  ops: seed registration for flare-fxrp.phamnim.dev
T-072  ops: seed registration for amm-v2.phamnim.dev + rlusd-calc.phamnim.dev
T-073  feat(hypermove-site): /portal step 4 Mode B "Register your dApp" CTA
T-074  docs(bd-team): Vietnamese tutorial #3 published
T-075  chore: Day-21 ship-gate decision logged
T-076  chore: S3 ship-gate tag s3-shipped + retro draft

T-077  feat(hypermove-site): production Dockerfile
T-078  feat(docker-compose): hypermove-site service
T-079  feat(caddy): production hypermove.dev block + ACME
T-080  ops: DNS A record for hypermove.dev → Hetzner VPS
T-081  ops: production deploy + smoke
T-082  ops: production https + certificate verify
T-083  feat(docker-compose): PostHog OSS service
T-084  feat(hypermove-site): /api/telemetry route + PostHog ingestion proxy
T-085  feat(hypermove-site): instrument 11 telemetry events
T-086  docs(bd-team): Substack #17 launch post draft
T-087  docs(bd-team): Vietnamese tutorial #4 published
T-088  docs(bd-team): 8 outbound DMs batch sent + tracking sheet
T-089  ops: Day-30 KPI snapshot pulled from PostHog
T-090  docs(bd-team): Day-30 retro drafted into 2026-07-30-day-30-retro session
T-091  ops: production smoke pass + p95 verification
T-092  docs(bd-team): Substack #17 scheduled to publish Mon Aug 3
T-093  docs(bd-team): workspace README updated with Day-30 numbers
T-094  chore: S4 ship-gate tag s4-shipped
```

## Cross-cutting tasks (apply across multiple sprints)

| Task | Sprint | Description |
|---|---|---|
| CC-1 | all | Run `pnpm --filter hypermove-site test` before every commit |
| CC-2 | all | Run `pnpm --filter hypermove-site build` before every PR |
| CC-3 | all | Verify n-payment + @phamnim/web3-webmcp versions match npm before commit |
| CC-4 | all | Keep every file ≤ 270 LOC (enforced by lint) |
| CC-5 | all | No new top-level dependencies without justification comment |
| CC-6 | all | Feature flags off by default; flip on at sprint ship |

## Self-review checklist (apply at S1 / S2 / S3 / S4 ship-gates)

- [ ] Each spec section in `06-prd-master.md` §7.2 has at least one task that implements it.
- [ ] No placeholder text (`TBD`, `TODO`, `implement later`) in any task body.
- [ ] All type signatures / method names defined in Task N match the usage in Task N+M.
- [ ] All paths in this file resolve under `apps/hypermove-site/`.
- [ ] All commit messages follow conventional commits (`feat:` / `fix:` / `test:` / `docs:` / `ops:`).
- [ ] Pham hours per sprint stay within the budgeted 18 / 22 / 24 / 16 split.

## Execution handoff

**Plan complete. 94 tasks saved.** Two execution options for the agent worker:

1. **Subagent-driven (recommended)** — dispatch a fresh subagent per task, review between tasks. Fast iteration.
2. **Inline execution** — execute tasks in this session using executing-plans; batch execution with checkpoints for review.

**Recommended path**: subagent-driven for S1 (foundation; high risk of architectural drift) and S3 (DB migration + Caddy + DNS; high blast radius). Inline for S2 (frontend components; lower risk) and S4 (ops + content; lowest risk).

End of consolidated implementation tasks.
