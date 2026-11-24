# 01 — Source Code Context (what already exists, verified by reading, not memory)

## The existing confidential-MCP tier (shipped 2026-07-19, do not modify)

Read in full this session:

- **`src/lib/mcp/confidential.ts`** — `verifyAttestation()` calls a real Phala-Cloud-shaped
  HTTP endpoint (`POST {providerUrl}/attestations/verify`, body `{hex: "0x<quote>"}`),
  wrapped in `nim-skill`'s `runHarnessed()` with a schema-enforcer strategy
  (`required: ['attested']`, `maxHeals: 0`, `mode: 'strict'`). Honest by construction: no
  provider configured → `softEmpty`, never a fabricated quote. `withAttestationGate()` mirrors
  `tools.ts`'s `withAmendmentGate()` shape (check → structured refusal, or delegate to
  `execute()`).
- **`docker/dstack-sim/docker-compose.yml`** — documents (does not automate) the manual steps
  to run Phala's `dstack-simulator` locally, since no official Docker image is published.
  Explicitly leaves `services: {}` rather than guess an image tag.
- **`src/lib/platform-flag.ts`** (lines ~156-181) — `isMcpConfidentialEnabled()`,
  `isMcpAttestationEnabled()`, `isMcpFccEnabled()`, `isMcpConfidentialXrplSettlementEnabled()`.
  All follow the `v3Flag()` cascade: master flag gates independently-disableable sub-flags,
  default ON, opt-out via `=false`.
- **`src/lib/mcp/providers/flare.ts`** — `FlareProvider` class. `FCC_METHODS` set
  (`flareConfidentialSwap`, `flareConfidentialStatus`) gated by `isFccLiveOnNetwork()`, a
  registry lookup for `"FlareConfidentialCompute"` that fails closed (any error → not live,
  Songbird-only check). `executeFccConfidential()` is an explicit, documented stub: *"Real
  FCC-backed execution path — implemented once FCC ships... guessing an ABI here would risk a
  wrong on-chain call — worse than an honest 'not yet implemented' refusal."*
- **`src/lib/mcp/tools.ts`** (lines ~519-570) — `confidentialAttestTool`,
  `flareConfidentialSwapTool`, `flareConfidentialStatusTool` as `ToolDef` objects; registered
  in `getTools()` behind `isMcpAttestationEnabled()` / `isMcpFccEnabled()`.
- **`src/lib/mcp/catalog.ts`** — `PriceTier` union already includes `'confidential'` (added by
  the 2026-07-19 ship). This PRD reuses it rather than adding a new tier (per WR-04 — check for
  an existing home before adding one).
- **`src/lib/mcp/providers/chain-constants.ts`** — the pinned-value convention this PRD's new
  FCC constants follow: every value dated, source-URL-commented, single file (drift
  mitigation). `FLARE_CONTRACT_REGISTRY`, `FLARE_CHAIN_IDS`, `FLARE_RPC`, `FTSO_FEED_IDS`,
  `deriveFeedId()`.

**None of the above is touched by this PRD.** Everything here ships additively.

## The standalone-service precedent

**`services/llm/server.ts`** — a `node:http` server, own `package.json`, deployed separately
("Deploy on Lightsail" per its header comment), imports `viem` for on-chain reads/decoding
(`decodeEventLog` is already imported there, confirming event-log handling is an established
pattern in this codebase, just not yet for Flare instruction events specifically). This is the
precedent that "a new isolated service, sibling to the Next.js app" is an accepted, already-
used shape in this repo — `services/tee-extension/` follows the same *positioning*
(independent directory, independent deploy target, independent runtime) but a different
*language* (Go, not Node), because the FCC extension stack is Go-native per Flare's own
scaffold.

## What does not exist yet (confirmed by grep, not assumed)

- No `InstructionSender.sol` anywhere in the repo.
- No `services/tee-extension/` directory.
- No `flare.instruct.*` tool in `tools.ts`.
- No `flare.token.*` / token-profile tool or file anywhere in `src/lib/mcp/`.
- `PriceTier` has no dedicated tier for a "generic agent task" price point distinct from the
  existing `confidential` tier — this PRD reuses `confidential` for financial-action dispatch
  and `t2_realtime` for generic-agent dispatch (cheaper, no on-chain settlement produced),
  matching the "more work → higher tier" logic already established by the prior PRD's Sub-PRD
  C rationale.

## Product context updated for this session (what an agent should now know about HyperMove)

HyperMove is not a single "MCP server" — it is a **layered gateway**: a Next.js app hosting
a metered, paywalled MCP surface (`gateway.ts → auth.ts → paywall.ts → tools.ts`) over ~26
tools (23+ pre-existing, +3 shipped 2026-07-19), plus **at least one standalone Node service**
(`services/llm/`) deployed separately. This PRD adds the first **non-Node standalone service**
(`services/tee-extension/`, Go) — establishing that "new service" in this codebase can mean
"new deployable unit in any language appropriate to the task," not "new Next.js API route."
Future agents extending HyperMove should check `services/*` for the right home before assuming
everything belongs inside `src/lib/mcp/`.
