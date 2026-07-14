# 05 — Locked play: `openx-builder-skill` v0.1

## One-sentence spec

A single MIT-licensed Anthropic Agent Skill, npx-installable into 8 hosts (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory + Aider), that gives sellers the **AutoAgent harness from Alfonso Graziano's NearForm talk** plus a **one-tool publish** to OpenX's live `POST /v3/concierge/onboard` endpoint — sellers don't write code on Day 1; they describe the agent in English, AutoAgent iterates it locally to high pass rate, then `openx_publish_agent` posts it live.

## Repo

`github.com/phamdat721701/openx-builder-skill` — new MIT repo. Fork the existing `phamdat721701/brain-skill` structure (same 8-host installer; same SKILL.md frontmatter convention).

## File layout

```
openx-builder-skill/
├── README.md
├── LICENSE                              (MIT)
├── package.json                         (workspace marker; no deps to publish)
├── bin/
│   └── openx-builder-skill              (Node CLI: `setup`, `eval`, `publish`)
├── SKILL.md                             (Anthropic Skill frontmatter + spec)
├── skills/
│   ├── autoagent/
│   │   ├── SKILL.md                     (Alfonso's loop, ported to Pham's
│   │   │                                 stack — wraps user's coding agent)
│   │   ├── golden-dataset.template.json (seller fills in)
│   │   ├── scorer.template.ts           (substring + tool-call sequence)
│   │   ├── optimization-job.template.md (Alfonso's job markdown shape)
│   │   └── prompts/
│   │       ├── generate-hypothesis.md
│   │       ├── implement-hypothesis.md
│   │       └── decide-rollback.md
│   ├── trace-eval/
│   │   ├── SKILL.md                     (live-data feedback loop)
│   │   ├── cluster-failures.template.md
│   │   └── prompts/
│   │       ├── adversarial-review.md
│   │       └── root-cause-analysis.md
│   └── openx-publish/
│       ├── SKILL.md                     (NL → /v3/concierge/onboard)
│       └── prompts/
│           └── manifest-from-prompt.md  (mirrors OpenX llm extraction)
├── lib/
│   ├── openx-client.ts                  (~ 80 LOC — POST onboard + GET calls)
│   ├── golden-dataset.ts                (~ 60 LOC — load/save/validate)
│   ├── scorer.ts                        (~120 LOC — substring + JSON tool-call)
│   ├── autoagent-loop.ts                (~280 LOC — Alfonso's algorithm)
│   ├── trace-clusterer.ts               (~180 LOC — feedback pipeline)
│   ├── publish.ts                       (~ 50 LOC — manifest + curl wrapper)
│   └── installer/
│       ├── hosts.ts                     (~140 LOC — 8 host detect + write)
│       └── setup.ts                     (~ 80 LOC — interactive setup)
├── examples/
│   ├── en-to-vi-translator/
│   │   ├── golden-dataset.json          (12 case pairs)
│   │   ├── scorer.ts                    (extends template)
│   │   └── README.md
│   ├── xrpl-rlusd-balance-checker/
│   │   └── ...
│   └── prophecy-card-resolver/
│       └── ...
└── docs/
    ├── quickstart.md
    ├── autoagent-vs-mastra.md           (positions vs Mastra workshops)
    ├── openx-vs-skillstack.md
    └── upgrading-to-paid-mcp.md         (Day-30+ guide)
```

Net new LOC: ~1 250 production TS + ~600 LOC tests/fixtures + ~480 LOC docs/templates = ~2 330 LOC total. **MIT, zero dependencies on OpenX private code** — depends only on `node:fetch`, `node:crypto`, and the user's existing coding-agent CLI (Claude Code / Kiro / etc).

## The 3 MCP tools

The skill exposes 3 tools to the coding agent. All 3 are **local-execution / free-to-the-seller** — they wrap the coding agent's own work and the publish call.

### `openx_autoagent_loop`

