# 04 · Gap matrix — 8 products × 10 Pocock quality axes

## Method

For each of the 8 workspace products, score the agent-skill integration on 10 axes derived from Matt Pocock's 4-pillar framework + AGENTS.md/AutoResearch findings. Score: `3/3` = fully meets, `2/3` = partial, `1/3` = mostly missing, `0/3` = absent, `n/a` = doesn't apply.

## The 10 axes

| # | Axis | Pocock pillar / source |
|---:|---|---|
| A1 | Ships a `SKILL.md` at all | Prerequisite |
| A2 | `SKILL.md` ≤ 200 lines | Structure |
| A3 | ≤ 5 triggers per skill | Trigger + Pruning |
| A4 | User-vs-model invocation deliberately chosen | Trigger |
| A5 | Steps and reference separated | Structure |
| A6 | Branching reference behind context pointers | Structure |
| A7 | ≥ 1 leading word used ≥ 3× | Steering |
| A8 | Passes deletion test on ≥ 90% of paragraphs | Pruning |
| A9 | Installed into ≥ 5 agent hosts (Claude/Kiro/Cursor/Codex/Gemini/Copilot/Windsurf) | Distribution |
| A10 | Submitted to skillsmp.com | Distribution |

## The score matrix (today)

| Product | A1 | A2 | A3 | A4 | A5 | A6 | A7 | A8 | A9 | A10 | Total | % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **n-payment core** | 0 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | 0 | 0 | 0/12 | 0% |
| **payment-skill** | 3 | 0 | 0 | 1 | 1 | 0 | 0 | 1 | 3 | 0 | 9/30 | 30% |
| **agent-payment** | 3 | 2 | 1 | 2 | 3 | 2 | 0 | 2 | 1 | 0 | 16/30 | 53% |
| **OpenX marketplace** | 0 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | 0 | 0 | 0/12 | 0% |
| **sui-memory** | 0 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | 0 | 0 | 0/12 | 0% |
| **HyperMove** | 0 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | 0 | 0 | 0/12 | 0% |
| **Kinetic** | 0 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | 0 | 0 | 0/12 | 0% |
| **brain-skill** | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 3 | 2 | 1 | 26/30 | 87% |

**Aggregate:** 51 / 168 possible = **30%**. brain-skill is our only Pocock-tier skill; agent-payment is on the path; payment-skill is the bloat outlier; five production products don't play at all.

## Per-product diagnostic

### n-payment core

| Axis | Detail |
|---|---|
| A1 | ❌ No SKILL.md at `/Users/phamdat/payment/n-payment/SKILL.md` (grep-verified) |
| A9 | ❌ Zero host installers for the n-payment core repo itself |
| A10 | ❌ Never submitted to skillsmp.com |

**Diagnosis:** The n-payment repo is the SDK; distribution is expected to happen through the `payment-skill` wrapper (Product 2). The problem is that wrapper is broken (see below), and the SDK repo could benefit from a small, tightly-scoped `SKILL.md` of its own — one that installs the SDK, sets up the wallet, and points to sub-skills. Analogous to `mattpocock/skills`'s `two-prd` skill: one file, tightly scoped, points to reference material only when needed.

**Target:** Ship a **new** 80-line SKILL.md at n-payment repo root that (a) does `npm install n-payment`, (b) creates a wallet under `~/.n-payment/`, (c) sets up testnet, (d) surfaces `fetchWithPayment(url)` as a leading word repeated 4× throughout, (e) lists 3 user-invoked triggers only (`n-payment setup` / `n-payment status` / `n-payment demo`), and (f) links to the 8 branch-specific sub-skills as external references.

---

### payment-skill

