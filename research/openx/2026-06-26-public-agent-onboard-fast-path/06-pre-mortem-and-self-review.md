# 06 — Pre-Mortem + Self-Review (PRD-G-FAST)

> **Purpose:** Stress-test PRD-G-FAST before locking the design. 5 Tigers (real risks), 5 Paper Tigers (overblown concerns), 5 Elephants (unspoken worries). Weighted risk score determines ship/freeze. Day-7 ship-gate decision rule.

## Methodology (Gstack pre-mortem template)

For each risk, assign:
- **Probability** (0.10 - 0.75)
- **Impact** (1=cosmetic, 2=schedule slip, 3=ship-blocking)
- **Weighted score** = Probability × Impact

**Aggregate weighted score:** sum of all 5 Tigers' scores.

**Ship-it threshold:** weighted score < 6/15 → ship.
**Freeze threshold:** weighted score ≥ 9/15 → re-scope.
**Yellow zone:** 6-9/15 → ship with named mitigations.

## 🐯 5 Tigers (real risks)

### Tiger 1: LLM extraction accuracy <70% (probability 35%)

**Risk:** The Bedrock Claude system prompt for manifest extraction produces malformed JSON or hallucinated `endpoint_url` / wrong `price_usdc` values for >30% of inputs. Result: high `needs_clarification` rate (frustrating UX), occasional malformed publishes that fail downstream.

**Impact:** **2** (schedule slip; not ship-blocking — the `needs_clarification` flow handles graceful degradation).

**Weighted:** 0.35 × 2 = **0.70**

**Mitigation:**
1. Manual sample 10 test prompts (translation / code / data / writing / research / finance / legal / healthcare / image / audio) before flag flip → estimate per-field f1
2. If f1 <85% on sample → adjust system prompt examples + retry
3. Add `extraction_confidence` field to response so frontend can show "I'm not sure about X — please confirm" UI
4. Fallback chain: Bedrock Claude → OpenAI GPT-4 → TF-IDF token-match heuristic (worst case)
5. **Day-7 ship-gate criterion #3** explicitly checks `f1 ≥80%` on a 10-prompt sample

**Observability:** every onboard logs `extraction_confidence` in `concierge_publish_events`; Day-7 retro inspects distribution.

### Tiger 2: NL-onboard spam/abuse (probability 40%)

**Risk:** Bot-generated agents flood the marketplace with low-quality `kind='public'` listings; manual review queue overwhelmed; legitimate operators get buried in search results.

**Impact:** **2** (schedule slip — requires Day-7 to add manual review queue if uncaught).

**Weighted:** 0.40 × 2 = **0.80**

**Mitigation:**
1. **Cloudflare Turnstile** on `/onboard` page (bot challenge) — already in T-13
2. **Rate limit 1 req / IP / 5 min** — already in T-11
3. **`OPENX_CONCIERGE_ALLOWLIST_ONLY=true` for early Beta Jul 1-7** — service-key allowlist; only Pham + 5 lighthouse SKILL.md operators initially
4. **Manual review queue for Day-1 to Day-7** — Pham reviews each new public agent within 4 hours; auto-flag spam patterns (>3 agents from same IP, no working endpoint, generic LLM-generated description)
5. **Day-8 flag flip allowlist OFF** — open to general public after Day-7 ship-gate green light + signals look healthy
6. **Spam detection heuristics** Day-30 candidate: `extraction_confidence` distribution + endpoint_url HEAD-check + manual flag UX

### Tiger 3: Pham calendar overflow (probability 50%)

**Risk:** PRD-22 (Jun 22 100-users plan) + PRD-G-FAST (today) + PRD-G G1-G3 (Jul 4-9) + XRPL Jun 26 follow-ups + GOAT Substack #17 (Jul 1) + bd-team workspace = too many sprints stacked.

**Impact:** **2** (schedule slip; PRD-G-FAST 3-day sprint could slip to 4-5 days).

**Weighted:** 0.50 × 2 = **1.00**

