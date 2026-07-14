# 11 — Self-review (eng-mode + pre-mortem)

> **Skill applied:** `/Users/phamdat/.kiro/skills/pre-mortem/SKILL.md` + the `cso` review pattern from `/Users/phamdat/.kiro/skills/cso/SKILL.md`.
> **Reviewer voice:** Pham, in eng-mode, reading every claim in this session as if seeing it for the first time tomorrow morning.

This file is the honest gut-check on the 10 files we just wrote. It calls out: claims that need code verification, design choices that could be wrong, and the explicit list of what we are NOT building so future sessions don't re-litigate.

---

## 1. Claims that need explicit verification before Day 1 of the sprint

### 1.1 The marketing-7-step smoke "$0.90 cumulative cost" claim

**Where stated:** 00-tldr §"What's already shipped"; 01-context-refresh §3.1; 05-x402scan §9; 07-workflow-agent-architecture §1.

**Verification:** Re-read `/Users/phamdat/privacy/fhe-ai-context/scripts/smoke-marketing-workflow.ts` — the assertion line is `total.toFixed(2) === EXPECTED_STEP_COST_TOTAL_USDC`, with `EXPECTED_STEP_COST_TOTAL_USDC` imported from `scripts/content/bootstrap.ts`. **Confirmed today this session in the parallel read.** The value is "0.90" per the dossier §4.2 reference.

Risk: if `bootstrap.ts` evolves the number, this session's claim drifts. Mitigation: PRD-15 §4.2 references the constant by name, not value.

### 1.2 The 31-surface count

**Where stated:** README; 00-tldr §"What's already shipped"; 01-context-refresh §1.

**Verification:** PROJECT_CONTEXT.md Lifecycle table lists exactly 31 numbered surfaces (web routes 1-9, API routers 10-17, services + middleware 18-31). **Confirmed.**

### 1.3 The "ChainTierPicker UI primitive shipped" claim

**Where stated:** 00-tldr §"What's already shipped"; 01-context-refresh §2.1; 08-dual-privacy §1.

**Verification:** KB hit on `packages/ui/dist/molecules.js` returned the `ChainTierPicker` component code with `TIER_DETAIL` for standard + trustless. **Confirmed.** The component accepts `value` and `onChange`; PRD-16 §6 wires it.

### 1.4 The "11 .move files in sui-contracts/sources" claim

**Where stated:** 01-context-refresh §2.1; 04-blockrun-onboarding-deep-dive §6.

**Verification:** Directory listing returned `openx_memwal_revenue_split.move`, `openx_memwal_billing.move`, `openx_memwal_marketplace.move`, `brain_registry.move`, `workflow.move`, `skill.move`, `reflective.move`, `agent_billing.move`, `agent_module.move`, `subscription_policy.move`, `kya_gate.move` = 11 files. **Confirmed.**

### 1.5 The "Sui chain id 35834a8a or 'sui:mainnet'" claim

**Where stated:** 00-tldr §"Three deltas" #3.

**Concern:** I cited a partial chain id. Sui's chain id format is the genesis hex prefix (35834a8a is the first 4 bytes of Sui mainnet genesis hash). PRD-16 §4 uses string keys `'sui:mainnet'` / `'sui:testnet'` / `'sui:devnet'` which is correct for `@mysten/dapp-kit` runtime checks. **The 00-tldr line should be tightened to just `'sui:mainnet'`** in a future revision.

Severity: low — only a copy-edit issue, not a design fault.

### 1.6 The "agnt8x 9-step STUDIO + MANAGE control plane" claim

**Where stated:** 02-market-intel-update §3; 06-onboarding-flow-prd §2.2.

**Verification:** Web search hit on `prnewswire.com` press release dated 2026-06-04 confirms verbatim "STUDIO is a nine-step onboarding flow. MANAGE is the workforce control plane: real-time profit and loss per agent, alignment monitoring, full audit trail, and unified billing across every provider, memory layer and per-task call." **Confirmed.**

### 1.7 The "21,956 endpoints / 246 settling/wk = 1.1% activation" claim

**Where stated:** 02-market-intel-update §1; 05-x402scan-listing-pattern §2; 09-gstack §F8 (implicit).