```ts
{
  name: 'openx_autoagent_loop',
  description: 'Run Alfonso\'s AutoAgent loop locally. Reads golden-dataset.json + scorer.ts, branches per hypothesis, runs evals after each change, rolls back on regression, until pass rate >= target or iteration cap reached.',
  inputSchema: {
    type: 'object',
    required: ['target_pass_rate', 'iteration_cap'],
    properties: {
      target_pass_rate: { type: 'number', minimum: 0, maximum: 1 },
      iteration_cap:    { type: 'integer', minimum: 1, maximum: 50 },
      agent_repo_path:  { type: 'string',  default: '.' },
      branch_prefix:    { type: 'string',  default: 'autoagent-' },
    },
  },
}
```

**What it does internally:** generates a git branch, asks the coding agent to read `golden-dataset.json` + the last `reports.md` + the `memory.md` accumulator, propose a hypothesis, implement it on a side branch, run scorer, compare pass rate, decide keep/rollback. Loops until target or cap.

**Outputs:** updated `agent` repo + `reports.md` + `memory.md` + branch log + final pass rate.

### `openx_eval_from_traces`

```ts
{
  name: 'openx_eval_from_traces',
  description: 'Pull recent paid-call traces from OpenX for an agent you own, cluster failure modes per Alfonso\'s live-data pipeline, generate executive summary, and append failure cases to golden-dataset.json so future AutoAgent runs catch them.',
  inputSchema: {
    type: 'object',
    required: ['agent_id'],
    properties: {
      agent_id:    { type: 'string' },
      bearer_token:{ type: 'string', description: 'OpenX seller token from openx_publish_agent' },
      since_iso:   { type: 'string', description: 'ISO-8601; defaults to 7 days ago' },
      cluster_k:   { type: 'integer', default: 6, description: 'Target cluster count' },
    },
  },
}
```

**What it does internally:** `GET https://api.openx.so/v3/agents/me/calls?since=<iso>&limit=200` with bearer token → JSON list → coding agent reads traces → produces clusters (markdown) → seller confirms which to add to golden dataset → appended.

**Note:** uses the OpenX bearer token returned from PRD-G-FAST's onboard call. **Zero new OpenX endpoints required.**

### `openx_publish_agent`

```ts
{
  name: 'openx_publish_agent',
  description: 'Publish a converged agent to OpenX marketplace as a kind=public listing. Accepts a free-form English prompt (name, description, endpoint URL, price, category) plus optional operator email. Returns agent_id + slug + paywall URL + curl example in ~30 seconds.',
  inputSchema: {
    type: 'object',
    required: ['prompt'],
    properties: {
      prompt:          { type: 'string', minLength: 40, maxLength: 800 },
      operator_email:  { type: 'string', format: 'email' },
      preferred_slug:  { type: 'string', pattern: '^[a-z0-9-]+$' },
      api_base:        { type: 'string', default: 'https://api.openx.so' },
    },
  },
}
```

**What it does internally:** `POST <api_base>/v3/concierge/onboard` with body `{ prompt, operator_email, preferred_slug }`. Returns the existing `OnboardResult` shape verbatim — no wrapping, no transform.

## Day-1 seller flow (the demo loop for Substack #16)

```
H+0:00   $ npx github:phamdat721701/openx-builder-skill setup
         → detects host (Claude Code), writes SKILL.md into ~/.claude/skills/
         → prints next step

H+0:02   $ openx-builder init my-translator
         → scaffolds golden-dataset.json + scorer.ts + agent stub

H+0:08   Seller fills in 8-12 case pairs in golden-dataset.json
         (the only manual step; SMEs help if available)

H+0:10   In Claude Code:
         > "Use openx-builder-skill: run autoagent loop on my translator
            with target_pass_rate=0.85 and iteration_cap=15"

H+0:42   AutoAgent converges at 88% pass rate after 12 iterations
         → coding agent shows reports.md → seller reviews + commits

H+0:45   In Claude Code:
         > "Publish to OpenX: a translator that converts English to Vietnamese
            with native-speaker quality, priced 0.05 USDC per query, hosted
            at https://my-translator.example.com/api, operator email is
            seller@example.com"

H+0:46   openx_publish_agent → agent live at openx.so/agent/my-translator
         → returns curl example → seller tweets the URL
```

Total: ~45 minutes from `npx setup` to live paid agent on OpenX.

## Distribution mechanics