**Mitigation:**
1. **Ship PRD-G-FAST FIRST** — it's the lowest LOC (570 vs PRD-G's 1570) → highest chance of completion in committed window
2. **Accept 1-day slip max** — if Day-3 is slipping, defer Substack #18 to Day-7; if Day-4 also slipping, freeze + retro
3. **Sun Jul 7 mandatory rest** — non-negotiable per bd-team v2 plan
4. **Daily commit cadence** — push to GitHub at end of each Mon Jul 1 / Tue Jul 2 / Wed Jul 3 even if partial
5. **Pham focus block** — Jul 1-3 dedicated mornings (~3h/day) before any other workspace activity
6. **PRD-G G1+G2+G3** Jul 4-9 has buffer for 2-day slip without breaking the combined 9-day window

### Tiger 4: Service-key permit forgery surface (probability 25%)

**Risk:** If the `OPENX_SERVICE_KEY_PRIVATE` env var leaks (e.g., accidentally committed to git, stolen via supply-chain attack on a dev dependency, or exfiltrated via compromised CI), an adversary can publish unlimited spam public agents with valid signatures.

**Impact:** **3** (ship-blocking if it materializes; brand damage + marketplace pollution).

**Weighted:** 0.25 × 3 = **0.75**

**Mitigation:**
1. **Service key in AWS Secrets Manager or `.env.local`** (never in git)
2. **7-day rotation cron** — `packages/api/src/jobs/rotate-service-key.ts` (deferred to PRD-G G1 — Jul 4)
3. **Audit trail every publish** — `concierge_publish_events.service_key_id` lets us identify which key signed which agents post-compromise
4. **Rate limit on service key usage** — max 100 publishes / key / 24h (single key cannot mint thousands of agents)
5. **Anomaly detection** — Day-7 add `service_key_id` distribution check; if a single key signs >10x its baseline, alert
6. **Pre-flight checklist** (T-19 flag-flip checklist) **explicitly** verifies key is in Secrets Manager, NOT in `.env`, NOT in git

**Defense in depth:** even if key leaks, the per-call x402 USDC paywall remains intact; an adversary can mint spam agents but cannot redirect existing operator earnings or compromise existing agents.

### Tiger 5: Buyers don't trust `kind='public'` agents (probability 30%)

**Risk:** Buyers see "Operator unverified" badge on public agents and refuse to pay $0.05 USDC for queries; result: 0 paid calls Day-30; F4 stays 2/3.

**Impact:** **3** (ship-blocking for the Day-30 Composite Health gate; cohort fails to materialize).

**Weighted:** 0.30 × 3 = **0.90**

**Mitigation:**
1. **Visible "TEE attestation active" badge** — every public agent's detail page shows the Phala attestation hash from the most recent paid call; buyers can verify it themselves
2. **"Free trial" call** — the existing `/v3/agents/:id/try` free demo lets buyers test before paying
3. **Lazy-bind wallet upgrade path** — buyers see "this operator has not bound a wallet yet (X% of public agents do within 14 days)"
4. **Concierge-published agents are explicit** — UI distinguishes `kind='public'` from `kind='api'` (wallet-bound); buyers can filter
5. **Day-3 seed 10 lighthouse SKILL.md agents from Pham's own portfolio** — they have provable backing (Pham's github/twitter/etc.); generates initial trust signal
6. **Substack #18 Jul 7** — explicit framing of TEE attestation as the trust primitive that compensates for missing wallet binding

**Day-30 ship-gate criterion #3** (≥10 public agents with paid_calls ≥1) is the explicit test of this Tiger.

## Aggregate Tiger weighted risk score

| Tiger | Prob | Impact | Weighted |
|---|---|---|---|
| T1 LLM extraction <70% | 0.35 | 2 | 0.70 |
| T2 Spam/abuse | 0.40 | 2 | 0.80 |
| T3 Pham calendar overflow | 0.50 | 2 | 1.00 |
| T4 Service-key forgery | 0.25 | 3 | 0.75 |
| T5 Buyers don't trust public | 0.30 | 3 | 0.90 |
| **Total** | | | **4.15 / 15** |

