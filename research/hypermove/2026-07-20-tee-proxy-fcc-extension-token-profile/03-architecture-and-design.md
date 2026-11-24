# 03 — Architecture & Design

## System diagram

```
                         END USER / AGENT
                                │
                     (MCP tool call, existing gateway)
                                │
                                ▼
              ┌──────────────────────────────────────┐
              │   hypermove-app (Next.js, unchanged)   │
              │   gateway.ts → auth.ts → paywall.ts    │
              │   → tools.ts                            │
              │                                          │
              │   NEW: flare.instruct.dispatch (B)      │
              │   NEW: flare.token.save/profile (C)     │
              └───────────────┬──────────────────────────┘
                               │  (1) submit instruction
                               │      via InstructionSender.sol
                               ▼
              ┌──────────────────────────────────────┐
              │      Flare Coston2 testnet             │
              │      InstructionSender.sol (NEW, A)    │
              │      emits an "instruction event"      │
              └───────────────┬──────────────────────────┘
                               │  (2) relayed by Flare's own
                               │      data providers
                               ▼
   ┌───────────────────────────────────────────────────────────┐
   │            services/tee-extension/ (NEW, Go, Sub-PRD A)     │
   │            an isolated service — own deploy, own runtime   │
   │                                                              │
   │  ┌───────────────┐        ┌──────────────────────────┐    │
   │  │  ext-proxy     │──(3)──▶│  extension-tee            │    │
   │  │  = "TEE Proxy" │  POST  │  = "TEE Machine"          │    │
   │  │  watches chain,│ /action│  runs task handler:        │    │
   │  │  queues, stores│        │   - OPType FINANCIAL_ACTION │    │
   │  │  results,      │◀─(4)──│     -> stub settlementTx     │    │
   │  │  serves /info  │ result │   - OPType GENERIC_AGENT     │    │
   │  │  publicly       │        │     -> stub confidential     │    │
   │  └───────────────┘        │     compute result            │    │
   │                            └──────────────────────────┘    │
   └───────────────────────────────────────────────────────────┘
                               │  (5) MCP polls ext-proxy's
                               │      public result endpoint
                               ▼
              flare.instruct.dispatch returns result to end-user
```

## Design principles (reused, not invented)

1. **Match Flare's real terminology and real architecture exactly.** `InstructionSender.sol`,
   `ext-proxy`, `extension-tee`, `OPType`/`OPCommand` are Flare's own names from the published
   scaffold — this PRD does not rename or reinterpret them for HyperMove's convenience, so any
   future engineer can cross-reference `dev.flare.network/fcc/guides/getting-started` directly
   against this codebase with zero translation layer.
2. **Honest-stub-until-real, same discipline as `providers/flare.ts`'s `executeFccConfidential()`.**
   The TEE extension's task handlers return a structured "not yet implemented" result for both
   OPTypes' actual confidential logic — the *shape* of the interface is real and tested; the
   logic inside is explicitly deferred (per the user's own Q5 answer, "do it later").
3. **New, isolated service — zero coupling to the existing gateway's request lifecycle.**
   `services/tee-extension/` has its own `go.mod`, own Docker Compose, own deploy target. The
   only integration point with `hypermove-app` is Sub-PRD B's `flare.instruct.dispatch` tool,
   which talks to `ext-proxy`'s public HTTP API — the same kind of external-service call
   `providers/flare.ts` already makes to public Flare RPC endpoints.
4. **Both trigger paths converge on one contract.** A Flare-native event (someone else's
   contract, or a future on-chain automation, calling `InstructionSender` directly) and an
   MCP-submitted instruction (`flare.instruct.dispatch` calling the same contract on the user's
   behalf) are indistinguishable once they reach the TEE Proxy — per the user's Q1 answer
   ("both of things that can be sent by user"), the dispatch tool does not special-case its own
   submissions differently from a direct on-chain caller's.
5. **Financial-action tasks are priced at the existing `confidential` tier; generic-agent tasks
   at `t2_realtime`.** Reuses `catalog.ts`'s existing `PriceTier` union (already has
   `'confidential'` from the 2026-07-19 ship) rather than inventing a new tier — per WR-04.

## New feature flags

Following the exact `v3Flag()` cascade in `platform-flag.ts`:

```ts
/** Master flag for the Flare instruction-dispatch tool (TEE-extension bridge). Default ON. */
export function isMcpInstructEnabled(): boolean {
  return v3Flag('FEATURE_MCP_INSTRUCT_V1');
}

/** flare.token.save / flare.token.profile. Independently disable-able, own master. */
export function isMcpTokenProfileEnabled(): boolean {
  return v3Flag('FEATURE_MCP_TOKEN_PROFILE_V1');
}
```

`isMcpInstructEnabled()` is intentionally its own top-level master (not nested under
`isMcpConfidentialEnabled()`), because `flare.instruct.dispatch` also handles the
non-financial, `t2_realtime`-priced generic-agent path — nesting it under the confidential
master would make disabling confidential tooling silently disable a non-confidential tool too,
which breaks the "no sub-flag being off ever causes another sub-flag's tool to silently
misbehave" rule this codebase already documents.

## Rollback contract

- `FEATURE_MCP_INSTRUCT_V1=false` → `flare.instruct.dispatch` disappears from `getTools()`.
  Zero effect on `confidential.*` / `flare.confidential.*` tools or the existing gateway.
- `FEATURE_MCP_TOKEN_PROFILE_V1=false` → `flare.token.save`/`flare.token.profile` disappear.
  Zero effect on anything else.
- `services/tee-extension/` is a separate deployable unit — it can be undeployed/stopped
  entirely with zero code change to `hypermove-app`; `flare.instruct.dispatch` simply returns a
  network-error-shaped `fail()` result if the service is unreachable (same discipline as any
  other external-provider call in this codebase, e.g. `providers/flare.ts`'s public RPC calls).

## Why a new top-level master flag, not nested under the existing confidential cascade

The prior PRD's `isMcpConfidentialEnabled()` cascade governs `confidential.attest` and
`flare.confidential.*` — tools that gate a single call on an attestation quote. This PRD's
`flare.instruct.dispatch` is a structurally different capability (submit + poll against an
external event-driven service) that happens to *also* handle financial tasks priced at the
`confidential` tier. Coupling its master flag to the existing cascade would conflate two
independent rollout risks (attestation-provider availability vs. TEE-extension-service
availability) behind one switch — splitting them lets either be rolled back without affecting
the other, which is the same reasoning the existing codebase already applies when it keeps
`isMcpFccEnabled()` and `isMcpConfidentialXrplSettlementEnabled()` independently toggleable.
