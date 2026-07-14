# 07 — Pre-Mortem + Self-Review (PRD-H v2)

> **Purpose:** Stress-test PRD-H v2 before locking. 5 Tigers (real risks), 5 Paper Tigers (overblown concerns), 5 Elephants (unspoken worries). Weighted risk score determines ship/freeze.

## Aggregate Tiger weighted score: 4.40/15 (healthy ship-it zone < 6/15)

## 🐯 5 Tigers (real risks with named mitigations)

### Tiger 1: Async task webhook delivery <90% success (probability 30%)

**Risk:** Despite U5 production-grade webhook semantics (DLQ + idempotency + exponential backoff), real-world webhook receivers fail in unexpected ways (rate-limited, SSL cert expiry, DNS hiccups, buyer infrastructure unreliable).

**Impact:** 2 (schedule slip — Day-30 KPI of ≥95% delivery success at risk; enterprise pilots demand 99%+).

**Weighted:** 0.30 × 2 = **0.60**

**Mitigation:**
1. U5 webhook design includes 7 retries over 36 hours with exponential backoff (1s → 24h schedule)
2. DLQ retains failed deliveries 7 days for manual inspection
3. Idempotency key prevents duplicate delivery on flaky networks
4. HMAC signature for buyer-side verification (no race conditions)
5. Day-7 ship-gate criterion explicitly checks webhook delivery success rate ≥95%
6. Buyer fallback: polling endpoint always available even if webhook fails

### Tiger 2: M6 encryption tier has 0 takers Day-30 (probability 40%)

**Risk:** Pham builds Fhenix CoFHE-wrapped threads (U4) but no buyer opts in for the premium $0.01/msg tier. Encryption infrastructure sits unused; F3 only-X claim weakens.

**Impact:** 2 (encryption infrastructure cost; reputational risk if PR says "encrypted threads" but no usage).

**Weighted:** 0.40 × 2 = **0.80**

**Mitigation:**
1. Pre-pilot outreach Day-1: contact 5 legal-tech / healthcare-AI prospects with PRD-H v2 deck; secure 1-2 commitments BEFORE sprint
2. Fhenix Buildathon submission (PRD-G-FAST + PRD-H v2 combined) targets the encryption-tier use case as flagship
3. Pham can use M6 personally for sensitive workspace research (eats own dog food)
4. Substack #20 publish before Day-30; encryption tier featured as primary narrative
5. **If Day-30 has 0 encryption takers**: still keep the infrastructure (low marginal cost); reposition as "available but not yet activated"; defer marketing push

### Tiger 3: U3 multi-agent thread TEE attestation chain confusion (probability 35%)

**Risk:** When a thread forks to add a 2nd agent, the per-message TEE attestation chain becomes complex: each agent has independent attestation; buyer's client may misverify by checking only one agent's pubkey against another agent's message.

**Impact:** 3 (ship-blocking if reasonable buyer-side verification breaks; brand damage if "TEE-attested" promise fails for forked threads).

**Weighted:** 0.35 × 3 = **1.05**

**Mitigation:**
1. Schema makes each message's `tee_attestation_hash` independently verifiable + tags `sender_id` per message
2. Each agent's enclave public key is explicit in `thread_participants` join table
3. Frontend SDK helper `verifyThreadMessage(msg, thread.participants)` automatically uses correct pubkey
4. T-24 + T-25 explicit smoke tests verify per-agent attestation independence
5. **Day-7 ship-gate criterion #5 requires explicit smoke test pass for fork+attestation flow**
6. If verification confusion ships: hotfix via SDK update; existing messages remain verifiable

### Tiger 4: Pham calendar overflow (PRD-G-FAST + PRD-G + PRD-22 + PRD-H stacked) (probability 50%)

**Risk:** July 2026 has too many sprints. PRD-G-FAST (Jul 1-3) + PRD-G G1+G2+G3 (Jul 4-9) + PRD-H v2 (Jul 15-26) + PRD-22 prep + XRPL daily + GOAT daily + Substack #18/19/20 drafts = ~110 hours of dev work in July.

