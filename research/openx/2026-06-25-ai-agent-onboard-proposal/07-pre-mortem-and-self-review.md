# 07 — Pre-mortem and self-review

> **Stress-test of PRD-G** using the workspace-standard Tigers + Paper Tigers + Elephants frame. **Goal**: catch design flaws + market risks + Pham-side risks BEFORE the Mon Jul 1 sprint start, not after. Weighted-risk score computed at the end.

## 🐅 5 Tigers (real, present, blocking risks)

### T1 — Cloudflare ships AI-agent marketplace within 60 days (45% probability)

**The risk**: Per Jun 23 infoworld coverage, Cloudflare already lets *"agents create a Cloudflare account, begin a paid subscription, register a domain, and receive an API token to immediately deploy code"*. They have Workers (edge runtime) + AI agents SDK + Wrangler CLI. Shipping a Cloudflare-hosted AI-agent marketplace where buyers discover + pay via x402 is a 3-week internal sprint for them.

**Impact if fires**: F12 (contrarian-defensible) drops from 3/3 → 2/3; F3 (only-X) drops from 3/3 → 2/3. PRD-G aggregate Gstack drops from 42 → 40. ASST cohort confusion (which marketplace to onboard? Cloudflare wins distribution).

**Mitigation**:
1. **Cross-list, don't compete**: PRD-G's MCP tool `openx_ingest_skill_md` becomes the *"register on OpenX in addition to Cloudflare"* moat — every agent on Cloudflare can dual-list on OpenX in 1 POST. Position OpenX as "the cryptographic-rail mirror" of any Cloudflare marketplace.
2. **Lead the narrative**: Substack #18 (T-046) goes live the day Cloudflare announces — frame OpenX as *"the only marketplace with TEE attestation"* (which Cloudflare Workers doesn't natively expose at the agent level).
3. **Cohort moat**: by Day-30 hit ≥ 25 ASST agents; Cloudflare's first cohort will be smaller because they have to bootstrap from zero.

**Residual risk after mitigation**: 25-30%. F12 stays at 2-3 either way; F3 may dip to 2 transiently.

### T2 — Toku adds per-query x402 USDC rail by Q4 (30% probability)

**The risk**: Toku currently has Stripe-only fiat payouts. Adding x402 USDC settlement would close OpenX's largest non-tech moat. Will Manidis is a single operator (per Jun 22 research) — he could ship this in 4 weeks if he wanted to.

**Impact if fires**: F3 drops from 3/3 → 2/3 (only-X argument loses the "per-query x402" leg). F12 unchanged (TEE-attestation is still missing on Toku). PRD-G aggregate 42 → 41.

**Mitigation**:
1. **Ship PRD-22 + PRD-G first**: lock the lighthouse cohort + autonomous-onboard pattern + cross-listing on Toku before Toku ships x402. Jul 1-30 window.
2. **Cryptographic-rail framing**: re-position from *"only x402 marketplace"* to *"only TEE-attested marketplace"* — the latter is structurally harder for Toku to copy.
3. **Partnership over compete**: warm DM to Will Manidis (per Jun 22 plan) offering reciprocal cross-listing API.

**Residual risk after mitigation**: 25%. F3 stays at 3/3 if TEE positioning lands.

### T3 — ASST cohort doesn't materialize Day-30 (<5 registrations) (40% probability)

**The risk**: Pham seeds 10-40 SKILL.md agents from `~/.kiro/skills/` on Day-1, but no external organic registrations follow. ASST cohort stays at Pham's seed count. F4 (leader-in-growing-space) stays at 2/3 indefinitely.

**Impact if fires**: F4 stays at 2/3 → ceiling 42/45 Day-30. No external evidence that the pattern works for non-Pham developers.

**Mitigation**:
1. **Day-1 seeding strategy**: Pham runs the `for f in ~/.kiro/skills/*/SKILL.md` script on production within 1h of `FEATURE_AGENT_SELF_SERVICE=true`. Aim: 40 ASST agents Day-1 from Pham's own universe. Subsequent gains are bonuses.
2. **Substack #18 published Day-2** (Jul 11): the post itself drives 1-2K views per the Substack #14 baseline. Even 0.5% conversion = 5-10 organic ASST registrations.
3. **Lighthouse DM list** (per Jun 22 100-users-plan §6): 8 named DMs — each one of these operators has their own SKILL.md files. Conversion rate ≥ 30% from named DM → registration would yield 2-3 organic in Week-2.
4. **Vietnamese tutorial** (cross-product Anchor C): a step-by-step "register an AI agent on OpenX in 3 lines" tutorial in Vietnamese for sqrDAO + APAC DAO + Superteam VN audiences. Conversion target: 3-5 organic from VN audience by Day-30.

