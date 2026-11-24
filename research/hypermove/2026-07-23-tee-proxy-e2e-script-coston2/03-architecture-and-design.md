# 03 — Architecture and Design

## System diagram

```mermaid
flowchart TD
    subgraph SegA["Segment A — Coston2 (real)"]
        A1[Load DEPLOYMENT_PRIVATE_KEY from env, never logged] --> A2[forge build]
        A2 --> A3[Deploy HyperMoveInstructionSender via pre-build.sh]
        A3 --> A4[setExtensionId on-chain]
        A4 --> A5[Register extension via TeeExtensionRegistry]
        A5 --> A6[STOP: blocked on T1 — ext-proxy needs Flare indexer-DB creds]
    end

    subgraph SegB["Segment B — local Hardhat devnet (real, simulated TEE)"]
        B1[start-services.sh --chain local, SIMULATED_TEE=true] --> B2[Deploy + register locally]
        B2 --> B3[Start ext-proxy + extension-tee via Docker Compose]
        B3 --> B4[ngrok http tunnel to ext-proxy]
        B4 --> B5["sendGenericAgentTask(...) on-chain"]
        B4 --> B6["sendFinancialAction(SWAP, {action,amount,chain:'xrpl'}) on-chain"]
        B5 --> B7[Poll ext-proxy for GENERIC_AGENT_TASK result]
        B6 --> B8[Poll ext-proxy for FINANCIAL_ACTION result — real honest refusal]
    end

    subgraph SegC["Segment C — XRPL testnet (real settlement)"]
        C1[Decode the exact message bytes sent in B6] --> C2[n-payment: xrpl_trust_line]
        C2 --> C3[n-payment: xrpl_pay real RLUSD Payment]
        C3 --> C4[Real, verifiable XRPL testnet tx hash]
    end

    A6 --> R[Final itemized status report]
    B7 --> R
    B8 --> C1
    C4 --> R
```

## Status-report contract

Every segment produces one or more `SegmentResult` records, aggregated into the final report.
This is the one schema the enforcer layer (see below) validates against at each step.

```ts
interface SegmentResult {
  segment: 'A' | 'B' | 'C';
  step: string;                 // e.g. "deploy", "register", "submit-financial-action"
  status: 'real' | 'simulated' | 'blocked' | 'error';
  evidence?: {
    txHash?: string;             // Coston2, local devnet, or XRPL testnet tx hash
    address?: string;            // deployed contract / extension ID
    url?: string;                // ngrok tunnel URL, explorer link
  };
  message: string;               // human-readable — always present, never empty
  blockerId?: 'T1' | 'T2';       // present only when status === 'blocked'
}
```

Rules the enforcer holds every segment to:
- `status: 'real'` MUST carry non-empty `evidence` (a tx hash or equivalent) — a "real" result
  with no evidence is treated as a schema failure, not a pass.
- `status: 'blocked'` MUST carry `blockerId` and a `message` naming the concrete unblock step
  (never a bare "failed").
- `status: 'simulated'` is reserved for Segment B's platform-level claims (e.g. "this ran
  against `SIMULATED_TEE=true`, not real Confidential VM hardware") — it must never be applied
  to Segment C, which is real money movement on a real (test)network regardless of which
  network it targets.

## Harness / enforcement design (nim-skill)

Each segment is its own `SkillDef`, run through `runHarnessed()`:

```ts
const segmentA: SkillDef<SegmentAInput, SegmentResult[]> = {
  name: 'e2e.segmentA.coston2Register',
  version: '1.0.0',
  harness: {
    enforcer: {
      strategies: [{ kind: 'schema', required: ['segment', 'step', 'status', 'message'] }],
      maxHeals: 0,       // a deploy failure must surface as error, never be healed into a fake success
      mode: 'strict',
    },
    guard: {
      // cost/rate cap on Coston2 RPC calls — defends against a retry loop spamming the chain
    },
    monitor: { trace: true },  // writes to .nim/traces.jsonl
  },
  execute: async (input, ctx) => { /* shells out to pre-build.sh, parses config/extension.env */ },
};
```

`maxHeals` is deliberately `0` for Segments A and C (a blocked/real-money result must never be
silently retried into something that looks like success) and may be `>0` for Segment B's
Docker-startup-race sub-steps only (a legitimate transient-failure case, distinct from
fabricating a result).

`harness.guard` on Segment C specifically hard-caps the RLUSD amount per run, mirroring
n-payment's own existing `RLUSD_MAX_PER_TRANSFER` convention (already documented in the
`xrpl_to_fxrp_bridge`/`xrpfi_redeem_bridge` tools) — this script does not invent a new cap
scheme, it reuses the one n-payment already ships.

## Token-saving design (nim-cache)

This is a small, mostly-imperative orchestrator, not a long multi-turn LLM conversation — the
token-saving opportunity is real but modest, and this package states that honestly rather than
oversells it. The one repeated, static payload across segments is the contract ABI /
`deployed-addresses.json` JSON, read multiple times (once per segment that needs to encode a
call). Wiring `harness.cache: { provider: 'auto', strategy: 'prefix' }` on the shared
config-loading skill lets repeated reads hit `ctx.cache` instead of re-reading from disk each
time. The measured (not estimated) savings from an actual run should be recorded in
`.nim/agent-support-log.md` per `nim-workrule`'s WR-06 — see `05-implementation-tasks.md`.

## Why Segment C lives in the orchestrator, not in `extension.go`

This is a design decision, not an implementation detail, and is worth stating explicitly:
`extension.go`'s `processFinancialAction` returning a real settlement would require it to hold
or invoke a signing key from *inside* the TEE extension process — which is exactly what PMW is
supposed to provide, and exactly what's blocked (T2). Moving the real settlement into the
orchestrator script instead means the signing key lives in the *script's* process, run by a
human operator outside any TEE guarantee. This is explicitly a weaker trust model than what
PMW would eventually provide — the script's status report must say so plainly (see the
`SegmentResult` schema's requirement that `status:'real'` never be conflated with
`status:'simulated'`, and see `00-tldr.md`'s explicit statement that Segment C is not a PMW
substitute).
