# nim-skill v0.2 — Token-Efficiency + Reliability Upgrade Proposal

**Date**: 2026-07-13 · **Topic**: cross-product · **Type**: product-upgrade proposal (AutoResearch + Gstack)
**Ask**: investigate the current agentic market → propose upgrades to make **nim-skill** better AND save tokens.

## The thesis in one line

A reliability harness *naively* adds tokens (extra verify calls, retries, trace context) — so v0.2's job is to make nim-skill **net-token-negative by design**: spend cheap deterministic checks to prevent the expensive re-do loops that dominate agent token cost (a 10-cycle ReAct retry ≈ 50× a single pass), while adding the one harness verb nim-skill is missing — **"see" (context/token budget)** — and a lightweight **"remember" (verify/priors cache)**.

## The 5-verb frame (Berkeley harness lecture)

A runtime governs what the model can **see · do · verify · remember · recover**. Where nim-skill stands:

| Verb | nim-skill today | v0.2 |
|---|---|---|
| **do** (boundary) | ✅ nim-guard (validate + policy) | + artifact-integrity check (defer v0.3) |
| **verify** | ✅ nim-enforcer (block-before-ship) | + token-ROI accounting |
| **recover** | ✅ nim-error-handler (classify + retry/breaker) | + cache-aware retry |
| **observe** | ✅ nim-monitor (traces) | + token/cost budget trace |
| **see** (context) | ❌ **missing** | 🔨 **nim-context (NEW): progressive disclosure + token budget + SKILL.md compression** |
| **remember** | ❌ missing | 🔨 **nim-memory-lite: verify-result + priors cache** |

## Files

| File | What |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | The net-token-negative thesis + the 5 locked upgrades + honest caveats |
| [`01-market-state.md`](./01-market-state.md) | Verified agentic token-efficiency + harness-frontier research (SkillReducer, Context Rot, TOON/TRON, 50× retry economics, Affordance harness) |
| [`02-v02-upgrade-proposal.md`](./02-v02-upgrade-proposal.md) | The 5 locked upgrades (U1-U5) with mechanics, token math, and config surface |
| [`03-gstack-and-verify.md`](./03-gstack-and-verify.md) | Gstack 15-frame review + pre-mortem + ship decision |

## The 5 locked upgrades (Gstack-prioritized, token-first)

1. **U1 — `nim-context` (NEW 5th primitive)**: progressive disclosure + per-run token budget + compress the harness's own SKILL.md files (SkillReducer 48%/39%). The "see" verb; stops the harness being a context tax.
2. **U2 — sub-agent / isolated-context skill body**: run `skill.execute` + heal retries in an isolated context; return only verified output + a compact trace to the main agent (the biggest context-window saver).
3. **U3 — token-ROI accounting**: measure tokens *saved* by verify-before-ship (avoided re-do) + classify-don't-blind-retry (avoided 50× loop); reframes reliability overhead as measured net savings — and is the closest nim-skill gets to a $ value (addresses the retro's F1=0).
4. **U4 — `nim-memory-lite`**: cache verify results + episodic priors so identical/similar work skips re-verification/re-derivation (reliability + token savings).
5. **U5 — compact heal-feedback + terminal-only token-optimized serialization**: minimal structured heal feedback; adopt TOON/TRON **only** for terminal one-shot payloads (honest caveat: TOON cascades on multi-turn + collapses parallel tool-calls).

**Deferred to v0.3** (named, not built): Router/adaptive skill selection; behavioral-integrity verification of the skill artifact itself.

## Ship shape

- Additive, config-gated (`nim.json`), backward-compatible (all off ⇒ v0.1 behavior).
- ~2-3 weeks; U1+U3 first (highest token ROI, lowest complexity).
- **The honest headline**: v0.2 turns "a harness that costs tokens for safety" into "a harness that *saves* tokens while adding safety" — which is both the better product and the closest thing to a revenue-relevant value line nim-skill has.