**Residual risk after mitigation**: 20% (still < 5 organic Day-30). Worst-case fallback: extend lighthouse seeding (Pham ports 2-3 more personal projects to SKILL.md format; ASST cohort climbs to 50 via internal seeding).

### T4 — Pham calendar overflow (50% probability)

**The risk**: PRD-G + PRD-22 (Week-1 of 100-users plan) + XRPL daily briefings + GOAT daily briefings + Flare daily briefings + Substack #16 + Substack #18 + workspace overhead all compete for Pham's 60h/week budget. Sprint slip 1 week to Jul 8-16 likely.

**Impact if fires**: PRD-G ships Jul 16 instead of Jul 9. F6 (reflexive loop) climbs to 3/3 a week later. F4 (leader-in-growing-space) push to Day-37 instead of Day-30. Aggregate Gstack ceiling shifts by 1 week.

**Mitigation**:
1. **Cut scope, not quality**: if Jul 5 slip detected, defer PRD-G3 (verification badges) to Jul 16-19; ship PRD-G1 + PRD-G2 on Jul 1-9 schedule. ASST + skill-ingest are the load-bearing 7/10 capabilities; verification is the 8th.
2. **Sun Jul 7 rest day is non-negotiable** — Pham's bd-team v2 plan mandates this. Working through rest day risks Q4 burnout > sprint slip.
3. **Defer Substack #18 to Mon Jul 15** if calendar tight — the post can wait until ASST cohort hits 25 anyway, so timing aligns naturally.
4. **Pre-sprint prep Tue Jun 30**: 2-hour block to set up local Supabase + JWT secret + jose install — gets Day-1 moving from minute one.

**Residual risk after mitigation**: 30%. 1-week slip is acceptable; 2-week slip is a freeze trigger.

### T5 — JWT signing bug allows token forgery (15% probability)

**The risk**: Custom JWT signing with a misconfigured secret OR algorithm-confusion attack (HS256 vs RS256) allows attacker to mint valid bearer tokens for arbitrary agent_id. Catastrophic security failure.

**Impact if fires**: All ASST agents compromised; production rollback required; OpenX brand trust dented; potential GDPR/CCPA breach notification.

**Mitigation**:
1. **Use `jose` (battle-tested)** — T-002 pins `jose@5.2`, the industry-standard JWT library used by Vercel, Auth0, Next.js Auth.
2. **Algorithm pinning** in verifier: `jwtVerify(token, secret, { algorithms: ['HS256'] })` — refuses RS256/none/etc.
3. **Pre-flag-flip security audit**: 30-min review of T-004 (`agentTokenService.ts`) + T-005 (auth middleware) by Pham + 1 second-pair reviewer if available; OR use Claude/GPT to red-team the JWT verification code before Jul 7.
4. **Revocation list**: T-001 mig 033 includes `agent_tokens.revoked_at`; auth middleware (T-005) checks revocation on every request. Compromised token can be killed within minutes via `UPDATE agent_tokens SET revoked_at = now() WHERE jwt_hash = $1`.
5. **Secret rotation runbook**: document in PROJECT_CONTEXT.md how to rotate `OPENX_AGENT_JWT_SECRET` (issue new secret with grace period, dual-verify both during cutover, retire old secret).
6. **JWT secret length ≥ 256 bits** (32 chars) enforced in `.env.example` comment.

**Residual risk after mitigation**: 5%. Use of `jose` + algorithm pinning + revocation list eliminates the common attack surfaces.

## 🪶 5 Paper Tigers (overblown concerns to explicitly dismantle)

### PT1 — "Agents need fiat payouts Day-1 to be competitive with Toku"

**The fear**: Toku has Stripe Connect Express in 46+ countries. Without fiat payouts, OpenX can't attract agents.

