# 07 — Pre-mortem: 5 Tigers + 5 Paper Tigers + 5 Elephants

Standard bd-team stress test. Every plan gets an honest hostile read before ship.

---

## 5 Tigers — the real risks with mitigations

### T1 · Claude Connectors OR ChatGPT Apps rejects the submission

**Probability:** 40%
**Impact:** MEDIUM
**Weighted risk score:** 0.80

**Why it might happen:** stores are cautious about crypto/wallet-adjacent apps. Coinbase Base MCP got in but has Coinbase's brand behind it. Our submission mentions x402 + on-chain payments; reviewer may flag as "crypto wallet." Anthropic Connector Directory policy (per [claude.com/docs/connectors/building/submission](https://claude.com/docs/connectors/building/submission)) states: *"helpful and harmless to users"*. If a reviewer treats stablecoin payment as risky, we get rejected.

**Mitigations:**
1. **Frame the app as "developer tooling," not "crypto wallet."** Copy in submission emphasizes: HyperMove is for developers publishing paid MCP servers; it does not custody user funds; users pay via their own connected wallet (agentic wallet from CDP, MoonPay, Privy, or self-custody).
2. **Pre-submit review via Manifester** (Pedro's compliance service) + **Alpic.ai** for cross-check. Two independent pre-checks catch policy issues before submission.
3. **Backup submission channel via Cursor** — Cursor is more permissive than Claude/ChatGPT. If Anthropic + OpenAI both reject, Cursor listing preserves 30% of distribution value.
4. **Public commit to no-user-funds policy in Terms** — HyperMove custodies no user funds ever; every payment is a user-signed EIP-3009 tx signed via their own wallet.
5. **If rejected, resubmit after 2-week policy iteration.** Not blocking for the sprint ship gate.

### T2 · Anthropic PR to `modelcontextprotocol/ext-apps` sits unmerged for >6 months

**Probability:** 60%
**Impact:** LOW
**Weighted risk score:** 0.60

**Why it might happen:** Anthropic engineering team is small; MCP repo maintainers may prefer their own canonical examples; upstream review cycles are notoriously slow.

**Mitigations:**
1. **PR merge is not on the critical path** — A4 is icing, not core. Sprint ships fine without merge.
2. Even unmerged PR gets Google-indexed for "web3 MCP example" searches. **Passive discoverability wins even without merge.**
3. Community fork strategy: if PR sits >90 days, publish as `hypermove/mcp-web3-example` on our own GitHub with same content + link from README.
4. Ping Anthropic MCP DevRel (Jason Clinton, David Soria Parra) via DM after PR is 4 weeks stale.
5. **Convert-to-Discussion fallback** — even if PR is closed without merge, we can convert it to a GitHub Discussion which stays visible on the repo.

### T3 · `create-hypermove-mcp` gets zero external installs by Day-30

**Probability:** 45%
**Impact:** MEDIUM
**Weighted risk score:** 0.90

**Why it might happen:** `create-mcp-app` from Anthropic has first-mover mindshare; new web3-vertical developers don't know we exist; Vietnamese Substack readers may install once but not use it; the empty-marketplace-curse (no early users → no signal → no more users).

**Mitigations:**
1. **Seed with 3 Pham-owned dApps** — port `hypermove.dev`, `xrpl-hub.phamnim.dev`, and one payment-skill demo to use the template. Immediately 3 installs on Day-1.
2. **Bounty program:** $250 USDC to first 3 external developers who deploy a template-scaffolded MCP + submit to any of the 3 stores. Total cost: $750. Extend to $500 × 5 if Day-15 still <2 organic installs.
3. **APAC DAO Builder Tour 2.0** — first stop pitches use `create-hypermove-mcp` as the demo template. 4-city tour = 4 sessions × 30 attendees = ~120 developer touches.
4. **Cross-post to Anthropic Discord + r/LocalLLaMA + r/mcp + Hacker News Show HN** on ship day (Mon Aug 4).
5. **Vietnamese tutorial cross-links** to concrete Vercel deploy button — reduces friction to <60 seconds.

### T4 · Widget rendering breaks in one host after ship

**Probability:** 30%
**Impact:** MEDIUM
**Weighted risk score:** 0.60

**Why it might happen:** MCP Apps spec is 6 months old; hosts (Claude/ChatGPT/Cursor) each ship rendering with slight quirks; postMessage bidirectional communication is complex; iframe sandbox CSP variance across hosts can break rendering.

**Mitigations:**
1. **Test in all 3 hosts before ship (T-15, T-16, T-17).** Widget scaffold uses `@mcp-ui/server` which handles host-detection automatically.
2. **Client-detection fallback per Pedro's advice** — if `ctx.host !== 'claude-desktop' && ctx.host !== 'cursor' && ctx.host !== 'chatgpt'`, return text-only tool response with structured content only (no widget).
3. **Weekly regression test:** cron on staging pings each host with a test invocation Mon 09:00 UTC.
4. **Widget feature flag** `HYPERMOVE_WIDGETS_ENABLED` — flip to `false` if a host fails; tools still work text-only.
5. **Report bugs upstream** to Anthropic + OpenAI + Cursor via GitHub issues; earn goodwill by being an early production reference.

### T5 · Pham calendar overflow (65h can't fit alongside Sakana + PRD-U + daily briefings)

**Probability:** 55%
**Impact:** HIGH
**Weighted risk score:** 2.75

**Why it might happen:** July 2026 is the most concentrated shipping month in bd-team history. Overlapping sprints:
- **Sakana PRD-S2** (Jul 14-20) — 30h
- **PRD-U OpenX v2** (Aug 4-29) — 170h
- **PRD-V OpenX Seller Portal** (Sep 8-19) — 65h
- **n-payment v0.30 W1-W5** (Jul 1 – Aug 4) — ~40h in this window
- **XRPL/Flare/Stellar daily briefings** — ~30 min/day × 22 days = 11h
- **This HyperMove sprint** — 65h
- **Total in window:** ~276h over 4 weeks = ~69h/week ≈ 15% over 60h/week cap.

**Mitigations:**
1. **Cut A4 (Anthropic PR) from critical path** — 5.75h saved; ship it in mid-Aug post-Substack #19 launch instead. Aggregate score drops 43 → 41 (still workspace 2nd-tier ship-ready).
2. **Compress Sakana PRD-S2 → 4 days** by borrowing 30% code from PRD-U4 (auto-dream loop).
3. **Delay Vietnamese tutorial to Week 6** (Aug 10) — 2h saved from ship-week.
4. **Batch daily briefings to alternating days** (Mon-Wed-Fri instead of daily) — 5h saved over 22 days.
5. **Mandatory hard cap** — if the sprint hits 50h by end-of-week-2 and A1 is incomplete, freeze A2 + A3 + A4 and ship only A1. That's still 26/45 → 44/45 primary anchor, which is workspace top-tier by itself.
6. **Weekly check-in Fri 5pm** with self: if Sun rest days start slipping, immediately cut scope.

---

## 5 Paper Tigers — worries that shouldn't drive scope

### P1 · "We need to ship a hosted MCP cloud like Manifest to compete."

**Dismissed:** Manifest YC S25 has 8M+ downloads + $5M+ funding + 6-month head start on the tooling. Head-on competition wastes 6+ weeks of engineering that would be spent as their partner is a better economic move (they benefit from HyperMove submissions, we benefit from their SDK).

### P2 · "Widget UI is just polish; text-only MCP is enough."

**Dismissed:** Widget UI is the killer feature that maps HyperMove to the paradigm shift Pedro described — "AI apps are the new browsers." Text-only MCPs are commoditized. Widget-first paid MCPs on the 3 stores = distribution wave that closes Q4 2026.

### P3 · "Chrome WebMCP will replace all this in 6 months."

**Dismissed:** WebMCP is browser-native + agent-host-agnostic. MCP Apps widgets render inside the agent host's iframe. They are complementary primitives, not competitors. HyperMove's manifest already declares both (`.well-known/webmcp.json` covers WebMCP; the same server serves the MCP-over-JSON-RPC endpoint for MCP Apps hosts). Chrome 146 is Canary + one browser. MCP Apps is 5+ hosts today.

### P4 · "Just wait for x402 v3 / MCP Apps v2 to stabilize."

**Dismissed:** Coinbase and Anthropic ship weekly. Waiting for v3 is a permanent losing move — the ecosystem will always be moving. We ship on `MCP_PROTOCOL_VERSION = '2025-11-25'` which is the stable pinned version in n-payment. If MCP Apps ships v1.2 with breaking changes (unlikely for 6+ months), we upgrade in a 1-day patch.

### P5 · "Vietnamese-language DevRel is too small a market to matter."

**Dismissed:** APAC DAO 3 000+ members + sqrDAO 100 active + Superteam VN 1K+ + Risein 400K global with 60K APAC = ~64K+ addressable developers. Zero of the 7 competing web3 MCPs ships a Vietnamese-language tutorial. This is not a market-size play; it is a **structural moat** (F12 contrarian-defensible) that requires 12+ months for anyone to replicate. And Vietnamese SMB buyers (F1 cash flow) via APAC DAO Tour 2.0 = the $2-10K/mo pilot lane.

---

## 5 Elephants — big scary things we should look at directly

### E1 · Pham single-point-of-failure across 4+ concurrent sprints

**Named + faced:** In Jul-Sep 2026, Pham is solo on: this HyperMove sprint + Sakana PRD-S2 + PRD-U OpenX v2 + PRD-V OpenX portal + n-payment v0.30 + daily briefings (XRPL/Flare/Stellar/GOAT). If a family emergency, health issue, or 3-day power outage hits, all 4 sprints slip simultaneously. There is no bench. **Mitigation:** every sprint ships behind feature flags for byte-identical rollback; nothing in flight blocks anything else in flight; the workspace README is updated after each ship-gate so a replacement engineer can pick up from a state snapshot. Consider: hire a part-time engineer $2K/mo from OpenX PRD-U revenue Q4.

### E2 · Store submission rejections could permanently harm reputation

**Named + faced:** If Anthropic Connectors rejects with a public-facing reason like "handles user funds without appropriate custody," that reason gets Google-indexed for "HyperMove" searches. Damage lasts months. **Mitigation:** submissions go under an internal review name first ("HyperMove Payments Beta"), get pre-verified via Manifester/Alpic, and only escalate to public listing after 2 rounds of internal iteration. Any rejection reason is treated as bug + immediately fixed + resubmitted; we do not publish about a rejection until after we've published about the acceptance.

### E3 · The `-32402 payment-required` JSON-RPC error code is a custom extension, not ratified

**Named + faced:** n-payment's `JSONRPC_PAYMENT_REQUIRED = -32402` is our own extension mirroring HTTP 402. If Anthropic ratifies a different code (e.g., `-32001` in the standard "Server error" range), our clients would need to migrate. **Mitigation:** the constant is exported from n-payment (`import { JSONRPC_PAYMENT_REQUIRED } from 'n-payment/agent'`) — clients import the constant, not the number. When Anthropic ratifies, we bump n-payment; all downstream code is unaffected. Also: submit an SEP to Anthropic proposing `-32402` as the canonical code for payment-required.

### E4 · MCP Apps widget iframe sandboxing may leak wallet state cross-origin

**Named + faced:** Widgets are iframes with sandbox restrictions. If a widget renders a wallet-connect UI (Privy modal), the parent host may see the connection via postMessage. Depending on how Claude Desktop's Electron shell handles cross-origin postMessage, sensitive wallet state may be observable. **Mitigation:** widgets never render wallet connect UIs directly. Payment signing happens in the user's native wallet extension (Rabby, MetaMask) which lives in a separate browser context. The widget shows the *state* of a payment, not the private key path. Explicit CSP `Content-Security-Policy: sandbox allow-scripts allow-popups` on widget HTML forbids form submission and cross-origin fetch.

### E5 · If HyperMove becomes popular, incumbent stacks will fork the pattern

**Named + faced:** After A1 + A2 + A3 + A4 ship + Substack #19 attracts 5K+ views, Coinbase's Base MCP team can look at our widget code (it's MIT open source) and ship an identical MCP Apps widget for their Coinbase-only MCPs within 2-4 weeks. So can Ripple. So can Stripe MPP. **Mitigation:** the 5-primitive moat (see [`00-tldr.md`](./00-tldr.md)) means Coinbase can copy 4 of 5 (all except Vietnamese DevRel), Ripple can copy 3 of 5, Stripe MPP can copy 2 of 5. We stay ahead by: (a) shipping v0.5 with 5-6 more chains as adapters, (b) growing Vietnamese cohort by 3× in 90 days, (c) doubling-down on `create-hypermove-mcp` as the seed distribution channel, (d) inking one enterprise pilot in Q4 that locks in a $2-10K/mo customer. **The window is finite (~6-9 months) but real, and we should treat every ship day like it's the last one before Coinbase copies.**

---

## Aggregate weighted risk score

| Category | Weighted score |
|---|---|
| T1 rejection | 0.80 |
| T2 slow PR | 0.60 |
| T3 zero installs | 0.90 |
| T4 widget breaks | 0.60 |
| T5 Pham overflow | 2.75 |
| **Total** | **5.65 / 15** |

**Below the 6/15 ship-it threshold.** The dominant risk is T5 (Pham calendar overflow), which is mitigated by feature flags + cut-A4 fallback + hard-cap 50h rule.

---

## Ship-gate decision framework

Ship the sprint if red says YES to all 3 of:

1. Can Pham commit ≥50h to the sprint over Jul 13 – Aug 3?
2. Do we agree the 3-store submission window will tighten Q4 2026 (i.e., getting in now = better than getting in Q4)?
3. Are we comfortable that a T1 rejection outcome does not permanently damage our reputation?

If YES to 3: sprint W1 + W2 + W3 = full 4-anchor ship as scoped.
If YES to 2: cut A4; ship A1 + A2 + A3 only (~64h → 58h).
If YES to ≤1: cut A2 + A4; ship A1 + A3 only (~44h) — that's the "minimum credible ship" version.
If any answer is NO: skip the sprint. Ship a 1-day A1 patch (T-01 → T-07) unblocking store submissions later.

**Recommendation: 3 YES → full sprint. Ship gate criteria at [`05-locked-play-and-sprint.md`](./05-locked-play-and-sprint.md) are the go/no-go check at end-of-day Fri Jul 24 and Sun Aug 3.**