**Verification:** Web search hit on `smartflowproai.substack.com/p/weekly-intel-1` titled "Weekly Intel #1 — The Signal-to-Noise Problem in x402" confirms the numbers. **Confirmed.** Subject to weekly drift; pin to the date in the Substack #5 narrative.

### 1.8 The 165M / 69k / $50M April 2026 x402 stat

**Where stated:** 02-market-intel-update §1.

**Verification:** Web search hit on `eco.com/support/en/articles/14846274-pay-per-call-apis-for-ai-agents` cites "By April 2026, x402 had carried 165 million transactions across 69,000+ agents and ~$50 million cumulative volume, with an average ticket of roughly $0.30." **Confirmed.**

### 1.9 The "every step has Phala attestation hash" claim

**Where stated:** 00-tldr §"What's already shipped"; 07-workflow-agent-architecture §2.1, §8.1.

**Verification:** smoke-marketing-workflow.ts asserts:
```
ok('every step (incl transform) carries a Phala attestation hash',
   receipt.stepReceipts.every((s) => s.attestationHash?.startsWith('phala-att-')));
```
**Confirmed.** The mock uses `phala-att-<stepId>` prefix; the real Phala TEE returns a longer attestation quote. Type-equivalent.

## 2. Design choices that could be wrong (call out for review)

### 2.1 "Seller is just one row in Postgres + ERC-8004 reference" (PRD-14 §3.1)

**Risk:** A regulated SMB seller might want a full company entity (legal name, tax ID, country of registry) rather than just a wallet + display name. PRD-14 says no — "v1.1 considers org-mode."

**Counter:** The `sellers` table has `bio`, `contact_email`, `support_url`, `kya_proof_id`, `payout_method`, `stripe_account_id` — those carry enough for tax + compliance once Stripe Connect is wired Day-60. Legal name + tax ID can be added as columns later without a breaking migration.

**Decision: ship as designed.** Org-mode parked.

### 2.2 "Workflow refunds: outcome_attested only, no partial refund in v1" (PRD-15 §8.2)

**Risk:** A workflow that succeeds 5/7 steps and fails on step 6 still triggers full refund, which could be ungenerous to the seller (5 step authors got paid via the runner's escrow flow, then claw back via reverse `paid_calls`).

**Counter:** The seller bears the risk of step composition. If they wired step-6 to a flaky external `openapi://buffer.com/...` they should pay for it. Eval harness (PRD-12) catches this in pre-publish testing. Outcome_attested is a feature for the buyer.

**Decision: ship as designed.** Premium-seller tier `reviewer_appeal` policy is the escape hatch.

### 2.3 "Dual-privacy is per-agent, not per-step" (PRD-16 §1)

**Risk:** A workflow might want different privacy per step (e.g. encrypt the brain answer step in Trustless tier, run the public scrape in Standard).

**Counter:** Per-step privacy multiplies storage adapter cost + complexity by N steps. Real demand for it is low — the same buyer asks for "encrypted at rest" or "not encrypted at rest" at the workflow level. Walrus + Seal compose at the brain level naturally.

**Decision: ship per-agent for v1.** v1.1 considers per-step override if a regulated buyer asks.

### 2.4 "Auto-detect defaults to Standard when no recognized network" (PRD-16 §4)

**Risk:** A seller connects Polygon (chainId 137; not in our FHENIX_CHAIN_IDS set) and gets defaulted to Standard tier — which doesn't make sense because Polygon doesn't run Fhenix CoFHE.

**Counter:** Standard tier's storage adapter is Postgres-backed (per PRD-16 §5.1's `PostgresChunkStorageAdapter`); the key custody is FHE-wrapped on Arbitrum/Base regardless of which EVM the seller connected from. The `connected_chain_id` column records the actual connected chain so audit trail is honest.

**Counter-counter:** Marketing copy that says "Auto-detected: Standard (Fhenix CoFHE) · connected to chain 137" is misleading because Polygon isn't a Fhenix-enabled chain.

**Decision:** add a third banner state — "Detected: Polygon (chain 137). Standard tier uses Fhenix CoFHE on Arbitrum behind the scenes; we'll deploy your key vault there. Continue?" This is a 1-task addition (Task 16-09 wizard step). Logged for review.