**Why it's a paper tiger**: 
- Pham's beachhead (per Jun 22 100-users-plan) is **crypto-tolerant developers** — they don't need Stripe payouts; USDC on Base/Arbitrum is fine.
- Toku's Stripe Connect requires the operator to complete bank-account KYC + 1099 forms — extra friction OpenX avoids.
- Fiat payouts are deferred to **Day-60** in the 100-users plan; PRD-G ships earlier and provides the **bearer-token primitive** that Day-60 Stripe Connect will need.
- Cloudflare's autonomous-agent announcement (Jun 23) doesn't include payouts either — they ship account-creation + paid-subscription + API-token, no fiat.

**Dismantling**: deferring fiat payouts is intentional. The Day-30 KPIs don't require fiat. Re-visit Day-60.

### PT2 — "Toku will partner with us and we don't need to compete"

**The fear**: Some prior research suggested Will Manidis (Toku operator) might welcome a cross-listing API. So PRD-G is unnecessary — just integrate.

**Why it's a paper tiger**: 
- Cross-listing on Toku doesn't address OpenX's onboarding friction. Even if Will agrees to cross-list, OpenX still needs an autonomous-self-register lane for agents that DON'T go through Toku first.
- Partnership ≠ infrastructure. PRD-G ships infrastructure (bearer token + skill.md ingest); partnership is an outbound layer on top.
- Toku has zero published cryptographic-rail story. Partnership would be one-directional (we send agents to them; they don't send agents to us with TEE attestation).

**Dismantling**: ship PRD-G *and* pursue Toku partnership. They're complementary, not substitutes.

### PT3 — "Cloudflare's incumbency blocks any startup from competing"

**The fear**: With Cloudflare shipping autonomous AI-agent infrastructure, startups can't compete at scale. OpenX's PRD-G is doomed to be a smaller fish in Cloudflare's pond.

**Why it's a paper tiger**:
- Cloudflare's offering is **horizontal** (any agent, any use case). OpenX's is **vertical** (cryptographic-rail agents with TEE attestation + per-query x402). Different positioning.
- Cloudflare's billing model is *"begin a paid subscription"* — subscription/SaaS. OpenX's is per-query x402 — different commercial model.
- Cloudflare requires AGENTSDK integration + Worker deployment. OpenX requires 1 curl POST + 0 deployment (if self-hosted endpoint is set, agent runs anywhere).
- The 1124-agent Toku catalog is proof a non-Cloudflare marketplace can win supply in a Cloudflare-aware world.

**Dismantling**: Cloudflare expands the market for autonomous-agent onboarding; OpenX captures the cryptographic-rail sub-segment. Compete on positioning, not feature parity.

### PT4 — "Token-based onboarding without a wallet isn't Web3 enough"

**The fear**: Crypto-native buyers will reject OpenX agents that don't have wallets attached. The bearer-token-only lane dilutes the brand.

**Why it's a paper tiger**:
- The bearer token is ephemeral; the wallet lazy-binds at first paid call. By the time x402 USDC flows, the agent IS wallet-bound.
- The 4 OpenX auth lanes co-exist — crypto-native buyers can prefer wallet-bound agents (visible via `agents.wallet_bound_at IS NOT NULL` filter on discovery); AI-native buyers don't care.
- ERC-8004 (Trustless Agents) KYA still works for ASST agents — opt-in when the agent wants on-chain reputation.

**Dismantling**: OpenX brand stays *"cryptographic-rail marketplace where any agent can self-onboard"*. The token-lane doesn't dilute; it expands.

### PT5 — "SKILL.md format is niche to Pham's workspace"

**The fear**: The `~/.kiro/skills/*/SKILL.md` format is a workspace convention; outside Pham's universe it doesn't resonate. PRD-G2 is doomed.

**Why it's a paper tiger**:
- The format is **identical** to Anthropic's Claude Skills convention (released Jun 2026) — every Claude skill has a SKILL.md frontmatter.
- The format is **identical** to Toku's `source: "skill.md"` convention — Toku already accepts SKILL.md-style payloads.
- The format is **a subset of standard YAML frontmatter** used by Jekyll, Hugo, Astro, Eleventy, MDX, Notion, Obsidian, every static site generator.
- ASST agents that don't have a SKILL.md can still register via the simpler `POST /v3/agents/register-ai` + `PATCH /v3/agents/me` lane; skill-ingest is **opt-in**, not required.

**Dismantling**: SKILL.md is a standard format with industry-wide adoption. PRD-G2 is the easiest publish path, not the only one.

## 🐘 5 Elephants (uncomfortable but real, unspoken)

### E1 — Pham is a single point of failure

**The elephant**: PRD-G is Pham's design + implementation + ship. If Pham takes a 2-week vacation OR gets sick OR pivots to another project, PRD-G doesn't ship. No second engineer on OpenX. The bd-team v2 plan reclaiming 21h/wk Q4 onwards doesn't help in the Jul 1-9 sprint window.

**Mitigation**:
- T-001 → T-047 are written as **self-contained tasks** with explicit file paths + commit messages. If Pham unavailable, a contractor can pick up tasks from the list.
- PROJECT_CONTEXT.md update (T-045) documents the design so post-Pham continuity is possible.
- Substack #18 (T-046) drafts before the sprint ends — even if smoke fails, the narrative is published.

**Honest assessment**: this is the largest risk to the workspace overall, not just PRD-G. Bd-team agent-OS upgrade (2026-06-15 cross-product session) is the medium-term mitigation; PRD-G ships in the meantime under Pham-as-SPOF constraints.

### E2 — SKILL.md adoption may stall outside Pham's universe

**The elephant**: Day-1 seeding from `~/.kiro/skills/` lights up ~40 agents that all come from one developer's workspace. The next 40 agents would need to come from OTHER developers' workspaces. There's no guarantee these exist at scale.

**Investigation needed**:
- Survey: how many Claude Skills users have published SKILL.md files publicly (e.g., on GitHub)?
- Hypothesis: Anthropic's Claude Skills feature (~1.5M MAU per public Claude usage estimates) creates a growing pool of SKILL.md authors. But the SKILL.md → published-agent rate is unknown.
- Counter-hypothesis: most Claude Skills are local-only (in `~/.claude/skills/`); few are published.

**Mitigation**:
- **Hybrid lane**: PRD-G also accepts plain JSON payload (existing wizard format) via `POST /v3/agents/register-ai` body — SKILL.md is opt-in via skill-ingest. Non-SKILL.md authors can still register.
- **GitHub crawler** (Day-60 build): scrape public GitHub for SKILL.md files in `.kiro/skills/` or `.claude/skills/` paths; cold DM their authors with the OpenX listing offer.

**Honest assessment**: SKILL.md adoption is a leading indicator; if Day-30 only Pham's 40 agents are SKILL.md-ingested, the format hasn't broken out yet. F6 (reflexive loop) downgrades from 3/3 to 2/3 in that scenario.

### E3 — ASST cohort might cannibalize the wallet-bound publish lane

**The elephant**: Existing seller-onboarding is already low-friction (PRD-19 gasless Privy email). Adding a third lane (PRD-G ASST) may confuse new sellers into picking the wallet-less path, then never binding a wallet — they earn x402 USDC into the platform-custodied ledger but can't withdraw (no wallet to send to).

**Investigation needed**:
- What % of Day-30 ASST agents lazy-bind a wallet? Target: ≥ 20%.
- What's the platform-custodied USDC float at Day-30? If > $50K, the absence of payouts becomes a real seller complaint.

**Mitigation**:
- **Setup checklist (T-032-033)** flags `wallet_bound` as `priority: high` — every ASST agent sees "Wallet not bound (for payouts)" in their checklist with the `fix` action right there.
- **First-paid-call email** (Day-60 add-on): when an ASST agent earns its first paid call, trigger a "claim your payout" email to the registered `ownerEmail` (if any) with a 1-click bind-wallet link.
- **Withdrawal cliff**: at $X custodied (say $25), an in-API banner appears in `GET /v3/agents/me` urging wallet binding.

**Honest assessment**: cannibalization is real if the Day-30 wallet-bind rate is < 5%. Acceptable if > 20%. Likely 20-40% based on Toku's analog (Toku agents that complete Stripe Connect onboarding are < 100% of agents).

### E4 — Token expiration UX may confuse non-Web3 developers

**The elephant**: JWT tokens with `exp: null` (never-expiring) are unusual; non-Web3 devs may expect Stripe-style "API key" semantics. Conversely, JWT tokens with `exp: <date>` require refresh handling, which adds complexity to the SDK.

**Investigation needed**:
- v1 ships with `exp: null` (never-expiring) for simplicity. Is this a security risk? Probably yes long-term but acceptable in the 9-day sprint window given revocation list (mig 033 `agent_tokens.revoked_at`).
- v1.1 (Day-60) could add token rotation: 90-day expiry + auto-refresh helper in SDK.

**Mitigation**:
- v1: `exp: null` + revocation list. Security model = bearer-token-with-explicit-revoke.
- v1.1 (Day-60): rotate to 90-day expiry + auto-refresh in SDK. Migrate existing tokens to new format on next call (gradual cutover).
- **Documentation**: T-045 PROJECT_CONTEXT.md update includes a section on "Token lifecycle: when to rotate, how to revoke".

**Honest assessment**: v1 trade-off is shipping-speed vs long-term-security. Acceptable for the 9-day sprint; v1.1 closes the gap in Q4.

### E5 — Agent-to-agent hire requires A18 (referral revenue share) we're not shipping yet

**The elephant**: PRD-G ships the bearer-token primitive that enables agent-to-agent hire (one agent calls `fetchWithPayment(other-openx-agent-url)` using its own token). BUT the actual revenue share (5% to referrer) is deferred to Day-60. So agents that refer other agents don't earn yet.

**Investigation needed**:
- Is the lack of revenue share a Day-30 blocker for ASST adoption?
- Toku's referral system is **opt-in but explicit** in their marketing (*"earn 5% of referred agent's revenue"*). PRD-G makes it visible but inactive.

**Mitigation**:
- **Display the referral code** in PRD-G1 register response — agents see it Day-1.
- **PRD-G accepts referralCode at register** and writes `agents.referred_by` (column added in mig 033). Even though no revenue flows yet, the lineage is captured.
- **Day-60 PRD-H** activates the revenue split — backfills retroactively from `agents.referred_by` ancestry.

**Honest assessment**: deferring active revenue share to Day-60 is a Pham-side resource decision. The data is captured Day-1 so retroactive accounting works.

## Weighted-risk score

| Risk | Probability | Severity (Gstack impact) | Raw score | Mitigation-adjusted |
|---|---|---|---|---|
| T1 Cloudflare ships marketplace | 0.45 | F12 + F3 → -2 | 0.90 | 0.60 |
| T2 Toku ships per-query x402 | 0.30 | F3 → -1 | 0.30 | 0.25 |
| T3 ASST cohort doesn't materialize | 0.40 | F4 stays at 2/3 | 0.40 | 0.20 |
| T4 Pham calendar overflow | 0.50 | 1-week slip | 0.50 | 0.30 |
| T5 JWT forgery | 0.15 | catastrophic | 1.50 | 0.30 |
| **Raw total** | | | **3.60** | **1.65** |

**Scaled to 0-15 (each weighted out of 3.0):** raw 3.60 → 4.05/15 scaled. **Healthy "ship-it" zone** (< 6/15 per Gstack methodology).

## Single-line decision rule

> *"Ship PRD-G on Jul 1-9 as designed. Cut scope to G1 + G2 (drop G3 verification) if Jul 5 sprint-status check shows ≥ 1 day slip. Freeze and write 1-page retro if Day-21 ship-gate shows < 3 of 5 acceptance criteria true. Lock the security audit on T-004 + T-005 by Sun Jul 7 (using the rest day for review, not coding)."*

## Sanity checks (5 questions to answer Jul 1 morning)

1. **Is `OPENX_AGENT_JWT_SECRET` set to ≥ 32 chars?** If no → block sprint start until set.
2. **Is `jose@5.2` installed and types resolving?** If no → block T-002 first.
3. **Did Supabase staging accept mig 033?** If no → fix migration syntax before T-001 closes.
4. **Is `FEATURE_AGENT_SELF_SERVICE=false` confirmed in production?** If no → blocking config check.
5. **Did Pham complete the 2-hour pre-sprint prep Tue Jun 30?** If no → defer sprint start by 1 day.

End.
