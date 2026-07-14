# 08 · Pre-mortem — what could go wrong

## Method

Following the workspace's standard stress-test pattern:
- **Tigers** = real risks with concrete mitigation
- **Paper Tigers** = concerns that look scary but dismantle under scrutiny
- **Elephants** = unspoken risks nobody wants to name but should

Weighted-risk score: `probability × impact` on each Tiger, sum. Ship-it threshold is `< 6/15` per prior workspace convention.

## 5 Tigers

### T1 — Payment-skill npm downloads collapse post-split

**Probability: 30%** — Some users have `payment-skill` pinned in `package.json`. Splitting into 8 sub-skills means they see the deprecation notice but their install command still works. Migration to sub-skills is a project decision, not a package upgrade.

**Impact: MEDIUM** — Weekly downloads dip from ~765 to ~500 in W1-W2 as users delay upgrading. Recovers to ~700+ by W4 as sub-skill downloads accumulate.

**Score: 30 × MED = ~3/15**

**Mitigation:**
- Old `payment-skill/SKILL.md` stays alive through Sep 1 2026 (2-month deprecation window)
- Deprecation notice is soft: "please install individual sub-skills for better discovery"; no functional break
- Publish `payment-skill` v3.0 that re-exports the 8 sub-skills as one aggregate package (backward-compat)

### T2 — Matt Pocock's `writing-great-skills` audit skill is copyright-restricted

**Probability: 15%** — Pocock's repo is MIT-licensed (verified via github.com/mattpocock/skills LICENSE); the framework itself is public via the video. But if we clone his audit skill verbatim without attribution, that's a bad look even if legally permitted.

**Impact: LOW** — Reputational. Reframes the sprint from "we shipped a Pocock-quality audit" to "we ripped off Pocock's audit".

**Score: 15 × LOW = ~1/15**

**Mitigation:**
- Write our own `writing-great-skills` audit from scratch, referencing Pocock's public framework with proper attribution
- Substack #21 credits Pocock in the opening paragraph
- One outbound DM to `@mattpocockuk` on Twitter with the ship announcement + explicit acknowledgment

### T3 — skillsmp.com API doesn't accept our submissions

**Probability: 25%** — skillsmp.com is a young marketplace; their submission API may require repo maintainer verification, or specific frontmatter fields we don't emit, or a review queue that takes weeks.

**Impact: MEDIUM** — Blocks G4 goal. Skills still live in GitHub; users can still install via `npx github:phamdat721701/…` but the discovery angle is delayed.

**Score: 25 × MED = ~2.5/15**

**Mitigation:**
- Test submission with 1 skill first (Mon Jul 27) — if it fails, don't submit 15 more
- Fallback distribution: agentskills.io + LobeHub + Anthropic Skills Catalog PR + Cursor MCP directory
- Each fallback covers ~15-30% of the traffic skillsmp.com would; combined ≥ 80% coverage

### T4 — Pham calendar overflow (parallel sprints)

**Probability: 40%** — Concurrent commitments: n-payment v0.30 marketplace federator (~17h/wk), HyperMove Sprint 1 (~12h Aug 1), APAC community leverage (~10h/wk), OpenX K5+ enhancements. Adding this sprint's 2.5h/day (~15h/wk) means aggregate ~54h/wk — close to the 60h cap.

**Impact: MEDIUM** — Sprint slips 1-2 weeks. Day-30 → Day-45.

**Score: 40 × MED = ~4/15**

**Mitigation:**
- W1 gate on Fri Jul 11 is the escape valve — if only 2/5 criteria met, freeze W2-W4 and re-scope
- Sunday rest is mandatory (already in plan)
- Sub-skill split (W1 core work) can be parallelized with Claude Code — each sub-skill takes ~30-45 min of Pham + Claude time, not 2h
- Documentation (Substack) is drafted by Claude and Pham-reviewed; not from-scratch writing

### T5 — Skills adoption stays at 0 installs by Day-30