**Impact:** 2 (PRD-H sprint slips to Aug or compresses to 8 days; LOC budget overshoots).

**Weighted:** 0.50 × 2 = **1.00**

**Mitigation:**
1. **1-week buffer Jul 10-14** between PRD-G ship Jul 9 and PRD-H start Jul 15
2. Sun Jul 21 mandatory rest (non-negotiable per bd-team v2 plan)
3. Daily commit push end-of-day (no big-batch deploys)
4. PRD-22 + bd-team agent-OS work scheduled to Aug (post-PRD-H), not concurrent
5. Substack #20 draft happens during PRD-H execution (T-48 task), not before sprint
6. **Acceptable degradation**: if Day-9 status shows behind schedule, defer U6 (MCP tool) to PRD-H v2.1 mid-Aug; ship 5 of 6 modes for Day-10 gate

### Tiger 5: Buyers don't use threads (M4 buyer-initiated <10 messages Day-30) (probability 30%)

**Risk:** PRD-G-FAST onboarded 25 public agents Day-30; PRD-H thread infrastructure ready; but buyers default to "one-shot paid query" behavior and never initiate follow-up messages. Inbox stays empty.

**Impact:** 3 (composite Day-30 health gate fails; PRD-H ROI not demonstrated; F4 stays 2/3 indefinitely).

**Weighted:** 0.30 × 3 = **0.90**

**Mitigation:**
1. **Lighthouse seed via Pham**: 10 public agents Day-3 (PRD-G-FAST); Pham uses each personally + initiates follow-up M4 messages → seeds inbox with real buyer-initiated messages
2. **Substack #20 narrative**: publish Mon Jul 27; cites the M4 inbox as the differentiating feature; drives organic buyer behavior
3. **Email reminder cron**: 7 days after a paid_call, email the buyer "follow up with the agent on OpenX" with deep-link to thread create
4. **UX promotion**: prominent "Follow up" button on every `/agent/[id]` page after first paid call
5. **Day-7 ship-gate criterion #4 explicitly requires ≥3 active threads with ≥2 messages each** (achievable via lighthouse seed even without organic demand)

## 🐯 5 Paper Tigers (overblown concerns)

### Paper Tiger 1: "We need voice messages Day-1"

**Concern:** Salesforce Agentforce ships voice; Talkdesk ships voice; OpenX without voice is structurally behind.

**Why it's a paper tiger:** Voice in B2B marketplace messaging is a customer-service vertical pattern. OpenX's audience (privacy-paranoid prototypers + AI agent operators + crypto-native developers) overwhelmingly prefers text/code over voice. Voice can ship Q4 2026 as a Phala TEE media-pipeline candidate.

**Dismissal:** Voice deferred to Q4. No Day-30 KPI requires voice.

### Paper Tiger 2: "We need WhatsApp + SMS sync Day-1"

**Concern:** Salesforce Agentforce Commerce Jun 26 explicitly says "Buyer Agent meets buyers inside WhatsApp and SMS." OpenX without this is behind.

**Why it's a paper tiger:** WhatsApp/SMS in marketplace messaging is a consumer-side pattern. OpenX's B2B / dev / privacy audience doesn't expect WhatsApp/SMS as the canonical channel — they expect APIs + webhooks. Day-180 candidate to add WhatsApp Business API + Twilio SMS sync; not blocking.

**Dismissal:** Multi-channel deferred to Day-180. PRD-H v2 covers Web + API + MCP (3 of 4 expected channels for OpenX audience).

### Paper Tiger 3: "E2E encryption is over-engineering"

**Concern:** No competing marketplace has E2E encryption. Maybe buyers don't actually want it.

**Why it's a paper tiger:** The Jun 24 26K-agent supply-chain attack changes the calculus. Enterprise procurement (legal-tech + healthcare-AI + finance-AI) now explicitly asks for cryptographic message provenance + encryption-at-rest. M6 makes OpenX the only marketplace that can answer "yes" to both questions. The infrastructure is already in OpenX (Fhenix CoFHE); marginal cost to add M6 is ~180 LOC.

**Dismissal:** M6 ships with PRD-H v2; encryption infrastructure is sunk cost (already in production for brain-vault).