| Axis | Score | Detail |
|---:|---|---|
| A1 | 3/3 | Ships a `SKILL.md`; that part works |
| A2 | 0/3 | 800 lines; Pocock's target is ≤ 200 |
| A3 | 0/3 | **63 triggers**, of which 8+ are near-duplicates |
| A4 | 1/3 | Not explicitly declared; defaults to model-invoked at 63-trigger scale = predictable false-positives |
| A5 | 1/3 | Steps and reference interleaved by network (Morph section has both mixed together) |
| A6 | 0/3 | Zero context pointers to external MD files. Everything inline. |
| A7 | 0/3 | No repeated leading words. `fetchWithPayment(url)` appears once. |
| A8 | 1/3 | ~30-40% of the file could be deleted with no behavior change (capability duplication with CLI --help) |
| A9 | 3/3 | Installs into 7 hosts (Claude/Kiro/Cursor/Windsurf/Continue/Gemini/Copilot) — the ONE strong axis |
| A10 | 0/3 | Never submitted to skillsmp.com |

**Diagnosis:** Everything except distribution mechanics is broken. The 63-trigger monolith is what Pocock explicitly warns against ("this huge amount of sediment with often irrelevant material for the skill"). The multi-host installer is production-quality and should be preserved and reused for the 8 sub-skills after the split.

**Target:** Split into 8 sub-skills:
1. `n-payment-setup` — wallet + config (≤ 100 lines)
2. `n-payment-pay` — pay any URL (≤ 120 lines, leading word `fetchWithPayment`)
3. `n-payment-paywall` — create a paywall (≤ 120 lines, leading word `paidTool`)
4. `n-payment-bazaar` — discover paid services (≤ 100 lines, leading word `discover`)
5. `n-payment-xrpfi` — XRPL + Flare corridor (≤ 150 lines, leading word `XRPFi corridor`)
6. `n-payment-offramp` — USDC → fiat (≤ 100 lines, leading word `off-ramp`)
7. `n-payment-lending` — BTC lending on GOAT (≤ 120 lines, leading word `lockAndBorrow`)
8. `n-payment-identity` — ERC-8004 register + reputation (≤ 100 lines, leading word `registerAgent`)

Total: ~910 lines across 8 files = **8× more discoverability, same total tokens**.

---

### agent-payment

| Axis | Score | Detail |
|---:|---|---|
| A1 | 3/3 | Ships SKILL.md |
| A2 | 2/3 | 250 lines; slightly over Pocock's ideal but within tolerance |
| A3 | 1/3 | 15 triggers; better than 63 but still 3× the ideal |
| A4 | 2/3 | Trigger list under `when_to_use` shows deliberate scoping; not explicitly declared model-vs-user |
| A5 | 3/3 | 19 tools cleanly numbered; decision-guide table maps intent → tool # |
| A6 | 2/3 | ClawUp integration is a clean side-section; multi-agent pattern is separate; still could externalize the 19-tool catalog |
| A7 | 0/3 | Zero repeated leading words. `remote_send(target=…)` appears 3× but as API-call snippet, not conceptual anchor |
| A8 | 2/3 | Some duplication (steps 5→6 + standalone Discover/Select sections); minor |
| A9 | 1/3 | Ships as Docker MCP for ClawUp; installers for Claude/Kiro/Cursor not documented in the skill itself |
| A10 | 0/3 | Never submitted to skillsmp.com |

**Diagnosis:** The closest to Pocock-quality of our current skills. Needs 3 upgrades: (1) add `paidTool` as a repeated leading word, (2) declare user-vs-model invocation explicitly with `disable-model-invocation: false` (kept model-invoked because ClawUp workflows benefit from autofire), (3) submit to skillsmp.com.

**Target:** Same file, +3 leading-word instances, -30 lines trim, submit. Total effort: ~2 hours.

---

### OpenX marketplace

| Axis | Detail |
|---|---|
| A1 | ❌ No SKILL.md |
| A9 | ⚠️ Ships MCP at `api.openx.so/mcp` but requires manual `~/.claude/mcp.json` edit |
| A10 | ❌ Zero skillsmp.com presence |

