# 04 — Master PRD: TEE-Proxy (Flare FCC Extension) + Token Profile for HyperMove

**Status:** Ready to implement. **Master flags:** `FEATURE_MCP_INSTRUCT_V1`,
`FEATURE_MCP_TOKEN_PROFILE_V1` (both default ON per v3.0/v4.0 cascade convention).

## Problem

HyperMove's existing confidential-MCP tier (shipped 2026-07-19) can verify an attestation
quote a caller already has, gating a single tool call. It has no way to react to something
happening on Flare independently of a direct call, and no path to a real on-chain settlement
transaction. Separately, no HyperMove tool persists a structured understanding of what a
given Flare token actually is (native vs. FAsset vs. ERC-20, its addresses, its FTSO feed,
its FAsset operational parameters) — every Flare-aware tool call currently starts from zero
context about the token it's operating on.

## Goal

Stand up HyperMove's own Flare Compute Extension — a real, Coston2-testable
`InstructionSender.sol` + `ext-proxy` (TEE Proxy) + `extension-tee` (TEE Machine) triad,
deployed as an isolated Go service — and bridge it to end-users through one new MCP tool.
Ship a second, independent MCP tool that persists the Token Profile schema the user supplied,
giving any tool (this one included) a durable, structured reference for a Flare token's
identity and parameters.

## Non-goals

- Not modifying `src/lib/mcp/confidential.ts`, its flags, or its tools. This is parallel,
  additive infrastructure.
- Not implementing real PMW (Protocol Managed Wallets) signing logic — the interface for
  third-party extensions to invoke PMW is not published as of this session's research
  (`02-autoresearch-findings.md`, Finding 3). The result *shape* is real; the signing call
  inside it is an honest stub.
- Not deploying to Songbird or Flare mainnet. Coston2 testnet only, per the scaffold's own
  documented, currently-supported dev path.
- Not attempting real Confidential VM hardware. `SIMULATED_TEE=true` against live Coston2,
  exactly as the official getting-started guide specifies for this stage.
- Not inventing a new price tier. Reuses the existing `'confidential'` `PriceTier` for
  financial-action dispatch and `'t2_realtime'` for generic-agent dispatch.

## Scope — three sub-PRDs

1. **[Sub-PRD A](./06-prd-sub-tee-extension-service.md)** — `services/tee-extension/`: the Go
   TEE-extension triad itself (contract + ext-proxy + extension-tee).
2. **[Sub-PRD B](./07-prd-sub-mcp-instruct-bridge.md)** — `flare.instruct.dispatch`: the MCP
   bridge tool.
3. **[Sub-PRD C](./08-prd-sub-token-profile.md)** — `flare.token.save` /
   `flare.token.profile`: the Token Profile tool.

**Ship order: A → B → C.** Rationale: B cannot be meaningfully tested without A deployed
(even in Coston2-simulated mode) to poll against. C has zero dependency on A/B and could ship
in parallel, but is sequenced last here only because it's the smallest, lowest-risk piece —
if time runs short, A and B (the actual "TEE-proxy" ask) are the priority.

## Feature flags (new)

```ts
export function isMcpInstructEnabled(): boolean {
  return v3Flag('FEATURE_MCP_INSTRUCT_V1');
}
export function isMcpTokenProfileEnabled(): boolean {
  return v3Flag('FEATURE_MCP_TOKEN_PROFILE_V1');
}
```

## Rollback contract

- `FEATURE_MCP_INSTRUCT_V1=false` → `flare.instruct.dispatch` disappears from `getTools()`.
  Zero change elsewhere. `services/tee-extension/` can keep running or be stopped
  independently — neither state affects `hypermove-app`'s other tools.
- `FEATURE_MCP_TOKEN_PROFILE_V1=false` → the two token-profile tools disappear. Zero change
  elsewhere.
- `services/tee-extension/` is undeployable/redeployable with zero code change to
  `hypermove-app`. `flare.instruct.dispatch` fails closed (structured network-error result) if
  the service is unreachable — it never fabricates a result.

## Success criteria

1. `InstructionSender.sol` deploys to Coston2 and registers a HyperMove-owned extension ID on
   the real `TeeExtensionRegistry` (verified live in this PRD's implementation phase, per
   Sub-PRD A's task list — not merely compiling).
2. Sending a `FINANCIAL_ACTION`/`GENERIC_AGENT_TASK` instruction through the deployed
   `InstructionSender` and polling `ext-proxy`'s `/info` + result endpoint returns a structured
   response — either a real (simulated-TEE) handler result, or an honest
   `not_yet_implemented` refusal for the parts explicitly stubbed (never a crash, never a
   fabricated success).
3. `flare.instruct.dispatch` end-to-end: an MCP caller submits an instruction, the tool polls
   `ext-proxy`, and the caller receives the result — verified against the live Coston2
   deployment from criterion 1/2, not a mock.
4. Toggling `FEATURE_MCP_INSTRUCT_V1=false` and `FEATURE_MCP_TOKEN_PROFILE_V1=false`
   independently removes exactly the tools each governs from `getTools()`'s output, verified
   by a diff test, with zero other observable change.
5. `flare.token.profile` correctly populates the schema's on-chain-derivable fields (network,
   chain_id, contract_registry_address, and — for a real FAsset like FXRP — asset_manager
   address via the registry) for at least one native token (FLR), one wrapped token (WFLR),
   and one FAsset (FXRP), using real registry/contract reads where the interface is already
   verified elsewhere in this codebase (`providers/flare.ts`'s existing patterns), and an
   honest `softEmpty`/null for fields that would require a not-yet-verified read (mirroring
   `CORPUS_ONLY`'s discipline).

## Cross-references

- Flare docs fetched live 2026-07-20: `dev.flare.network/fcc/overview`,
  `dev.flare.network/fcc/guides/getting-started`, `dev.flare.network/network/governance`.
- Scaffold repos: `github.com/flare-foundation/fce-extension-scaffold`, `tee-node`, `tee-proxy`.
- Existing patterns reused: `chain-constants.ts`'s pinned-value convention,
  `withAmendmentGate()`/`withAttestationGate()`'s structured-refusal shape, `tools.ts`'s
  `ToolDef` + `getTools()` registration, `platform-flag.ts`'s `v3Flag()` cascade,
  `services/llm/server.ts`'s standalone-service precedent.
- Steering doc: `~/.kiro/steering/hypermove-mcp-xrpl.md` — this PRD's Sub-PRD B/C follow its
  "extending the gateway" checklist for new tools; Sub-PRD A is the first capability in this
  codebase that requires a new non-TypeScript service, which the steering doc does not yet
  cover — flagged as a documentation gap in `10-pre-mortem.md`.