### Paper Tiger 4: "Multi-agent thread is feature-creep"

**Concern:** Most threads will be 1-buyer + 1-agent. Multi-agent forks (M2A / U3) are an edge case.

**Why it's a paper tiger:** Anthropic shipped multi-agent async patterns Jun 15 as a first-class primitive. The market is moving toward multi-agent threads. U3 adds ~120 LOC of new code — marginal cost; preserves F8 tail optionality + F6 reflexive loop strengthening. Defer is more expensive than ship now.

**Dismissal:** U3 ships with PRD-H v2.

### Paper Tiger 5: "Threads need group chat with N>2 buyers"

**Concern:** Slack/Discord/Telegram all support N-buyer group chats. OpenX threads with only 1 buyer + N agents is structurally limited.

**Why it's a paper tiger:** Marketplace economics break with N-buyer revenue split. If 3 buyers share a thread, who pays the agent? Per-message microbilling fragments. Reputation signals fragment. The N-buyer-group-thread design space is unsolved at marketplace scale. **Deferred indefinitely** — not a Q3-Q4 candidate. Buyers who need group chat use existing tools (Slack, Discord) + share OpenX agent URLs.

**Dismissal:** N>2 buyer threads explicitly out of scope.

## 🐘 5 Elephants (unspoken worries)

### Elephant 1: Pham is the single point of failure (sustained from PRD-G-FAST elephant)

**Worry:** Pham gets sick or hits a calendar conflict Jul 15-26. No backup developer. PRD-H slips.

**Honest framing:** True. Mitigation: PRD-H v2 has a 1-week buffer (Jul 10-14) before sprint start; Sun Jul 21 mandatory rest absorbs 1-day slack; ship-gate criteria allow 5-of-8 (62%) instead of 8-of-8 perfection.

**Honest action:** None within this sprint. Day-30 candidate: pair-programming or backup developer for critical-path sprints.

### Elephant 2: Fhenix CoFHE production-grade timing for M6

**Worry:** Fhenix CoFHE is production on Arbitrum Sepolia but `BrainKeyVaultV2` was deployed Mar 27. M6 thread-key wrapping is a new use case — there may be edge cases in the Fhenix gateway client that haven't been exercised at scale.

**Honest framing:** Possible. Mitigation: T-38 + T-39 + T-40 + T-41 (Mon Jul 22 entire day) is allocated to M6 alone. Smoke test verifies key wrap + unwrap + per-message encrypt + per-message decrypt. If Fhenix gateway client has bugs, surface them Day-8 (Mon Jul 22) — 4 days before ship gate.

**Honest action:** Day-1 of PRD-H v2 sprint (Mon Jul 15), run a quick Fhenix gateway client health check; if any issue, escalate to Fhenix DevRel.

### Elephant 3: Message volume database growth

**Worry:** At Day-180 if PRD-H succeeds (say 100 active agents × 50 threads × 20 messages = 100 000 messages), `agent_messages` table grows to 100K rows. Plus `agent_webhook_deliveries` retains 7 days × thousands of webhooks. Postgres performance degrades.

**Honest framing:** 100K rows is well within Postgres capacity (single-node can handle 10-100M rows on modest hardware). Index design in mig 035 covers the common query paths (thread_id + created_at; agent_id; status). Day-180 not an issue.

**Honest action:** Day-365 candidate: partition `agent_messages` by month if volume exceeds 10M rows; Postgres native partitioning supported in v14+.

### Elephant 4: Push notification iOS/Android infra

**Worry:** Inbox SSE stream works in browser but mobile users won't get notifications. iOS APNS + Android FCM require separate infrastructure.

**Honest framing:** True; PRD-H v2 covers web push (W3C Web Push API) which works in Chrome desktop + most modern browsers. Mobile-native push deferred until OpenX has a mobile app (Q3 2026 candidate; not in this sprint).

**Honest action:** Web push covers ~80% of buyer base in 2026. iOS/Android native deferred to Q3 mobile-app sprint.

### Elephant 5: DLQ retention legal compliance