**Diagnosis:** OpenX has a live production marketplace with 5 MCP tools shipped, but an AI agent installed in Claude Code has no automatic way to discover or install OpenX. Given the Q3 2026 buyer-side push (PRD-K 74% → 11% drop-off reduction Jun 29), agent-side discovery is the mirror side of the same problem — an AI agent that wants to hire an OpenX agent for its user needs a skill to teach it that OpenX exists.

**Target:** Ship `openx-marketplace-skill` (new, ≤ 150 lines) with:
- Frontmatter: `name: openx-marketplace`, description names the outcome ("hire an AI agent from OpenX")
- Leading word: `hire an agent`
- 4 triggers only (`hire an agent for [task]` / `find an agent for [task]` / `openx browse` / `openx run [agent-id]`)
- 3 steps: (1) call `openx_browse_agents` MCP tool with the task, (2) show top 3 agents, (3) call `openx_hire_agent` with confirmation
- Context pointers to external references for edge cases (agent verification tiers, dispute flow)
- Multi-host installer via reused `payment-skill/src/hosts.ts` module

---

### sui-memory

| Axis | Detail |
|---|---|
| A1 | ❌ No SKILL.md (though `openx-memory-skill` v0.1 planned in Jun 27 session) |
| A9 | ⚠️ Ships own MCP with 7 tools; requires manual wiring |
| A10 | ❌ Zero skillsmp.com presence |

**Diagnosis:** Same story as OpenX. The Jun 27 planning session for `openx-memory-skill` v0.1 identified this exact gap and locked a plan; it hasn't shipped yet.

**Target:** Ship `sui-memory-recall` (new, ≤ 130 lines). Leading word: `recall`. 3 user-invoked triggers (`recall my [topic]` / `remember [content]` / `search my memory for [topic]`). Wraps the 7 MCP tools with a Pocock-sized surface.

---

### HyperMove

| Axis | Detail |
|---|---|
| A1 | ❌ No SKILL.md |
| A9 | ⚠️ Ships WebMCP `.well-known/webmcp.json` — orthogonal protocol, not Anthropic Skill |
| A10 | ❌ Zero skillsmp.com presence |

**Diagnosis:** HyperMove's WebMCP is a *different protocol* (Chrome-native, in-browser JSON-RPC). But an AI agent installed in Claude Code that wants to interact with WebMCP-enabled dApps needs a *client-side skill* that teaches it what WebMCP is + how to speak the protocol + a list of known WebMCP-enabled sites. This skill would sit orthogonally to HyperMove's on-site WebMCP infrastructure.

**Target:** Ship `hypermove-webmcp` skill (new, ≤ 140 lines). Leading word: `WebMCP-enabled`. 3 user-invoked triggers (`interact with WebMCP dApp` / `use webmcp` / `pay a dApp`). 3 steps: (1) fetch `/.well-known/webmcp.json` from the site, (2) parse the tool manifest, (3) call the tool via JSON-RPC 2.0 with x402 payment if needed.

---

### Kinetic

| Axis | Detail |
|---|---|
| A1 | ❌ No SKILL.md |
| A9 | ⚠️ REST API only; not even an MCP layer |
| A10 | ❌ Zero skillsmp.com presence |

**Diagnosis:** Kinetic has the least agent-side surface of any product. REST API only. But prediction-cards + prophecy markets are naturally agent-callable primitives.

**Target:** Ship `kinetic-prophecy-cards` skill (new, ≤ 110 lines). Leading word: `swipe`. 3 user-invoked triggers (`swipe a prophecy card` / `bet on a prediction` / `kinetic card [id]`). Wraps 3 REST endpoints as MCP tools first (create `packages/kinetic-mcp` in the signal repo), then adds SKILL.md above.

---

### brain-skill