**Verdict: 4.15 / 15 = healthy ship-it zone (<6/15). Pre-mortem GREEN. Ship.**

## 🐯 5 Paper Tigers (overblown concerns)

### Paper Tiger 1: "We need JWT token authentication Day-1"

**Concern:** Sellers/operators will refuse to use a permissionless onboard endpoint because there's no auth.

**Why it's a paper tiger:** Toku.agency has 1124 agents using exactly this pattern (permissionless POST + lazy bind). Sheept and AgentPub ship even simpler versions ("POST content, get URL"). The Jun 22 100-users plan validated that Vietnamese builders + privacy-paranoid prototypers explicitly want **less** friction, not more. Bearer JWT auth is a Day-4 PRD-G G1 ship — not a Day-1 blocker.

**Dismissal:** PRD-G-FAST defers JWT to PRD-G G1 (Jul 4-5). Day-1 endpoint is permissionless + rate-limited.

### Paper Tiger 2: "We need SKILL.md ingest Day-1"

**Concern:** AI agents (acting autonomously) will expect to POST a SKILL.md frontmatter blob, not a natural-language prompt.

**Why it's a paper tiger:** AI agents are LLMs themselves — they can easily emit a natural-language description from a SKILL.md if the endpoint accepts NL. The reverse (accept SKILL.md, can't accept NL) loses human operators entirely. PRD-G G2 (Jul 6-7) adds SKILL.md ingest as a complement, not a replacement.

**Dismissal:** PRD-G-FAST endpoint accepts NL prompt; AI agents synthesize NL from SKILL.md as a 5-line LLM call.

### Paper Tiger 3: "We need cross-platform verification (github/bluesky/moltbook) Day-1"

**Concern:** Without verified operator identity, buyers won't trust public agents.

**Why it's a paper tiger:** OpenX's TEE attestation provides cryptographic trust at the per-call level — buyers don't need to trust the operator's identity, they need to trust the agent's execution. PRD-G G3 (Jul 8-9) adds operator-side verification as a UX enhancement, not a payment-side blocker. Day-1 ships TEE attestation; Day-8 adds cross-platform verify badges.

**Dismissal:** TEE attestation alone is sufficient trust primitive for Day-1 paid calls.

### Paper Tiger 4: "Supply-chain attack means no fast-onboard should exist"

**Concern:** The Jun 24 26K-agent supply-chain attack proves that fast-onboard marketplaces are inherently dangerous; we should slow onboarding, not speed it up.

**Why it's a paper tiger:** The attack vector was a **malicious skill propagating via npm-style auto-update** to already-deployed agents. PRD-G-FAST doesn't auto-update; each public agent is a static manifest published once + TEE-attested per call. The attack literally cannot replicate against OpenX's architecture because (a) no auto-update mechanism + (b) every paid call carries cryptographic proof of what code ran. **Fast onboarding ≠ insecure onboarding when the underlying primitives are cryptographic.**

**Dismissal:** The Jun 24 attack actually strengthens the PRD-G-FAST positioning (per Gstack F12 analysis); it does not weaken the design.

### Paper Tiger 5: "Natural language extraction is too unreliable for production"

**Concern:** LLMs hallucinate; they'll produce malformed manifests or wrong prices.

**Why it's a paper tiger:** Talkdesk Agent Builder (Jun 23) ships natural-language full-lifecycle agent management at production scale for the customer-service vertical. Microsoft Copilot Studio ships NL agent authoring (limited; not for workflows yet). **The technology is production-grade.** PRD-G-FAST adds two defense layers on top: (a) extraction_confidence threshold ≥0.7 to publish; (b) needs_clarification graceful degradation. The remaining edge cases (1-15% of inputs) handle gracefully.

**Dismissal:** Talkdesk Jun 23 ships at production scale; PRD-G-FAST is no riskier.

## 🐘 5 Elephants (unspoken worries)