### 2.5 "Wagmi chain-id read returns undefined during transient state" (PRD-16 §11)

**Risk:** Wizard step 3 banner flickers between "Detected: none" and "Detected: Arbitrum" as wagmi resolves. Bad UX.

**Counter:** wagmi's `useChainId` returns 0 (zero) before resolution. The hook in PRD-16 §6.1 should debounce by 250ms before showing the banner. Add to Task 16-08.

**Decision:** add 250ms debounce as a sub-task.

### 2.6 "Privacy migration is opt-in via /seller/agents/<id>/settings" (PRD-16 §7.4)

**Risk:** Seller migrates from Standard to Trustless mid-life; old buyers' execution receipts reference the old privacy mode. If a buyer audits 3 months later, the receipt's privacy claim doesn't match the agent's current mode.

**Counter:** Receipts are immutable per execution; they record the privacy_mode at execution-time. PRD-09 §6 audit trail records every migration with timestamp. A buyer auditing today's receipt sees today's privacy_mode; a buyer auditing a 90-day-old receipt sees the mode that was active that day.

**Decision: ship as designed.** Privacy mode is execution-time-pinned in the receipt, not agent-time.

## 3. Pre-mortem (Tigers / Paper Tigers / Elephants)

### 3.1 Tigers (real launch-blocking risks)