**Worry:** EU GDPR may require buyer messages stored in DLQ for >24 hours to be flagged as "personal data processing" subject to data subject rights (deletion, portability, access).

**Honest framing:** Possible. Mitigation: DLQ auto-expires entries after 7 days (data minimization principle). Privacy policy update to disclose DLQ retention. E2E encrypted messages (M6) are exempt because content is encrypted and OpenX cannot decrypt.

**Honest action:** Pre-flight checklist (T-19 + T-46) includes "privacy policy reviewed by counsel for DLQ retention" + GDPR DSR (data subject request) handler endpoint deferred to PRD-G G3 Jul 8-9.

## Aggregate Tiger weighted score

| Tiger | Probability | Impact | Weighted |
|---|---|---|---|
| T1 Webhook delivery <90% | 0.30 | 2 | 0.60 |
| T2 M6 encryption 0 takers Day-30 | 0.40 | 2 | 0.80 |
| T3 U3 attestation chain confusion | 0.35 | 3 | 1.05 |
| T4 Pham calendar overflow | 0.50 | 2 | 1.00 |
| T5 Buyers don't use threads Day-30 | 0.30 | 3 | 0.90 |
| **Total** | | | **4.35 / 15** |

**Verdict: 4.35 / 15 < 6/15 ship-it threshold = healthy GREEN ship-it zone.**

## Day-10 ship-gate (Fri Jul 26)

5 of 8 criteria must be true to flip `FEATURE_BUYER_AGENT_COMM=true` in production:

1. ✅ `smoke-comm-h-prd-e2e.ts` passes end-to-end
2. ✅ Migration 035 applied to production
3. ✅ ≥3 active threads created (via lighthouse seed)
4. ✅ ≥1 async task completed with webhook delivery
5. ✅ ≥1 E2E encrypted thread created (Pham himself uses for sensitive workspace research)
6. ✅ ≥1 M2A multi-agent fork successful
7. ✅ MCP tool `openx_message_agent` callable from Claude Desktop
8. ✅ Master flag flipped to `true` in production

**5/8 = green-light + announce.**
**3-4/8 = ship in staging only; defer prod 24h.**
**<3/8 = freeze + retro + re-scope.**

## Day-30 health gate (Mon Aug 25)

8 metrics; ≥5 must hit target:

1. Active threads (≥2 messages) — Target: 40 / Floor: 15
2. Mid-call clarifications / 100 paid_calls — Target: 15 / Floor: 5
3. Async tasks completed — Target: 20 / Floor: 5
4. Webhook delivery success rate — Target: ≥95% / Floor: ≥90%
5. E2E encrypted threads — Target: 3 / Floor: 1
6. Multi-agent thread forks — Target: 5 / Floor: 1
7. Buyer 14-day return rate (active thread) — Target: ≥40% / Floor: ≥20%
8. Cumulative M4 buyer messages — Target: 150 / Floor: 30

**≥5 of 8 = green; <5 = re-scope.**

## What walks away regardless

Even if Day-10 ship-gate fails (<3/8 = freeze):

1. **Migration 035 schema** stays in DB; reusable for future thread/message product
2. **TEE attestation per-message extension to chat.ts** is permanently shipped
3. **Webhook delivery service with DLQ** is reusable for any future async product
4. **Fhenix CoFHE-wrapped thread keys** infrastructure exists for future Q4 encryption-heavy product
5. **MCP tool `openx_message_agent`** can ship as standalone npm package
6. **Industry context captured** sustains across Substack + grant submissions
7. **3 months of Gstack-review discipline strengthens** the workspace methodology

**Net cost of a failed PRD-H sprint: ~10 days Pham time + 0 lost cryptographic guarantees. Recoverable.**

## Final recommendation

**SHIP.** Weighted Tiger score 4.35/15 (well below 6/15 ship-it threshold). 5 Tigers all have named mitigations. 5 Paper Tigers all dismissed with reasoning. 5 Elephants all flagged for investigation. Day-10 + Day-30 gates defined.

**Locked: PRD-H v2 sprint Jul 15-26. Day-10 flag flip target Fri Jul 26 evening.**

End.
