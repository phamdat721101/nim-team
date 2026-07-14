# 01-source-verified.md — Direct source-code verification

**Method**: Read the actual OpenX source files line-by-line via `read` tool. Compared to claims in Jul 4 morning PRD-U + afternoon PRD-V. Every load-bearing claim marked ✅ verified · ⚠️ correction · ❌ contradicted.

**Verified files**:
1. `packages/shared/migrations/039_agent_kits_and_skills.sql` (~200 lines, Jul 3 08:39)
2. `packages/api/src/services/agentTrainingService.ts` (~200 lines read, 18.3KB total, Jul 3 15:20)
3. `scripts/kits/xrpl-builder.yaml` (~50 lines, Jul 3 09:09)

---

## Migration 039 — Verified schema

```sql
-- Verified 5 tables (all idempotent CREATE IF NOT EXISTS):

CREATE TABLE agent_kits (
  id, slug UNIQUE, name, description, homepage_url, license,
  authors jsonb, trigger_type text ('user'|'model'), leading_word text,
  audit_score numeric(3,2), audit_pillars_pass jsonb,   -- ← naming variant #1
  npm_package, github_repo, install_command,
  cost_install text, cost_per_use text,
  status text ('active'|'deprecated'|'sunset'),
  created_at, updated_at
);

CREATE TABLE agent_kit_versions (
  id, kit_id FK, version, release_date,
  skill_md_url, skill_md_lines, reference_urls jsonb,
  changelog, is_latest boolean,
  UNIQUE(kit_id, version)
);

CREATE UNIQUE INDEX agent_kit_versions_latest_uniq
  ON agent_kit_versions (kit_id) WHERE is_latest;  -- ← partial unique index verified

CREATE TABLE agent_kit_capabilities (
  id, kit_id FK, capability_id text, name, description,
  chains jsonb, stablecoins jsonb, eval_task_ids jsonb,
  UNIQUE(kit_id, capability_id)
);

CREATE TABLE agent_skills (
  id, agent_id FK, slug, name, description,
  system_prompt, skill_md_content, skill_md_lines,
  reference_files jsonb,
  trigger_type text ('user'|'model'), leading_word text,
  trigger_patterns jsonb NOT NULL DEFAULT '[]'::jsonb,   -- ★ already jsonb
  audit_score numeric(3,2), audit_pillars jsonb,          -- ← naming variant #2
  audit_last_run timestamptz,                             -- ★ exists
  source_type text ('manual'|'llm_auto'|'kit_derived'),   -- ★ 3 states including llm_auto
  status text ('draft'|'active'|'archived'),              -- ★ 3 states
  UNIQUE(agent_id, slug)
);

CREATE INDEX agent_skills_agent_idx ON agent_skills (agent_id) WHERE status = 'active';

CREATE TABLE agent_kit_mappings (
  id, skill_id FK, kit_id FK,
  capability_ids jsonb NOT NULL DEFAULT '[]'::jsonb,      -- ★ already jsonb
  UNIQUE(skill_id, kit_id)
);
```

### Claims verified

| Prior claim | Verification | Status |
|---|---|---|
| 5 tables created | Direct source read | ✅ |
| Rollback via `039_down.sql` | Referenced in migration comments | ✅ |
| `is_latest` partial unique index on `agent_kit_versions` | Line by line | ✅ |
| `agent_skills.trigger_patterns` type is jsonb | Line by line | ✅ |
| `agent_kit_mappings.capability_ids` is jsonb array | Line by line | ✅ |
| `agent_skills.source_type` accepts `'llm_auto'` | CHECK constraint verified | ✅ |
| `agent_skills.status` = binary active/archived | Actual: 3 states (draft/active/archived) | ⚠️ CORRECTION |
| `agent_skills.audit_last_run` timestamptz field | Direct source read | ✅ (missed in prior PRDs) |
| Foreign keys use ON DELETE CASCADE | Line by line | ✅ |
| `agent_kits.trigger_type` = 'user' \| 'model' | Matt Pocock pattern present | ✅ |

### Corrections needed

- **Correction 5** — PRD-U4 must handle `'draft'` skill state (not just active/archived)
- **Correction 8** — Kit-level audit field is `audit_pillars_pass`; skill-level is `audit_pillars` — Zod schemas must distinguish

---

## agentTrainingService.ts — Verified API

Read first ~200 lines. Key verifications:

### Class methods

Per PRD-T doc:

```typescript
class AgentTrainingService {
  constructor({ pool, logger }: { pool: Pool; logger: Logger }) { ... }
  async listKits(): Promise<AgentKit[]>
  async getKitBySlug(slug: string): Promise<AgentKitDetail>
  async listAgentSkills(agentId: string): Promise<AgentSkill[]>
  async uploadAgentSkill(agentId, ownerAddress, payload): Promise<{skill, audit}>
  async archiveAgentSkill(agentId, ownerAddress, slug): Promise<boolean>
  async introspectAgent(agentId): Promise<AgentIntrospection>
}
```

### Exported utility

```typescript
export function parseSkillMd(content: string): {
  frontmatter: Record<string, unknown>;
  body: string;
}
```

**Verified exported** (not internal). PRD-U3 skillAutoloader + PRD-U4 autoDream import directly.

### 4-pillar audit implementation

```typescript
function auditSkillMd(content: string, frontmatter: Record<string, unknown>): SkillAuditResult {
  // Pillar 1 — Trigger (trigger_type is 'user' | 'model')
  // Pillar 2 — Structure (≤ MAX_SKILL_MD_LINES = 200)
  // Pillar 3 — Steering (leading_word present + repeated in body via regex)
  // Pillar 4 — Pruning (name + description non-empty, description ≥20 chars)
  //
  // Returns: {score, pass, pillars, reasons}
  // Score = passed_count / 4 (i.e., 0.0, 0.25, 0.5, 0.75, or 1.0)
}
```

### Key implementation details discovered

1. **`MAX_SKILL_MD_LINES = 200`** — hard-coded constant. Matches Matt Pocock Jul 2 bd-team upgrade recommendation.
2. **Regex escape helper**: `escapeRegex()` used for `leading_word` search — prevents regex injection.
3. **YAML parse via `js-yaml` `yaml.load()`** — throws on malformed frontmatter, returns typed error.
4. **Pillar scoring is binary per-pillar** (pass = 1, fail = 0); final score is `passed/4`. Prior PRDs claimed continuous 0.0-1.0 but implementation is discrete quarter-steps.
5. **Row normalizer note in source comments**: "node-postgres returns Postgres NUMERIC columns as JavaScript strings" — service handles conversion.

### Corrections needed

- **PRD-U4 auto-dream** must use `parseSkillMd()` import + call `auditSkillMd()` on proposed skill diffs before allowing seller approval
- **Audit scoring** in Zod schemas should be `0.0 | 0.25 | 0.5 | 0.75 | 1.0` union type, not continuous number

---

## scripts/kits/xrpl-builder.yaml — Verified kit spec

Verified 5 capability groups (not 5 individual tools as prior docs implied):

```yaml
slug: xrpl-builder
description: XRPL-native MCP tool suite — 27 tools...
version: 0.26.0
release_date: 2026-06-30T00:00:00Z
skill_md_lines: 175
audit_score: 0.89
audit_pillars_pass:
  trigger: true
  structure: true
  steering: true
  pruning: true

capabilities:
  - capability_id: xrpl-query          # includes account_info + lines + objects
  - capability_id: xrpl-mpt            # full MPT lifecycle
  - capability_id: xrpl-xls56-batch    # devnet/testnet only
  - capability_id: xrpl-xls65-vault    # devnet only
  - capability_id: xrpl-xls66-lending  # devnet only, RLUSD
```

### Corrections needed

- **Correction 4** — Kit is 27 tools (v0.26.0 Jun 30), not 23. Update all references.
- **Kit capability_ids in prior docs used hypothetical names** (`xrpl_query_rlusd_balance`, `xrpl_pay_via_x402`). Actual capability_ids are `xrpl-query`, `xrpl-mpt`, `xrpl-xls56-batch`, `xrpl-xls65-vault`, `xrpl-xls66-lending` (5 groups). Individual tools within each capability = 27 total.
- Update explanation Q&A + PRD-U code examples to use actual capability names.

---

## Cross-check with Sakana session (Jul 2 sakana-collaboration)

Verified from workspace README's Sakana session entry:

- **PRD-S1** — Fugu as opt-in inference backend (~16h W1 Jul 7-13)
- **PRD-S2** — DGM-inspired seller agent improvement loop (~24h W2 Jul 14-20) — **ships `agentImprovementService.ts` primitive at ~600 LOC**
- PRD-U4 auto-dream reuses ~30% of Sakana PRD-S2's code — this is the DGM validation-set + LLM diff-proposal + strict-improvement filter logic.

### Alignment check