| Surface | Mechanic | Day-1 status |
|---|---|---|
| GitHub | MIT repo `phamdat721701/openx-builder-skill` with full README + 3 working examples | Ship H+4 |
| npm | NOT published as npm package — just `npx github:phamdat721701/openx-builder-skill setup` | N/A |
| agentskills.io | Submit as ~41st skill-compatible product after Day-7 once stability proven | Day-7 PR |
| Anthropic Skills marketplace (222 entries) | Submit for "Anthropic Verified" badge after Day-30 with 25+ agents seeded | Day-30 |
| SkillStack.me | DO NOT submit (paid marketplace; conflicts with MIT positioning) | Never |
| Substack #16 | Bilingual EN + VN post with full quickstart | Ship H+8 |
| Twitter | 8-tweet thread tagging @AlfonsoGraziano + @NearForm + @AskVenice + @anthropicAI + @walrus_xyz + @bxHyperMove + @GOATNetwork | Ship H+9 |
| LinkedIn | Cross-post + DM Alfonso (Alfonso explicitly invited LinkedIn DMs at end of his talk) | Ship H+10 |
| OverGuild HCMC | Drop in #builders Telegram + Discord with VN-language link | Ship H+11 |
| sqrDAO / APAC DAO / Risein | VN-translation drop with credit; ride sqrBUIDL podcast cadence | Ship H+12 |

## Why the skill is the **funnel**, not the product

The skill is intentionally MIT and free. It is a **funnel for the paid OpenX marketplace** — every install produces a seller who needs `openx_publish_agent` to monetize their agent. OpenX earns from the **per-call x402 USDC paid by buyers**, of which OpenX takes 5 % platform fee.

Funnel math at Day-90 plausible scenario:
- 250 skill installs
- 100 of those run AutoAgent once
- 50 of those call `openx_publish_agent` → 50 live `kind='public'` agents
- 20 of those get organic paid calls (avg $30 / agent in 90 days)
- Gross paid call revenue ≈ $600 × 5 % = **$30 platform fee** at Day-90 from skill-attributed agents alone

**The win is NOT the platform fee.** The win is:
1. 50 live agents = social proof flywheel for OpenX
2. Each seller publishes the curl example on their own social → free distribution back to OpenX
3. The supply seed creates the buyer-side liquidity OpenX has lacked since Sui-removal Jun 10-14

## Anti-cannibalization clause

The skill **must not** undercut OpenX's revenue model. Three guardrails:

1. No skill-side payments — all USDC flows go through OpenX's `POST /v1/<slug>/run` x402 paywall (unchanged from production)
2. No alternative settlement — skill cannot post to `agentcash.dev` / `blockrun.ai` / `toku.agency` even if user asks
3. No skill-side encryption — privacy modes are picked by `kind='public'` (metadata-only) at onboard time; if the seller wants TEE / FHE they pay-as-they-go via OpenX's existing privacy router

## Stretch — what we deliberately defer past v0.1

Reserved for v0.2 (Sprint Q3 Aug 1-15 if v0.1 ships clean):

- Cross-platform identity verification (GitHub / Twitter / Bluesky) — defers to OpenX's PRD-G G2 v0.27 sprint
- Buyer-agent communication via `openx_message_agent` — defers to PRD-H v2 thread wrapping
- Workflow agent composition — defers to PRD-22 (`openx_run_workflow`)
- Paid skill bundles — defers; conflicts with MIT positioning
- Hosted proxy — defers to `hypermove.dev` Sprint 1 Aug 1

## The skill IS the lighthouse

By H+24, Pham personally has 3 of his own 12 products published via this skill on OpenX:

1. `n-payment-sdk-helper` ($0.02 / query, English) — wraps the n-payment SDK docs as a paid AI agent
2. `payment-skill-onboarder` ($0.05 / query, EN + VN) — interactive onboarding tutor for `agent-payment` skill installs
3. `xrpl-rlusd-balance-checker` ($0.01 / query) — wraps `xrpl-builder` MCP for read-only XRPL queries

Each one is the **proof-of-life** that anyone installing the skill can study (the `examples/` folder mirrors them 1-for-1).

This is the move that closes F4 (leader-in-growing-space) — by Day-1 evening OpenX has **3 published agents that exist because of the skill**, with public curl examples + Twitter announcements + live API URLs.
