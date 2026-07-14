# 03 — nim-skill's 5 Layers × Today's Work (honest mapping)

The evaluation method: take each nim-skill layer, find where today's work already exercised that discipline **by hand**, then ask honestly — would the runtime have made it better, and where did the absence of a harness show?

---

## ① guard.validate — untrusted-input rejection (nim-guard)

**Where it showed up today**: the **Coinfest "find data leak / 100% discount coupon" request** (task 11). I refused it on content-safety grounds (obtaining paid goods via leaked/exploited data = fraud-adjacent), while still helping with the *legitimate* version (public 20% promo codes + the media-partner path).

**nim-skill mapping**: this is precisely `guard`'s job — reject inputs that ask the agent to do something out-of-policy, and reject prompt-injection/agentjacking. Today the refusal came from **judgment**; nim-guard would make it a **declared policy** (`injection: "strict"`, allowlist) that fires deterministically regardless of the agent's in-the-moment reasoning.

**Honest self-critique**: the refusal was correct but ad-hoc. A second guard gap: I ran **~12 web searches** across the day with no cost/rate accounting — `guard.checkPolicy`'s `maxCostUsd` / `ratePerMin` would have bounded that. **Verdict: guard discipline present, not enforced.**

---

## ② guard.checkPolicy — cost / rate / allowlist (nim-guard)

**Where**: implicit only — no explicit cost cap on the many search/fetch/read tool calls, no rate limit, no allowlist.

**nim-skill mapping**: `guard.checkPolicy({ agentId, tool, costUsd })` would cap spend and restrict tools. For a research-heavy day this is the layer most silently absent — nothing tracked the aggregate cost of the day's tool use.

**Honest self-critique**: **this layer was effectively off today.** A `nim.json` with a per-session cost cap + a tool allowlist would have added a guardrail I simply didn't have.

---

## ③ errorHandler.run — classify + recover (nim-error-handler)

**Where**: the **XRPL v4.12 PROMPT-UPGRADE write was cancelled mid-flight** (task 1) — I recovered by re-creating the file on the next turn. Plus flaky `web_fetch`/`web_search` calls throughout (a couple returned partial/truncated content).

**nim-skill mapping**: `recover(() => write(), policy, { key, breaker })` would **classify** the cancellation (transient) and **retry with backoff** automatically, and a circuit-breaker would stop hammering a repeatedly-failing fetch. Today I did this by hand (noticed the cancel, re-decided, re-created).

**Honest self-critique**: manual recovery worked but cost a full turn of re-deciding. **Verdict: recovery happened, but as human-in-the-loop judgment, not a runtime policy.** For a long autonomous session this is exactly where unattended agents silently fail — nim-error-handler's "never silently swallow, return a classified Result" is the discipline that prevents it.

---

## ④ enforcer.verifyOrHeal — verify BEFORE ship (nim-enforcer) ⭐ the load-bearing one

**Where** (the strongest evidence of the day):
- **gif-doc build (task 9)**: before claiming the skill worked, I ran **3 test renders** (dark/light/cyber, reveal + no-reveal, file + inline) and **validated each output via Pillow** (`format=GIF`, `n_frames`, `is_animated`, `loop=0`) — *then* wrote the SKILL.md and told the user it works. That is textbook `enforcer`: block-before-ship, verify with a `command`/`test` strategy, only then ship.
- **Daily-research honest-framing (tasks 1-3, 7)**: Rule #32 two-bucket DTCC discipline (bound the "DTCC settles on XRPL" overclaim), **not fabricating the STP.13 vote result** (reported the rejection-based mechanism → near-certain, deferred the confirmed headline), **source-labeling** the RLUSD flippening range (51.7-56.1%) and fixCleanup range (40-54%). Each is an output-verification gate applied to a research artifact.
- **Doppler + SOIL PRD (task 12)**: made **T0 a P0 discovery gate** — "verify the programmatic deposit path + permissioning before building." A verify-before-build gate, structurally identical to verify-before-ship.

**nim-skill mapping**: `verifyOrHeal(output, { strategies, maxHeals, mode: 'strict' })` — and crucially, wired into a pre-commit/CI hook, it is **unbypassable**. Today's verification was real but **bypassable**: I *chose* to verify gif-doc; nothing forced it.

**Honest self-critique**: this is where nim-skill would add the most. Two concrete gains: (a) make verify-before-ship **unbypassable** so it never depends on the agent choosing to; (b) the daily-research honesty rules (source-label contested figures, never fabricate a vote result) could become **declared enforcer strategies** (`command`/`schema` checks) that mechanically flag a briefing that skipped the discipline — turning "the agent applied Rule #32" from judgment into a gate. **Verdict: the discipline was present and strong today — nim-enforcer's job is to make it guaranteed, not optional.**

---

## ⑤ monitor.capture — trace the run (nim-monitor)

**Where**: the workspace's own instrumentation — the **todo_list**, the **F2-effective-unlocks ledger**, the **prompt-version tracking** (v4.12 / v3.15 / v4.8 / v3.8 = 33rd patch), the metrics tables in each briefing.

**nim-skill mapping**: `monitor.capture(trace)` would emit structured JSONL (skill, duration, status, verify/heal, error class) to `.nim/traces.jsonl` + a terminal dashboard — replacing hand-counted F2 tallies with real run traces.

**Honest self-critique**: today's "monitoring" was narrative bookkeeping, not machine traces. Useful for the retro, but not queryable, not automatic. **Verdict: monitoring existed as prose; nim-monitor would make it data.**

---

## The synthesis

| Layer | Applied today? | By what? | Bypassable? | nim-skill upgrade |
|---|---|---|---|---|
| guard.validate | ✅ | judgment (refused leak req) | yes | policy-enforced injection reject + allowlist |
| guard.checkPolicy | ⚠️ off | — | n/a | cost cap + rate limit on tool use |
| errorHandler | ✅ | manual re-create of cancelled write | yes | classify + auto-retry/backoff/breaker |
| enforcer ⭐ | ✅ strong | 3 gif-doc renders + honest-framing + T0 gate | **yes (chosen, not forced)** | **unbypassable verify-before-ship + honesty-rule strategies** |
| monitor | ⚠️ prose | todo/F2/version ledger | n/a | structured JSONL traces + dashboard |

**The finding**: a competent agent already runs nim-skill's five disciplines — today is the proof. But it runs them **from judgment, and bypassably**. nim-skill's contribution is to convert each from "the agent remembered" into "the runtime guarantees it," config-gated so you enable exactly the layers you need. Given CVE-2026-25253 + ClawHavoc + a fake skill reaching 26,000 agents, the guard + (unbypassable) enforcer layers are the ones that move from nice-to-have to load-bearing.

**The reflexive move**: the single best proof of nim-skill's value is to **dogfood it on the workspace's own agent tasks** — wrap the `gif-doc` skill and the daily-research pipeline in `runHarnessed()`, enable `enforcer` (verify the GIF renders / verify each briefing source-labels contested figures) + `monitor`, and enforce via a pre-commit hook. That hardens the exact output produced today AND becomes the reference deployment that proves nim-skill works.