| Axis | Score | Detail |
|---:|---|---|
| A1 | 3/3 | Ships templated SKILL.md via `templates/` |
| A2 | 3/3 | All templates are small |
| A3 | 3/3 | Templates enforce ≤ 5 triggers |
| A4 | 3/3 | User-invoked default in the template |
| A5 | 3/3 | Steps and reference cleanly separated |
| A6 | 3/3 | Templates include context-pointer example |
| A7 | 2/3 | `remember` / `recall` are the natural leading words but templates don't yet coach the user to define them |
| A8 | 3/3 | Templates are minimal |
| A9 | 2/3 | `openx/brain-skill/bin/brain-skill setup` installs to 8 hosts (Claude/Cursor/Codex/Kiro/Gemini/OpenCode/Hermes/Factory) — actually better than payment-skill's 7 |
| A10 | 1/3 | brain-skill repo is on GitHub (MIT) but not submitted to skillsmp.com as a product |

**Diagnosis:** brain-skill is our reference model. It IS the Pocock-quality skill because Pham built it that way from the start. Two upgrades: (1) add coaching in templates about leading words, (2) `brain-skill audit <skill-dir>` subcommand that runs the `writing-great-skills` checklist against any target skill.

**Target:** +30 lines to templates + a new `brain-skill audit` subcommand (~100 LOC in `packages/cli`). Total effort: ~4 hours.

---

## Cross-cutting gaps (not per-product)

### G1 — No workspace-level `AGENTS.md` files
None of the 5 production monorepos ship `AGENTS.md` today. This is a free unlock — read natively by every major coding agent, in 60K+ public repos by May 2026. Effort: 5 files × ~15 minutes each = 1.25 hours.

### G2 — No in-tree `writing-great-skills` audit skill
We have no automated way to catch a new 800-line SKILL.md before it lands. Adding a Pocock-cloned `writing-great-skills` skill to the workspace + a git pre-commit hook that runs `brain-skill audit` on any new SKILL.md file = permanent quality floor. Effort: ~3 hours.

### G3 — No unified `web3-agent-skills` meta-skill
Once we ship 12 payment-adjacent skills, an AI agent installed in Claude Code today has to install 12 separately. A meta-skill (like Anthropic's own `skills` collection) that indexes all 12 via context pointers + one `npx web3-agent-skills setup` installs the family = one-line install. Effort: ~4 hours (small SKILL.md + index script that clones the 12 sub-skill folders).

### G4 — No skillsmp.com submission
Zero of our current 3 skills are on skillsmp.com. This is the entire distribution point of the exercise. Effort: 12 skills × ~10 minutes each = 2 hours.

## Aggregate opportunity

Adding up per-product upgrades + cross-cutting gaps:

| Category | Effort | Deliverable |
|---|---|---|
| payment-skill 8-way split | ~14 h | 8 sub-skills |
| agent-payment leading-words + trim | ~2 h | Updated SKILL.md |
| New n-payment-core skill | ~3 h | New SKILL.md at n-payment root |
| New openx-marketplace skill | ~4 h | New skill package |
| New sui-memory-recall skill | ~3 h | New skill package (refines Jun 27 plan) |
| New hypermove-webmcp skill | ~4 h | New skill package |
| New kinetic-prophecy-cards skill | ~3 h | New skill package (+ kinetic-mcp wrapper) |
| brain-skill audit subcommand | ~4 h | New CLI subcommand |
| G1 — 5 AGENTS.md files | ~1.25 h | 5 files |
| G2 — writing-great-skills in-tree | ~3 h | New audit skill + git hook |
| G3 — web3-agent-skills meta-skill | ~4 h | New meta-skill + index script |
| G4 — skillsmp.com submissions | ~2 h | 12 submissions |
| Substack #21 + Vietnamese tutorial | ~6 h | 2 posts |
| **Total** | **~53 h** | **12 skills + 5 AGENTS.md + 1 audit + 1 meta + 12 submissions + 2 posts** |

Fits inside a 30-day sprint at ~1.8 h/day = well within Pham's 60h/week cap.