**Probability: 30%** — 2 million skills on skillsmp.com is a very noisy channel. Getting to ≥ 500 aggregate installs in 30 days requires either paid attention (Substack #21) landing OR one of the outbound DMs closing OR organic search via leading words matching search terms.

**Impact: MEDIUM** — F1 (cash flow) axis stays at 1/3 instead of climbing to 3/3. Rest of Gstack score holds because the skills are Pocock-quality regardless.

**Score: 30 × MED = ~3/15**

**Mitigation:**
- Substack #21 pre-writes based on the actual proof-of-work
- Twitter thread quotes Pocock directly; higher retweet probability
- Vietnamese tutorial owns an under-served language surface (empty Vietnamese payment-skill niche)
- Ship the audit skill first — that's a distinct "quality tool" niche separate from payment skills; may distribute faster on its own

## Weighted total: 3 + 1 + 2.5 + 4 + 3 = **13.5 across 5 Tigers = 2.7/15 average**

Well below the 6/15 ship-it threshold. **Sprint is ship-ready.**

## 5 Paper Tigers (dismissed)

### PT1 — "We should wait for Anthropic to standardize the format"

Dismissed. The format is already standardized — 87K stars on `anthropics/skills`, 40 host clients wired, 2M+ files on skillsmp.com. Waiting = missing the distribution window.

### PT2 — "Our SDK is more important than the SKILL.md wrapper"

Dismissed. The SDK ships to ~765 npm users/week today. The SKILL.md wrapper reaches AI agents installed in ~10-50M+ Claude Code / Cursor / Kiro / Codex / Gemini seats worldwide. The wrapper IS the SDK's distribution channel for the agent-side.

### PT3 — "We already ship an MCP server; skills are redundant"

Dismissed. MCP is the runtime protocol (JSON-RPC wire format). SKILL.md is the discovery + install + user-invocation surface. They compose orthogonally. Every one of `mattpocock/skills`'s 17 skills is a wrapper around some MCP or CLI runtime.

### PT4 — "Payment-skill has 63 triggers because payments have 63 distinct verbs"

Dismissed. `pay for` / `send usdc` / `x402` / `http 402` all fire on the same conversation and route to the same code path. The 63 triggers are Pocock's exact sediment pattern — contributors added new triggers without deleting old ones. The 8-way split unambiguously routes: `pay for` → `n-payment-pay`, `bridge XRP to FXRP` → `n-payment-xrpfi`, `swap BTC to USDC on GOAT` → `n-payment-lending`, etc. Each sub-skill needs ≤ 5 triggers to cover its branch.

### PT5 — "Splitting is more maintenance, not less"

Dismissed. 800 lines in one file with 63 triggers is more maintenance surface than 100 lines in 8 files with 4-5 triggers each. When a network-specific fix is needed (e.g. Morph passkey config changes), we edit one 100-line file, not audit 800 lines for the paragraph that references Morph. Git blame gets sharper. Reviews get faster. Every file passes `brain-skill audit` on save.

## 5 Elephants (named explicitly)

### E1 — Pham single-point-of-failure

Every skill in this proposal is written by Pham. If Pham gets sick, the sprint slips. There's no engineer 2. Mitigation: the `writing-great-skills` audit skill is the codified expertise; a future contributor can use it to write Pocock-quality skills without Pham's manual review.

### E2 — Anthropic could change the SKILL.md convention

If Anthropic v-nexts the frontmatter format or adds required fields, all 16 skills need updates. Historically Anthropic has been forward-compatible (skills that predate the convention still work). But an incompatible change is possible. Mitigation: the audit skill has a version tag in frontmatter (`schema: 1`); when Anthropic ships v2, we run `brain-skill audit --upgrade-schema` to migrate.

### E3 — skillsmp.com could shut down

2 million skills is impressive but the marketplace is young (~6 months old). If skillsmp.com pivots or shuts, our 16 submissions become worthless. Mitigation: skillsmp.com is a distribution channel, not the source of truth — GitHub is the source of truth. If skillsmp.com dies, we redistribute via LobeHub / agentskills.io / Anthropic Catalog / etc.

### E4 — Payment-skill user community may resist the split

Some users have integrated `payment-skill` into CI pipelines. Splitting means their `--help` output changes, their trigger conventions change, their install command changes. Mitigation: 2-month deprecation window + shim package + comprehensive migration guide in Substack #22 retro post.

### E5 — Ourselves as our own worst enemy

The most likely failure mode is that we write 16 skills, all pass audit, all ship to skillsmp.com, and then never update them. Skills need maintenance — protocols change, endpoints move, deprecations happen. Without a maintenance rhythm (say, monthly `brain-skill audit --all` + fix), the skills we ship in July become sedimented by Q4 2026. Mitigation: add a `SKILL_AUDIT_MONTHLY` cron in bd-team's agent-OS (Jun 15 session) that re-audits all in-tree skills on the 1st of every month + opens GitHub issues on any FAIL.

## The single line that decides ship-or-skip

If you can answer YES to this question, ship the sprint. If not, don't.

> *"Do you believe that 16 Pocock-quality SKILL.md files on skillsmp.com + agentskills.io + LobeHub + Anthropic Catalog + 7 host-installer directories, referencing our production-quality n-payment / OpenX / sui-memory / HyperMove / Kinetic + brain-skill code, distributed under MIT with a Substack + Vietnamese tutorial launch, delivers >= 500 agent-side installs in 30 days and creates the foundation for 5 000+ by Day-90?"*

Answer: **YES**, on evidence of:
- `frontend-design` = 277 000 installs (one skill, one third of a million)
- skillsmp.com = 2 035 379 SKILL.md files indexed (channel is real)
- ~40 host clients (install surface is real)
- Coinbase x402 = 165M agent tx by April 2026 (agent-payment demand is real)
- Zero direct payment-skill competitors on skillsmp.com today (empty quadrant)
- 75h Pham time in 30 days (feasible within cap)

Ship it.

## The 30-second family test

Read this to a non-technical family member:

> *"There's an app store for the little text files that tell AI helpers what our products do. Ours are mostly missing, and the one we have is 8× too big and confusing. We're going to fix that by splitting the big one into 8 smaller focused ones, writing 6 new ones for products that don't have any, and putting all 16 on the app store. Two million other files are already there. Ours will be smaller and clearer than most. It'll take 30 days and about 2.5 hours a day."*

If they say *"why don't you already?"* — correct reaction.

## The trigger sentence

> *"Matt Pocock spent 20 minutes at AI Engineer World's Fair proving that most skills are too big and giving us the exact rubric to fix ours. We ran the rubric against our own 8 workspace products and found we're the exact anti-pattern he warns against — 800-line SKILL.md with 63 triggers and zero leading words. The 30-day sprint is the correction: 16 Pocock-quality skills, 5 AGENTS.md, 1 audit tool, 2 Substacks, 8 DMs, and one-line `npx web3-agent-skills setup` that installs the family into ~40 supported agent hosts. Cost: 75 hours over 30 days. Upside: agent-side distribution for the entire workspace at zero incremental infrastructure cost. Ship."*
