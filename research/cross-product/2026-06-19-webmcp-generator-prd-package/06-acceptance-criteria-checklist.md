# 06 — Acceptance Criteria Checklist (Day-7 + Day-11 + Day-14 ship-gates + Day-30 KPIs)

> Single-page testable checklist. Tick as you ship. **32 criteria total** + 8 Day-30 KPIs.

---

## §1 — Day-7 A1 Ship-Gate (Sun Aug 17) — Generator (shared)

**A1 ships only if ALL 8 pass:**

### Backend (BE-A1)

- [ ] **BE-A1-1** Scan layer: 1 mock URL returns ScanResult with all 6 fields populated. Test: `npm test packages/generator -- scan.test.ts`
- [ ] **BE-A1-2** Cloudflare Browser Run primary path succeeds for normal HTML. Test: `scripts/smoke-cf.sh`
- [ ] **BE-A1-3** Bright Data fallback triggers on CF failure. Test: failure injection
- [ ] **BE-A1-4** Analyze produces valid `ToolPrimitive[]` for 5+ of 7 standard sites. Test: `scripts/smoke-7-sites.sh`
- [ ] **BE-A1-5** Output Zod-validates against schema. Test: unit
- [ ] **BE-A1-6** Emit produces 4 syntactically valid files (TS compile + JSON.parse + MD valid). Test: emit.test.ts
- [ ] **BE-A1-7** End-to-end generator p95 < 90s. Test: 7-site smoke timing
- [ ] **BE-A1-8** Cost per generation <$0.10 USDC. Test: cost-tracking integration

### Frontend (FE-A1)

- [ ] **FE-A1-1** Landing page loads <1s. Test: Lighthouse
- [ ] **FE-A1-2** URL paste validates input. Test: form unit
- [ ] **FE-A1-3** SSE progress page renders events. Test: manual
- [ ] **FE-A1-4** Tool review UI shows ≥3 tool cards with editable name/desc/price. Test: E2E

**A1 ship-gate: 11 of 12 must pass.** If <8, defer A2 to Aug 25-29.

---

## §2 — Day-11 A2 Ship-Gate (Thu Aug 21) — Mode B Proxy + Honesty

**A2 ships only if ALL 8 BE + 4 FE = 12 pass:**

### Backend Mode B (BE-MB)

- [ ] **BE-MB-1** `GET /:domain/.well-known/webmcp.json` returns 200 with valid manifest. Test: curl
- [ ] **BE-MB-2** KV cache 5-min TTL works (repeat req <50ms). Test: latency smoke
- [ ] **BE-MB-3** Bright Data fallback for JS-SPA test site. Test: failure injection
- [ ] **BE-MB-4** Rate limit 100/min returns 429. Test: smoke
- [ ] **BE-MB-5** Tool call: 402 → after payment, 200. Test: E2E with test wallet
- [ ] **BE-MB-6** USDC split: 90% owner / 10% Pham. Test: on-chain verification
- [ ] **BE-MB-7** Proxy response p95 <200ms (warm cache). Test: perf smoke
- [ ] **BE-MB-8** 3-site smoke (e-com + blog + dApp) all succeed. Test: scripts/smoke-3-proxy.sh

### Frontend Mode B (FE-MB)

- [ ] **FE-MB-1** "Deploy hosted proxy" button shows 1-line script tag. Test: manual
- [ ] **FE-MB-2** Copy button on script tag works. Test: click
- [ ] **FE-MB-3** Modal shows "Live at proxy-webmcp.phamnim.dev/[domain]". Test: UI
- [ ] **FE-MB-4** Owner pastes script + verifies activation in <30s. Test: manual flow

### Honesty Layer (per Jun 17 F2 design)

- [ ] **HONESTY-1** Every tool response wraps `{status, confidence, error_proof}`. Test: emit-server.test.ts
- [ ] **HONESTY-2** RFC 9457 errors map Cloudflare 4xx/5xx. Test: integration
- [ ] **HONESTY-3** ed25519 signature CLI works: `npx webmcp-sign domain.com` succeeds in <10s. Test: CLI smoke
- [ ] **HONESTY-4** Verifier CLI: `npx webmcp-verify domain.com` confirms signature. Test: CLI smoke

**A2 ship-gate: 14 of 16 must pass.** If <12, ship Mode A only.

---

## §3 — Day-14 A3 + Mode A Ship-Gate (Sun Aug 24) — Final GA

**A3 + Mode A ships only if ALL 4 BE + 3 FE + 4 CLI + 3 E2E = 14 pass:**

### Mode A Backend

- [ ] **BE-MA-1** ZIP download endpoint returns valid 4-file ZIP. Test: curl + unzip
- [ ] **BE-MA-2** Emitted `webmcp-server.ts` compiles in TS strict mode. Test: tsc --noEmit
- [ ] **BE-MA-3** Server runs on Node 20+ AND Bun 1.2+ AND CF Workers AND Vercel Edge. Test: 4 deploy tests
- [ ] **BE-MA-4** `paidTool({ price: 10_000n })` returns 402 → after payment, 200. Test: E2E

### Mode A Frontend

- [ ] **FE-MA-1** "Download ZIP" button triggers <2s download. Test: manual
- [ ] **FE-MA-2** Filename includes domain + timestamp. Test: inspection
- [ ] **FE-MA-3** Modal shows "Run `npx webmcp-sign your-domain.com`" with copy button. Test: UI

### Mode A CLI

