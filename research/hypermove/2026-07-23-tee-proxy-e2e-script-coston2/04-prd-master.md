# 04 — Master PRD

## Problem

HyperMove has built every individual piece of a Flare Confidential Compute (FCC) pipeline —
`HyperMoveInstructionSender.sol`, a Go `ext-proxy`/`extension-tee` pair, and the MCP bridge
tool (`flare.instruct.dispatch`) — but has never run them together, and has never registered
the contract on a live network. Two real, human-gated blockers (T1: Flare indexer-DB
credentials; T2: PMW's unpublished settlement ABI) mean the full pipeline cannot be 100% real
against a live network today. Without a single runnable proof, the next decision about whether
to invest further in FCC has no concrete evidence to stand on — only individually-tested
pieces and design documents.

## Objective

Produce one script that:
1. Performs a real Coston2 contract deploy + on-chain extension registration (first time this
   has happened for HyperMove).
2. Proves the full contract → `ext-proxy` → `extension-tee` → result → MCP loop actually works,
   using the scaffold's documented local-simulation path (since a live `ext-proxy` can't start
   without T1's credentials).
3. Performs a real RLUSD settlement on XRPL testnet, driven by the same message sent on-chain
   in step 2 — a genuine settlement result that doesn't wait on T2.
4. Reports an honest, itemized status for every step — real, blocked, or simulated — never
   fabricating a result Flare's architecture can't yet deliver.

## In scope

- `services/tee-extension/scripts/e2e-coston2-flare-xrpl.ts` — the orchestrator.
- Coston2 deploy + registration (Segment A), stopping explicitly at the T1 blocker.
- Local Hardhat devnet full-loop proof (Segment B), including an ad-hoc `ngrok` tunnel.
- Real XRPL testnet RLUSD settlement via n-payment (Segment C), decoding the on-chain message.
- `nim-skill` harness wiring (`runHarnessed`, enforcer, guard, monitor) per segment.
- `nim-workrule` WR-01..WR-06 self-check at the end of execution.
- This PRD package.

## Explicitly out of scope

- Obtaining Flare indexer-DB credentials or making `ext-proxy` reachable on Coston2.
- Implementing real PMW signing.
- Any modification to `extension.go`'s existing honest-stub handlers.
- Any modification to `flare-instruct.ts` (referenced for its encoding convention, not changed
  or imported cross-runtime).
- XRPL mainnet, Flare mainnet, or Songbird.
- Persisting the user-supplied Coston2 deployer key anywhere on disk or in logs.

## Success criteria

1. Running the script against a real, funded Coston2 deployer key produces a real, verifiable
   `HyperMoveInstructionSender` deployment + registration transaction on Coston2 — checkable
   independently via Coston2's block explorer.
2. The script's Segment A output explicitly names the T1 blocker and stops there — it never
   attempts to fake an `ext-proxy` connection against Coston2.
3. Running Segment B produces a real local Docker Compose stack whose `ext-proxy` `/info`
   endpoint reflects the freshly deployed local extension, reachable via the `ngrok` tunnel URL
   the script printed.
4. Both `sendGenericAgentTask` and `sendFinancialAction` instructions submitted in Segment B
   resolve to a terminal, polled result — `FINANCIAL_ACTION`'s result is `extension.go`'s real,
   unmodified refusal text (verbatim, not paraphrased).
5. Segment C produces a real, independently verifiable XRPL testnet transaction hash for an
   RLUSD payment, and the amount/destination used are traceable back to the exact message
   bytes submitted on-chain in Segment B (not independently invented).
6. The final report is a single, itemized, machine-parseable (JSON) and human-readable
   artifact — no step's status is ambiguous between real/simulated/blocked.
7. `nim-skill workrule check`'s six questions are answered against the actual execution, and
   `.nim/agent-support-log.md` has a new entry with a measured (not estimated) `nim-cache`
   savings figure, if cache was exercised.
8. No file, log, or artifact produced by this work contains the user-supplied private key
   value.

## Dependencies / prerequisites for execution

- A funded Coston2 deployer key, supplied by the user directly to the execution session via a
  local `.env.coston2` file (not pasted in chat).
- Docker Desktop, Go 1.25.1+, Foundry (`forge`/`cast`), `jq` — per the scaffold's own
  documented prerequisites.
- `ngrok` installed and authenticated.
- An XRPL testnet wallet (or n-payment's ability to generate one via the SDK's documented
  flow) with enough XRP to cover the RLUSD trustline reserve (~12 XRP, per the
  `xrpl-rlusd-merchant` skill).
- `n-payment` added as a dependency wherever the orchestrator script lives.