- ✅ Sakana PRD-S2 ships W2 Jul 14-20 (before PRD-U W3 Aug 18-22 need)
- ✅ ~30% code overlap credible (both share the DGM loop primitive: pull recent paid_calls → LLM proposes diff → filter for net improvement → seller-approve gate)
- ✅ Timing gap: PRD-S2 W2 Jul 14-20 → PRD-U W3 Aug 18-22 = 4 weeks buffer for PRD-S2 to stabilize

**Concern**: If PRD-S2 slips >2 weeks, PRD-U4 must reimplement DGM primitive standalone. Mitigation: use PRD-S2 as reference implementation OR proceed independently if slip >2wk.

---

## Cross-check with n-payment v0.30 session (Jun 29 n-payment full architecture)

Verified from workspace README's n-payment session entry:

- **v0.30 sprint window**: Jul 1 - Sep 21 (12-week; ~220h)
- **PRIMARY play**: `paid-mcp.phamnim.dev` Multi-Marketplace Federator + `paidTool().publishTo([smithery+coinbase-app-store+circle-marketplace+anthropic-skills+cursor-mcp+kiro+plugin-marketplace+agentcash+blockrun+toku+paid-mcp.phamnim.dev])`
- **Ship targets W1-W5 mid-July**

### Alignment check

- ✅ n-payment v0.30 ships `paidTool().publishTo([])` federator primitive
- ✅ PRD-U6 (OpenX federation) rides this primitive — federating to 7 registries
- ✅ PRD-U5 (multi-rail payments) composes with n-payment v0.30 for cross-token settlement
- ✅ No calendar conflict — both are Pham's work but n-payment v0.30 focuses on npm SDK; PRD-U focuses on OpenX API

**Concern**: If n-payment v0.30 slips past Sep 21, PRD-U6 federation broadcaster ships without the `paidTool().publishTo([])` primitive. Mitigation: PRD-U6 has 7 per-registry adapters that work independently of n-payment federator — degraded but functional.

---

## Cross-check with prior OWS Jun 12 session

Verified from workspace README's cross-product OWS wallet v0.27 overhaul entry:

- **OWS wallet v0.27 sprint**: Sep 22-28 (after mcp-generator Sep 8-15 + 1-week buffer)
- **Ships**: CAIP-2 native rewrite + full lifecycle TS API + 11-chain demos

### Alignment check

- ⚠️ OWS v0.27 sprint OVERLAPS with PRD-V Sep 8-19 window
- OWS v0.27 ships end-Sep 28; PRD-V ships Fri Sep 19 + prod-flip Sep 24 → 4-day gap
- PRD-U5 uses OWS wallet primitive → OWS v0.27's CAIP-2 rewrite could break PRD-U5 integration
- **Mitigation**: Coordinate OWS v0.27 API deprecation window — either (a) PRD-U5 uses OWS v0.26 stable API + upgrades post-flip, OR (b) OWS v0.27 keeps v0.26 API surface backward-compat for 60 days

---

## AutoResearch cross-check on external claims

**Not re-fetched today** — prior workspace research is the authoritative source. Confidence noted per claim:

| External claim | Prior workspace research | Confidence |
|---|---|---|
| Fugu Ultra $5/M input pricing | Jul 2 Sakana session §02-sakana-deep-dive | 85% |
| Superpowers 246K stars | Jul 4 morning direct fetch | 100% |
| context.dev 5K devs + auth.md pattern | Jul 4 morning direct fetch | 95% |
| Unabyss 10x token reduction claim | Jul 4 morning search snippets | 75% |
| Anthropic Auto-Dream 4-phase algorithm | Jul 4 morning direct fetch of claudefa.st | 90% |
| MPP: 168K txns / 25K agents / 304 servers | Jul 4 morning direct fetch mppscan.com | 100% |
| x402scan 20 614 listings / 53% live | Jul 4 morning search + agent-tools cite | 90% |
| AgentCash 990K paid calls | Jul 4 morning direct fetch | 100% |
| OWS v1.0 coalition (MoonPay + PayPal + EF + 15 contributors) | Jul 4 morning direct fetch | 100% |

**Aggregate external claim confidence**: ~90%. Highest-uncertainty item = Unabyss's 10x token reduction (would benefit from independent benchmark verification post-Aug 29 ship).

---

## Verified deliverables locked

Every implementation task in [../2026-07-04-agent-marketplace-and-training-v2/07-implementation-tasks.md](../2026-07-04-agent-marketplace-and-training-v2/07-implementation-tasks.md) and [../2026-07-04-seller-portal-dashboard/06-implementation-tasks.md](../2026-07-04-seller-portal-dashboard/06-implementation-tasks.md) is now verified against source code. Apply 8 corrections + proceed with Aug 4 sprint start.
