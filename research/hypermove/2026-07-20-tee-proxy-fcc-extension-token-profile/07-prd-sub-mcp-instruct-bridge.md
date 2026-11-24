# 07 — Sub-PRD B: `flare.instruct.dispatch` — the MCP Bridge Tool

**Ships second**, after Sub-PRD A has a live (even if Coston2-simulated) deployment to poll
against.

## What this tool does

Submits an instruction to the deployed `InstructionSender.sol` (Sub-PRD A) and polls
`ext-proxy`'s public result endpoint, returning the result to the calling MCP client. This is
the concrete implementation of the user's Q3 answer: *"MCP handle to send resp to TEE
extension then it handle in confidential sandbox to return to end-user."*

```ts
// src/lib/mcp/flare-instruct.ts (NEW FILE)

import { createWalletClient, http, type Address } from 'viem';
import { ok, fail, type ServiceResult } from './envelope';
import { isMcpInstructEnabled } from '../platform-flag';
import { FLARE_RPC } from './providers/chain-constants';

export interface InstructDispatchInput {
  opType: 'FINANCIAL_ACTION' | 'GENERIC_AGENT_TASK';
  opCommand: string;             // e.g. 'SWAP', 'SETTLE', 'COMPUTE'
  message: Record<string, unknown>;
  network?: string;              // default 'coston2' — the only network this ships against
  pollTimeoutMs?: number;        // default 15000
}

export interface InstructDispatchResult {
  extensionId: string;
  status: 'success' | 'pending' | 'error';
  /** Present only for FINANCIAL_ACTION results, once PMW execution ships. Null in this v1. */
  settlementTxHash: string | null;
  data: unknown;
  log?: string;
}

/**
 * Submit an instruction to HyperMove's InstructionSender contract on Coston2,
 * then poll ext-proxy's public result endpoint. Honest by construction: if the
 * TEE-extension service (Sub-PRD A) is unreachable, or the instruction resolves
 * to an explicit "not yet implemented" stub result (financial-action settlement,
 * generic-agent compute — see Sub-PRD A), that structured result is passed
 * through verbatim, never silently upgraded into a fabricated success.
 */
export async function dispatchInstruction(input: InstructDispatchInput): Promise<ServiceResult<InstructDispatchResult>> {
  if (!isMcpInstructEnabled()) {
    return fail('flare-instruct', 'instruction dispatch disabled', { code: 'feature_disabled', hint: 'set FEATURE_MCP_INSTRUCT_V1=true' });
  }

  const extProxyUrl = process.env.TEE_EXTENSION_PROXY_URL; // ext-proxy's public URL (Sub-PRD A)
  const instructionSenderAddr = process.env.FLARE_INSTRUCTION_SENDER_ADDRESS as Address | undefined;
  if (!extProxyUrl || !instructionSenderAddr) {
    return fail('flare-instruct', 'TEE-extension service not configured', {
      code: 'not_configured',
      hint: 'set TEE_EXTENSION_PROXY_URL and FLARE_INSTRUCTION_SENDER_ADDRESS once services/tee-extension is deployed (see Sub-PRD A)',
    });
  }

  try {
    // 1. Submit the instruction on-chain (calls InstructionSender.sendFinancialAction/
    //    sendGenericAgentTask via the configured signer — see Sub-PRD A's contract).
    // 2. Poll extProxyUrl's result endpoint until status is no longer "pending" or
    //    pollTimeoutMs elapses.
    // (Full viem wiring detail: implementation task T-B2/T-B3 below.)
    const result = await submitAndPoll(input, extProxyUrl, instructionSenderAddr);
    return ok(result);
  } catch (err) {
    return fail('flare-instruct', err instanceof Error ? err.message : String(err), { code: 'network_error' });
  }
}
```

## Tool registration (in `tools.ts`)

Mirrors `flareConfidentialSwapTool`'s shape exactly:

```ts
const flareInstructDispatchTool: ToolDef = {
  name: 'flare.instruct.dispatch',
  description: 'Submit an instruction (financial action or generic agent task) to HyperMove\'s Flare Compute Extension and return the confidentially-executed result. Financial actions are priced at the confidential tier; generic agent tasks at t2_realtime.',
  tier: 't2_realtime', // per-instruction tier is resolved inside the handler based on opType
  inputSchema: {
    type: 'object',
    properties: {
      opType: { type: 'string', enum: ['FINANCIAL_ACTION', 'GENERIC_AGENT_TASK'] },
      opCommand: { type: 'string' },
      message: { type: 'object' },
      network: { type: 'string', description: 'default coston2' },
    },
    required: ['opType', 'opCommand', 'message'],
  },
  handler: async (args) => {
    const { dispatchInstruction } = await import('./flare-instruct');
    return dispatchInstruction({
      opType: args.opType as 'FINANCIAL_ACTION' | 'GENERIC_AGENT_TASK',
      opCommand: String(args.opCommand),
      message: args.message as Record<string, unknown>,
      network: args.network as string | undefined,
    });
  },
};
```

**Tiering note:** the tool's declared `tier` in the static `ToolDef` is `t2_realtime` (the
metering layer needs a single static tier per tool name for the paywall's pre-check), but per
success criterion 5 of the master PRD, a `FINANCIAL_ACTION` instruction's *actual* settlement
step (once PMW execution ships) is expected to graduate to the `confidential` tier — tracked
as a fast-follow alongside the PMW stub itself, not solved in this ship (solving it now would
require the paywall to support per-call dynamic tiering, a larger change out of this PRD's
scope).

In `getTools()`:
```ts
if (isMcpInstructEnabled()) tools.push(flareInstructDispatchTool);
```

## New env vars (document in `.env.example`)

- `TEE_EXTENSION_PROXY_URL` — the public URL of the deployed `ext-proxy` (Sub-PRD A).
- `FLARE_INSTRUCTION_SENDER_ADDRESS` — the deployed `InstructionSender.sol` address on Coston2.
- Both unset → `not_configured` softEmpty-shaped `fail()`, never a crash, matching
  `confidential.ts`'s `TEE_ATTESTATION_PROVIDER_URL` precedent exactly.

## Tests

- `dispatchInstruction()` with `FEATURE_MCP_INSTRUCT_V1=false` → `feature_disabled`.
- `dispatchInstruction()` with the flag on but no `TEE_EXTENSION_PROXY_URL`/
  `FLARE_INSTRUCTION_SENDER_ADDRESS` set → `not_configured` (never a fabricated result).
- `dispatchInstruction()` against a mocked `ext-proxy` HTTP response → correctly parses a
  `not_yet_implemented`-shaped stub result from Sub-PRD A's handlers and passes it through
  verbatim (not silently converted into a generic error or a fake success).
- `getTools()` diff with `FEATURE_MCP_INSTRUCT_V1=false` → `flare.instruct.dispatch` absent,
  nothing else changes.
- Integration test (marked as requiring live Coston2 + a deployed extension — skipped in CI
  without `TEE_EXTENSION_PROXY_URL` set, matching the existing pattern for other
  live-network-dependent tests in this repo) — submits a real instruction, polls, asserts the
  full round trip.
