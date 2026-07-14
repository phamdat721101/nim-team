# 04 — Harness + registry architecture

> How HyperMove hosts skills, how an agent downloads + installs them, how the harness runtime enforces correct behavior, and how skill authors earn.

## The three layers

```
┌─────────────────────────────────────────────────────────────────────┐
│ LAYER 3 — REGISTRY + CATALOG  (/tools page + /api/skills)             │
│   • skill.md + hypermove.json manifests stored in Postgres            │
│   • browse / search / detail / install                                │
│   • .well-known/hypermove-skills.json (machine-discoverable index)    │
└─────────────────────────────────────────────────────────────────────┘
                              │  install
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ LAYER 2 — HARNESS RUNTIME  (runHarnessed(skill, input))               │
│   pipeline every skill run passes through:                            │
│   ① guard.validate(input)            ← agentjacking + Zod (shipped)   │
│   ② sentinel.checkPolicy(ctx)        ← cost cap / rate / allowlist    │
│   ③ observability.wrap(execute)      ← capture errors + trace         │
│   ④ skill.execute(input)             ← the author's logic             │
│   ⑤ outputEnforcer.verify(output)    ← NEW: lint/test/schema/math     │
│        └─ fail → feed error back → self-heal → retry (bounded)        │
│   ⑥ docExtract (if declared)         ← NEW: Upstage parse+schema+validate │
│   ⑦ settle via n-payment             ← pay author, take rake (T6)     │
└─────────────────────────────────────────────────────────────────────┘
                              │  runs on
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ LAYER 1 — SHIPPED PRIMITIVES                                          │
│   lib/observability · lib/sentinel · lib/security/guard · lib/mcp     │
│   lib/mcp/npayment-rails · /api/paid-endpoint                         │
└─────────────────────────────────────────────────────────────────────┘
```

## Layer 3 — registry + catalog (T1 + T5)

### Data model (Postgres, additive migrations)
- `skills` — id, name, version, description, author_wallet, skill_md (text), hypermove_json (jsonb), category (primitive|business), verified (bool), install_count, created_at
- `skill_installs` — skill_id, installer (agent/wallet), installed_at, config (jsonb)
- `skill_runs` — skill_id, run_id, status, error_ref (→ observability), cost, settled (bool), earned_by_author, rake

### API (`/api/skills`)
- `GET /api/skills` — list/filter (category, verified, price)
- `GET /api/skills/:name` — manifest + harness declaration + install command
- `POST /api/skills/:name/install` — records install, returns skill.md + hypermove.json + one-command
- `POST /api/skills/publish` — author uploads skill.md + hypermove.json → runs through the vetting gate (guard static scan) → `verified` badge

### Discovery
- `.well-known/hypermove-skills.json` — machine-readable index so any agent (Claude Code, Cursor, OpenCode) can discover HyperMove skills
- Adopt the **open skill.md format** (Markdown + YAML frontmatter, byte-identical) so a HyperMove skill installs into any of the 20+ agents that read skill.md — HyperMove differentiates on the *runtime*, not the format