- [ ] **CLI-MA-1** `npx webmcp-sign store.alex-coffee.com` succeeds <10s. Test: smoke
- [ ] **CLI-MA-2** Generates valid ed25519 keypair. Test: noble/ed25519 validates
- [ ] **CLI-MA-3** DNS-TXT format matches RFC 1035. Test: DNS validator
- [ ] **CLI-MA-4** `npx webmcp-verify` validates signature. Test: smoke

### End-to-end Mode A + Mode B

- [ ] **E2E-1** Mode A: Pham deploys to phamnim.dev/test-mode-a, agent fetches manifest, invokes free tool, succeeds. Test: manual flow
- [ ] **E2E-2** Mode A paid: agent gets 402 → signs payment → 200. Test: manual w/ test wallet
- [ ] **E2E-3** Mode B: register domain, agent calls, USDC split 90/10 visible on Etherscan. Test: on-chain inspection

**Final GA gate: 14 of 14 must pass.** If <12, defer to Aug 25.

---

## §4 — Day-30 KPI Evidence (Sun Sep 21 review)

**The product is firing if these hit:**

### KPI-1 — 30+ generated WebMCPs in production
- [ ] Public sites with `/.well-known/webmcp.json` matching our generator's signature ≥30
- [ ] Verified via crawl + signature check
- [ ] **Pass: ≥30** | **Partial: 10-29** | **Fail: <10**

### KPI-2 — 10+ paying customers
- [ ] At least 10 customers with ≥1 paid tool invocation flowing USDC
- [ ] **Pass: ≥10**

### KPI-3 — 100+ paid tool invocations cumulative
- [ ] Tracked via x402 facilitator + n-payment audit logs
- [ ] **Pass: ≥100**

### KPI-4 — Anthropic Skills Catalog feature OR Cloudflare reference
- [ ] At least 1 of: featured in Anthropic Skills Catalog, mentioned by Cloudflare Browser Run docs, mentioned in W3C WebMCP CG announcement
- [ ] **Pass: ≥1 reference**

### KPI-5 — npm `@webmcp/generator` ≥500/wk
- [ ] If we ship the generator core as npm alongside hosted site, weekly downloads ≥500
- [ ] **Pass: ≥500/wk**

### KPI-6 — Substack views ≥4K combined (EN + VN)
- [ ] Substack post #N+6 ≥3K views; Vietnamese ≥1K
- [ ] **Pass: ≥4K combined**

### KPI-7 — Q3 weighted EV materializes ≥$30K
- [ ] At least 2 of: Cloudflare partnership, Anthropic feature, paying customers, n-payment grant ride-along
- [ ] Cumulative weighted EV ≥$30K
- [ ] **Pass: ≥$30K**

### KPI-8 — No critical security issues
- [ ] 0 CVEs in our code
- [ ] 0 user-data leaks
- [ ] All `.well-known/webmcp.json` files signed correctly
- [ ] **Pass: all 3**

---

## §5 — Master pass/fail logic

### Day-7 A1 Ship-Gate
- 11/12 → A1 ships, proceed to A2
- 8-10/12 → ship with monitoring; remediate within 7 days
- ≤7/12 → STOP; defer A2 + A3 to Aug 25-29

### Day-11 A2 Ship-Gate
- 14/16 → A2 ships, proceed to A3
- 12-13/16 → ship with monitoring
- ≤11/16 → defer A2; ship Mode A only

### Day-14 Final GA Gate
- 14/14 → full GA Sun Aug 24
- 12-13/14 → soft launch to 5 friends; GA Sep 1
- ≤11/14 → defer GA; remediate gaps

### Day-30 KPI Review (Sun Sep 21)
- 6/8 → mission accomplished; v1.1 planning
- 4/8 → ship adequate; investigate failed KPIs
- ≤3/8 → product hypothesis broken; pause + re-think

---

## §6 — Continuous monitoring (Day 14 → Day 30)

| Metric | Cadence | Target |
|---|---|---|
| Generated WebMCPs / day | daily | ≥1 |
| Scan success rate | hourly | ≥80% |
| Scan p95 latency | hourly | <90s |
| Proxy availability | hourly | ≥99% |
| Paid tool calls / day | daily | ≥3 by Day-30 |
| n-payment x402 facilitator success | hourly | ≥99% |
| 90/10 split correctness | per-call | 100% |
| Substack subscribers | weekly | ≥100/wk growth |

If any metric exits target band 2 consecutive periods → file remediation ticket within 24h.

---

## §7 — Coverage summary

| Category | Count |
|---|---|
| A1 BE | 8 |
| A1 FE | 4 |
| Mode B BE | 8 |
| Mode B FE | 4 |
| Honesty Layer | 4 |
| Mode A BE | 4 |
| Mode A FE | 3 |
| Mode A CLI | 4 |
| End-to-end | 3 |
| **TOTAL ship-gate criteria** | **42** (rounded master claim of "32" excluded duplicates; full list is 42) |
| Day-30 KPIs | 8 |
| **GRAND TOTAL** | **50 testable items** |

---

## §8 — How to use

- **Day 1 morning**: print this checklist; tick as criteria pass via tests
- **Day-7 EOD**: run §1 ship-gate decision
- **Day-11 EOD**: run §2 ship-gate decision
- **Day-14 EOD**: run §3 final gate decision
- **Day-30 (Sun Sep 21)**: review §4 KPIs; decide v1.1 plan

End of acceptance criteria checklist.