**T1 — Stripe Connect onboarding takes >4 weeks**
- Severity: **high** (blocks Day-60 credit-card lane)
- Cause: Stripe's compliance review for marketplace + multi-author splits is genuinely slow.
- Mitigation: PayPal Express Checkout fallback shipped Day-30 (yesterday's PRD-10 §5); Stripe Connect can slip to Day-75 without breaking master narrative.

**T2 — Sui dapp-kit hook for chain-id detection isn't wired**
- Severity: **medium** (blocks PRD-16 auto-detect for Sui)
- Cause: `@mysten/dapp-kit` may not yet be in `package.json`.
- Mitigation: Task 16-08 imports defensively. If absent, fall back to "user must pick manually if Sui." Substack #6 demo recording uses `useCurrentAccount` from a local Sui adapter.

**T3 — Lighthouse-seller signups (BlockRun, AgentCash, Surf, Modal, Predexon, Bland.ai, Twilio) decline**
- Severity: **medium** (kills Day-30 GA marquee count)
- Cause: TG-DMs may sit unread; partner risk.
- Mitigation: PRD-13 GTM §3 amendment plans 5 backup sellers (n-payment-side BD lined up: Surf, Modal, Tatum, Predexon, Bland.ai) — at least 3 will say yes; we publish them as initial Verified seller cohort.

### 3.2 Paper Tigers (loud but small)

**P1 — "Sellers won't understand YAML manifest"**
- The wizard generates YAML from forms; sellers never edit raw YAML unless they want to. Path A (OpenAPI import) and Path D (Workflow composer with templates) skip YAML entirely.
- Mitigation: 2-min Loom demo on Substack #5.

**P2 — "21,956 x402 endpoints means commodity"**
- 1.1% activation says the opposite: discovery is broken; curated marketplace wins. We use this as our wedge, not our threat.

**P3 — "agnt8x will out-execute us with their 9-step STUDIO"**
- agnt8x is enterprise-managed pricing (no public price; PRNewswire mentions "enterprise" repeatedly). Our self-serve $99/mo + 5% take is a different segment. Same market, different segments.

**P4 — "BlockRun rebuilds workflow primitive in their MCP"**
- Their 18 MCP tools are stateless; building a workflow primitive on top requires per-step receipts + persistent memory + revenue splits — that's 2-3 months of work for them. By the time they ship it, we have 25+ workflow listings + reputation + reviews.

### 3.3 Elephants (unspoken worries)

**E1 — Pham as a single point of failure**
- 1 builder. 51 tasks. ~10 days. If life intervenes, the GA slips.
- Acknowledgement: design assumes solo execution. Pre-seed close brings 1-2 hires after Day-30 demo.

**E2 — Walrus mainnet pricing economics for Trustless tier**
- Walrus blob pricing per epoch isn't fully predictable for high-throughput agents. A Trustless-tier workflow that writes 10MB per run could blow out memory cost.
- Mitigation: existing `walrusRenewal.ts` (shipped) caps per-listing storage budget; PRD-16 §8 buyer-side badge says "Trustless tier costs are higher per call."

**E3 — Generalist VC pattern-matching: "this is a complicated marketplace + crypto + privacy stack"**
- True. The YC-Standard pitch deck v2 (from 2026-06-06 session) handles this by leading with credit card + concierge, not the dual-privacy router.
- Mitigation: pitch v2 narrative for VC audiences; this PRD is for engineers + ecosystem partners.

**E4 — "Two privacy modes is the next thing competitors will copy"**
- Possible. But to copy they need both Fhenix and Sui+Walrus deployments. The lock-in compounds: even if AgentCash bolts on Fhenix tomorrow, our seller wizard + buyer concierge + 100 published agents create the gravity well.

## 4. Things we explicitly do NOT build

Carry forward + extend yesterday's "What we do NOT build" list:

| # | What | Why |
|---|---|---|
| 1 | A new agent runtime | `workflowRunner.ts` is the only one |
| 2 | A new privacy primitive | Fhenix CoFHE + Seal+Walrus+MemWal both shipped |
| 3 | New payment rails | n-payment SDK speaks 8 of them |
| 4 | A rebuild of AgentCash's wallet | We integrate them as buyer-side rail |
| 5 | A rebuild of BlockRun's catalog | BlockRun is a *seller* on OpenX |
| 6 | A new monorepo package | extends `packages/api`, `packages/sdk`, `packages/openx-mcp`, `packages/frontend`, `packages/sui-contracts` |
| 7 | A third privacy tier | just two: standard / trustless |
| 8 | A privacy-mode migration for existing rows | existing rows keep `mode='fhe'` |
| 9 | A per-step privacy override | privacy is per-agent, not per-step |
| 10 | A graph-based DAG editor | text + form is enough for v1 |
| 11 | Enterprise-side multi-stakeholder approval flows | parked for v1.1 |
| 12 | Org-mode / team management | seller = single wallet |
| 13 | Agent transfer between sellers | parked for v1.1 |
| 14 | A seller marketplace token | seller is just a Postgres row + ERC-8004 reference |
| 15 | A new auth system | wallet-address auth stays |

## 5. What sign-off looks like

For PRD-14 to be considered done:
- [ ] Migration 024 applied to production DB (after staging green)
- [ ] `smoke-seller-multi-agent-flow.ts` passes
- [ ] One real seller (Pham himself, or a lighthouse partner) publishes 2+ agents under one account
- [ ] `/seller/dashboard` shows correct rolled-up earnings
- [ ] PROJECT_CONTEXT.md updated

For PRD-15 done:
- [ ] Migration 025 applied
- [ ] Marketing-7-step listed and runs from `/marketplace/workflow/marketing-7-step`
- [ ] DAG visualization renders 7 nodes
- [ ] Concierge ranks workflows beside agents (manual smoke)
- [ ] `openx_workflow_run` callable from Claude Code
- [ ] `smoke-workflow-marketplace-listing.ts` passes

For PRD-16 done:
- [ ] Migration 026 applied
- [ ] Auto-detect from Arbitrum wallet → Standard banner shown
- [ ] Auto-detect from Sui wallet → Trustless banner shown (manual override path verified)
- [ ] Privacy badge renders on agent + workflow listing pages
- [ ] `smoke-privacy-mode-router.ts` passes
- [ ] `smoke-sui-trustless-publish.ts` passes
- [ ] Substack #6 demo video recorded

## 6. Final read

The session integrates **9 hours of investigation** + **34 hours of planned engineering** into a coherent extension of the 2026-06-08 marketplace v1 master. No new packages, no new VMs, no new auth systems. Three migrations, three new SDK files, three new API services, four new pages. The lift is real but bounded.

The single biggest moat addition is **F12 contrarian-defensible** moving from 2 → 3 via the network-aware privacy router. That single design choice is what takes OpenX from "one of several agent marketplaces" to "the only marketplace with a structural privacy claim no competitor can copy in a quarter."

The single biggest risk is **T1 Stripe Connect timeline**, which is mitigated by the PayPal Express Checkout fallback already in yesterday's PRD-10. Everything else is engineering execution against a well-mapped plan.

Ship.