### Install UX (three paths)
1. **One-command**: `npx hypermove add hm-ap-desk-parser` (writes skill.md to the agent's skills dir + registers the harness config)
2. **`/tools` page button**: "Add to Claude Code / Cursor / OpenCode" (copies the install command / deep-links)
3. **MCP**: skills exposed as MCP tools via the shipped `lib/mcp/catalog.ts` for MCP-native hosts

## Layer 2 — harness runtime (T2, the moat)

The single function every installed skill runs through:

```ts
// lib/harness/runtime.ts (NEW — composes shipped primitives)
export async function runHarnessed(skill: LoadedSkill, input: unknown, ctx: RunContext) {
  const h = skill.manifest.harness;

  // ① guard — agentjacking defense + input validation (SHIPPED)
  if (h.guard) guard.validate(input, skill.inputSchema, ctx);

  // ② sentinel — policy: cost cap, rate limit, tool allowlist (SHIPPED)
  if (h.policy) sentinel.checkPolicy(ctx, h.policy);   // throws on breach

  // ③ + ④ observability-wrapped execution (SHIPPED wrap)
  let output = await observability.wrap(
    () => skill.execute(input, ctx),
    { skill: skill.name, traceId: ctx.traceId }
  );

  // ⑤ output-enforcer — verify before ship; self-heal on fail (NEW T3)
  if (h.outputEnforcer) {
    output = await outputEnforcer.verifyOrHeal(output, h.outputEnforcer, {
      reExecute: (fb) => skill.execute({ ...input, _feedback: fb }, ctx),
      maxHeals: 3,
    });
  }

  // ⑥ doc-extract post-processing if declared (NEW T4)
  if (h.docExtract) output = await docExtract.run(output, h.docExtract);

  // ⑦ settle — pay author, take rake (T6, n-payment agentPayout)
  await monetize.settle(skill, ctx);

  return output;
}
```

**This is why HyperMove skills are safe where raw-registry skills are not**: the author writes only `skill.execute`; HyperMove supplies steps ①②③⑤⑥⑦. A malicious or buggy skill can't exceed its cost cap (②), can't ship unverified output (⑤), can't leak input past the guard (①), and every error is captured (③).

## Layer 2 detail — output-enforcer (T3, NEW harness primitive)

The "enforce, don't instruct" gate (WorkOS pattern + pre-commit-hook governance):

- **Verify strategies** (declared per skill): `schema` (JSON-schema/Zod), `test` (run a test suite), `lint` (static analysis), `math-check` (domain invariants — e.g. invoice line-items sum to total), `command` (arbitrary verify command like a pre-commit hook).
- **On fail** → do NOT ship. Feed the structured failure back into the agent as input (`_feedback`) and re-execute (bounded to `maxHeals`, default 3) — the recursive self-heal loop.
- **`--no-verify` cannot be bypassed** — the enforcer runs in the harness runtime, not as an optional git hook the agent can skip (directly addresses the "Claude Code ships broken code via `git commit --no-verify`" failure mode).
- **Explained-diff review mode** (optional): surface a diff + a one-question quiz to the human operator before shipping high-risk output (keeps devs active; lower-confidence feature, ships as opt-in).

## Layer 2 detail — doc-extract (T4, NEW harness primitive)

Wraps Upstage Document Parser (official MCP) + FastMCP local mode:
- **Parse**: PDF/image/Office → structured content
- **Schema**: use a provided extraction schema OR auto-generate one from the document
- **Classify**: invoice / receipt / contract
- **Validate**: math-check (invoice sums), field presence — routed through the output-enforcer (⑤)
- **Privacy mode** (`mode: local-only`): runs the FastMCP server locally so no document leaves the premises — the substrate for `hm-ap-desk-parser` and regulated verticals

## Layer — monetization (T6, the earning rail)

Every install/run settles via the shipped `lib/mcp/npayment-rails` + `/api/paid-endpoint`, consuming today's n-payment **`agentPayout()` earning-ledger** primitive:

- **Per-run / per-page / per-query** pricing declared in `hypermove.json`
- Payment settles (buyer pays) → **skill author earns** (recorded in the earning ledger) → **HyperMove takes a rake** (`rakeBps`, e.g. 250 = 2.5%)
- Skill author cashes out via the n-payment payout rail (stablecoin or MGUSD → MoneyGram)
- **Settlement-asset choice** (today's XRPL Rule #33): payments can settle in XRP/RLUSD/USDC/XLM/MGUSD

**This makes HyperMove `/tools` the first concrete revenue surface for the n-payment Agent Payout & Earning Rail** — skill authors are the "agents that earn," HyperMove is the marketplace, n-payment is the rail underneath. OpenX is payout-rail lighthouse #1; HyperMove `/tools` is #2.

## Feature-flag + rollback

`FEATURE_HYPERMOVE_TOOLS=false` master flag + 6 cascading sub-flags (`_REGISTRY`, `_HARNESS_RUNTIME`, `_OUTPUT_ENFORCER`, `_DOC_EXTRACT`, `_CATALOG_UI`, `_MONETIZATION`) → byte-identical rollback. The `/tools` route and `/api/skills/*` return 404 when the master flag is off; the harness runtime is a no-op passthrough when `_HARNESS_RUNTIME=false`.