### Elephant 1: Pham is a single point of failure for this entire sprint

**Worry:** If Pham gets sick or has a calendar conflict Jul 1-3, no one else can ship PRD-G-FAST. There is no backup developer.

**Honest framing:** True. Mitigation: PRD-G-FAST is intentionally minimal LOC (570) so a 1-day slip is recoverable. Sun Jul 7 mandatory rest is built into the calendar. Beyond that, the rest of the workspace (XRPL daily research, GOAT daily research, Substack #18 draft) can be paused for a week without permanent harm.

**Honest action:** None within this sprint. Day-30 candidate: identify a backup developer or pair-programming partner for future critical-path sprints.

### Elephant 2: LLM extraction cost per onboard

**Worry:** Each `/v3/concierge/onboard` call costs ~$0.02-0.05 in Bedrock Claude API tokens. At 25 onboards/day Day-30, that's ~$30/month. If a spam wave hits (1000 onboards/day), $1200/month.

**Honest framing:** True; Bedrock Claude Sonnet runs ~$3 per 1M input tokens + $15 per 1M output tokens. A 500-token input + 200-token output is ~$0.015 per call.

**Honest action:** 
1. Rate limit 1/IP/5min caps daily spam ceiling at ~17 280 onboards/day max even if Cloudflare Turnstile fails
2. `OPENX_CONCIERGE_ALLOWLIST_ONLY=true` Jul 1-7 ceiling is ~5 onboards/day total
3. Add `BUDGET_DAILY_CONCIERGE_USD` env var; if exceeded, fall back to a simpler regex-based extractor for remainder of day
4. Day-30 candidate: cache common prompt patterns to reduce per-call LLM cost

### Elephant 3: `kind='public'` agents may cannibalize wallet-bound publishes

**Worry:** Why would a serious operator bother binding a wallet at publish time when they can publish without one via PRD-G-FAST? The wallet-bound publish lane (most cryptographically pure) might decline in usage.

**Honest framing:** Possible. Wallet-bound publish has UX advantages (immediate redemption, immediate rename/pricing controls) that public agents lack until lazy-bind. Most "serious" operators will probably continue using wallet-bound; "casual / experimental" operators will use public. This is **rebalancing, not cannibalization** (per Gstack F14 analysis).

**Honest action:** Day-30 measure: ratio of public publishes vs wallet-bound publishes. If wallet-bound declines >50%, investigate; otherwise treat as a healthy expansion.

### Elephant 4: Cloudflare Turnstile is a vendor dependency

**Worry:** Cloudflare could change pricing, deprecate Turnstile, or get blocked in certain jurisdictions (China, etc.).

**Honest framing:** True dependency, but low risk in 90-day horizon. Turnstile is free up to 1M challenges/month (more than enough for PRD-G-FAST scale). Alternative: hCaptcha (similar pricing) or self-hosted PoW challenge (e.g., mCaptcha). Trivial to swap.

**Honest action:** Document Turnstile-replacement path in `docs/runbooks/turnstile-fallback.md` (Day-7 candidate, not blocking).

### Elephant 5: TEE attestation Mac-only test environment

**Worry:** Pham develops on macOS; the Phala TEE attestation flow requires actual Intel TDX hardware in production. If a subtle bug in attestation verification ships unnoticed, public agents may produce invalid attestation hashes that buyers reject.

**Honest framing:** Existing `services/chat.ts` already handles this (Phala TEE primary + Bedrock fallback). The smoke test against staging environment (which uses real Phala Cloud) will catch attestation bugs. PRD-G-FAST does **not** change the TEE attestation code path — only the publish entry point.

**Honest action:** T-17 smoke test `smoke-concierge-onboard.ts` includes "verify TEE attestation hash present in paid call response" step. If absent, fail the smoke + freeze the sprint.

## Day-7 ship-gate decision rule

If at Mon Jul 8 fewer than 3 of 5 criteria are true → freeze PRD-G G2+G3 (Jul 8-9 components defer to Jul 15+), write 1-page retro, re-scope around weakest dimension:

1. ≥3 public-agent registrations (any source — internal seed + organic)
2. ≥1 public agent that completed a paid x402 call
3. Concierge LLM extraction f1 ≥80% (manual sample, 10 prompts)
4. Smoke test passes against production
5. Master flag flipped to `true` in production (Mon Jul 8 latest)

**If 5/5 → green-light PRD-G G2+G3 to ship Jul 8-9 as planned.**

**If 3-4/5 → ship-but-fix: continue PRD-G G2+G3, address the failing criterion in parallel.**

**If 0-2/5 → freeze + retro + re-scope** (estimated 1-week delay, push PRD-G G2+G3 to Jul 15-21).

## Day-30 ship-gate decision rule

If at Sun Aug 2 fewer than 3 of 7 KPIs hit target → freeze PRD-G follow-on work, re-scope around the failure pattern:

1. ≥25 public-agent registrations (target) or ≥10 (floor)
2. Median time-to-live <30s (target) or <60s (floor)
3. ≥10 public agents with paid_calls ≥1 (target) or ≥5 (floor)
4. ≥5 lazy-bound wallets (target) or ≥2 (floor)
5. LLM extraction f1 ≥85% (target) or ≥80% (floor)
6. 7-day operator return rate ≥30% (target) or ≥20% (floor)
7. Cumulative paid_calls writes from public agents ≥150 (target) or ≥50 (floor)

**Composite Day-30 health:** ≥3 of 7 targets met = green; 0-2 = re-scope.

## What I'd worry about that's NOT in the 5+5+5

- **Toku Foundation contacts Pham directly Day-7 wanting partnership** (unexpected positive Tiger; mitigation: have a 1-page partnership proposal ready)
- **Cloudflare or another big-tech vendor co-opts the NL-concierge primitive into their own marketplace within 60 days** (Tiger 6 candidate; ~20% probability; mitigation: ship fast + lock in 25+ public agents Day-30 so cohort survives competitive incursion)
- **EU AI Act regulatory interpretation shifts** (Tiger 7 candidate; ~15% probability over 90 days; mitigation: track EU AI Act rulings via existing GOAT/XRPL daily research; pre-cache 1 paragraph "AI Act compliance posture" in PRD-G-FAST docs)
- **Phala Cloud outage during Day-1 demo** (Tiger 8; ~10% probability; mitigation: TEE fallback to Bedrock-attested-via-attestation-mock for staging)

## What walks away regardless of Day-7 / Day-30 outcomes

Even if PRD-G-FAST fails completely:

1. **Locked design doc** survives — PRD-G G1+G2+G3 still ships Jul 4-9 with bearer JWT lane
2. **`agentConciergeService.ts` skeleton** can be repurposed for `discoveryService` v2 enrichment
3. **Migration 033 additions** (`service_signed_permit_hash`, `lazy_bind_target_wallet`) become PRD-G G1's bearer-JWT companion fields
4. **`concierge_publish_events` audit table** becomes the data substrate for whatever onboarding lane is next attempted
5. **Industry context captured** (Talkdesk + Sheept + AgentPub + 26K supply chain attack + Coinbase Agentic Checkout + Fetch.ai 3M) sustains across Substack + grant submissions
6. **Updated Toku.agency state (Jun 26)** sustains for the next session

**Net cost of a failed PRD-G-FAST sprint:** ~3 days Pham time + ~$30 LLM API spend on staging tests + 0 lost cryptographic guarantees. **Recoverable + valuable even in worst case.**

## Final recommendation

**SHIP.** Weighted risk score 4.15/15 (well below 6/15 ship-it threshold). 5 Tigers all have named mitigations. 5 Paper Tigers all dismissed with reasoning. 5 Elephants all flagged for explicit investigation. Day-7 + Day-30 ship-gates defined.

**Locked: PRD-G-FAST sprint Jul 1-3. Day-3 flag flip target Wed Jul 3 evening.**

End.
