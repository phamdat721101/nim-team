# 00 — TL;DR

## The ask, restated

Take everything the 2026-07-20 package designed and partially built — `HyperMoveInstructionSender.sol`,
the Go `ext-proxy`/`extension-tee` pair, and the `flare.instruct.dispatch` MCP tool — and run it
end-to-end as **one script**, for the first time, registering the contract on a real network
along the way. Add a real settlement leg on XRPL testnet using RLUSD, via the n-payment SDK,
so the financial-action path has a genuine on-chain result even though Flare's own PMW
(Protocol Managed Wallets) signing interface is still unpublished.

## What's real, what's blocked, what's simulated — the honest breakdown

| Segment | Network | What happens | Status |
|---|---|---|---|
| **A** | Coston2 (real testnet, chain ID 114) | Deploy `HyperMoveInstructionSender`, call `setExtensionId()`, register the extension on-chain | **REAL** — verifiable tx hashes on Coston2's explorer |
| A (cont.) | Coston2 | Start `ext-proxy` against Coston2 | **BLOCKED** — no Flare indexer-DB credentials (T1, same blocker named in the prior package). Script stops here with an explicit message, never fakes it. |
| **B** | Local Hardhat devnet (`SIMULATED_TEE=true`) | Deploy the same contract locally, register, start `ext-proxy` + `extension-tee` via Docker Compose, front with an ad-hoc `ngrok` tunnel, submit both OPTypes on-chain, poll for results | **REAL** (as real as Flare's own documented dev path gets without live Confidential VM hardware — same discipline as `docker/dstack-sim`) |
| B (cont.) | Local | `FINANCIAL_ACTION` result | **REAL, honest refusal** — `extension.go`'s existing "not yet implemented" stub, unmodified. PMW's ABI is still unpublished; nothing pretends otherwise. |
| B (cont.) | Local | `GENERIC_AGENT_TASK` result | **REAL** — real routing, real (or documented stub, depending on which extension binary the script targets) result |
| **C** | XRPL testnet (real) | Decode the exact `{action, amount, chain:"xrpl"}` message sent in Segment B; use n-payment's `xrpl_trust_line` + `xrpl_pay` to perform a real RLUSD `Payment` | **REAL** — a genuine, independently verifiable XRPL testnet transaction hash |

The headline: **Segments A, B, and C are each real** in the specific, narrow sense claimed
above. Nothing is fabricated. The one thing that does not happen in this ship is a live,
Coston2-reachable `ext-proxy` backed by real indexer-DB access — that remains a named,
human-gated blocker, exactly as the prior package described it.

## Why Segment C exists (and why it's not "cheating" around PMW)

The prior package's Sub-PRD A reserved a `settlementTxHash` field in `flare.instruct.dispatch`'s
response shape specifically so a real settlement mechanism could be added later without a
breaking change. PMW would fill that field with a TEE-held key's signature. Since PMW's
third-party interface is still not published (verified, not assumed — same finding as the
prior package), this ship fills the *same conceptual slot* — "did a real settlement happen for
this financial-action message" — using a different, already-available mechanism: the
orchestrator script itself holds an XRPL testnet wallet (via n-payment) and executes the
payment directly. This is explicitly **not** a TEE-signed settlement — the script's own
process, not a confidential machine, holds the signing key. That distinction is preserved
throughout this package's docs and the script's own output; it is never blurred into looking
like a PMW-backed result.

## What this package does NOT do (explicit non-goals)

- Does not obtain Flare indexer-DB credentials or make `ext-proxy` reachable on Coston2.
- Does not implement real PMW signing — Segment C is a decoupled, script-held-key alternative,
  clearly labeled as such, not a PMW substitute presented as equivalent.
- Does not modify `services/tee-extension/extension-examples/extension-scaffold/internal/extension/extension.go`'s
  existing honest-stub handlers.
- Does not persist, log, or write the user-supplied Coston2 deployer private key anywhere.
  The key was shared directly in chat during planning; the user was advised to rotate it and
  separately explicitly accepted the risk of using it as-is — either way, no artifact in this
  package or the resulting script may contain the value.
- Does not deploy to Songbird or Flare mainnet, or XRPL mainnet.

## Cross-reference

Full prior architecture PRD: `../2026-07-20-tee-proxy-fcc-extension-token-profile/`.
This package assumes that one as ground truth and does not re-derive the architecture.
