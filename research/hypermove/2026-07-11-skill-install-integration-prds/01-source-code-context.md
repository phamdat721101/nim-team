# 01 — Source-code context (what's already shipped)

Grounded in the `hypermove-app` code shipped earlier today.

## Skills are implemented + MCP-callable

New modules in `src/lib/`:

- **`harness/types.ts`** — `SkillDef`, `HarnessConfig`, `OutputEnforceConfig`.
- **`harness/output-enforcer.ts`** — `verifyOrHeal()` (strategies: `nonempty` /
  `json` / `schema` / `math:invoice-sum`) + bounded recursive self-heal.
- **`harness/runtime.ts`** — `runHarnessed()` (composes shipped `wrapMcpTool`
  observability + `defaultSentinel` policy + output-enforcer) and
  `defineSkillTool()` → turns a `SkillDef` into a gateway `ToolDef`.
- **`skills/catalog.ts`** — the **12 skills** (6 harness-primitive + 6
  business-model).
- **`skills/index.ts`** — `getSkillTools()` + `skills.list` + `skills.install`.

Wiring:

- `platform-flag.ts` → `isMcpSkillsEnabled()` (`FEATURE_HYPERMOVE_TOOLS`,
  opt-out/default-on when the gateway is on).
- `mcp/tools.ts` → `getTools()` pushes `...getSkillTools()` behind the flag.

Because `getTools()` feeds both `listTools()` (tools/list) and `server.ts`
(iterates `getTools()` → `server.tool(...)` on the real Streamable-HTTP MCP
transport), and `gateway.callTool` dispatches by `getTool(name)` lookup with tier
metering, **every skill is already discoverable + callable over MCP**.

Typecheck: `tsc --noEmit` exit 0.

## The gap this session closes

`skills.install(name)` today returns:

```jsonc
{
  "ok": true,
  "install": "npx hypermove add hm-ap-desk-parser",   // ← CLI does NOT exist yet
  "tool": "skill.hm-ap-desk-parser",
  "skill.md": "---\nname: hm-ap-desk-parser\n...",     // synthesized SKILL.md ✅
  "hypermove.json": { "harness": {...}, "tier": "t2_realtime", ... },  // ✅
  "addTo": ["claude-code", "cursor", "opencode"]        // ← names only, no how
}
```

So the primitives exist (`skill.md` + `hypermove.json` are synthesized), but:

1. **No copy-paste install prompt** — the `addTo` array names hosts but gives an
   agent nothing to *execute*. The user's explicit ask ("allow agent to copy
   prompt to install") is unmet.
2. **The `install` string points at a phantom CLI** (`npx hypermove add`) that has
   never been published.
3. **No public fetch target** — the `skill.md` is only reachable *through* the MCP
   tool, so a copy-paste prompt cannot say "GET this URL"; it must first walk the
   agent through connecting MCP. (Fine as a fallback, but a raw HTTP endpoint makes
   the prompt shorter + host-agnostic.)
4. **No `/tools` install UX** — the page (per the 2026-07-11 morning PRD) is still
   a spec; there is no "Copy install prompt" button or one-click deep-link.

## Assets we already have (so this is compose, not build)

- Synthesized `SKILL.md` (open format, YAML frontmatter — installs into any of the
  20+ hosts that read the Anthropic Agent Skills convention).
- Synthesized `hypermove.json` (harness declaration).
- Live remote MCP endpoint (`/api/mcp`, Streamable HTTP) — the runtime target of
  any MCP add-server / deep-link / connector install.
- Tier metering + observability + sentinel already wrap every `skill.*` call.

The install layer is **string generation + one public route + a page button** —
not new infrastructure.
