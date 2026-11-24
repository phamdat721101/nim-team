# FCC & Flare — detailed status

Source: `src/lib/mcp/providers/flare.ts`, `dream/extract.ts`, `flare-instruct.ts`, `confidential.ts` (read in full this session, 2026-08-11), cross-referenced against the 2026-07-19/20/23 architecture-and-E2E sessions.

## Two "confidential" paths, deliberately kept separate

The single most important architectural fact, and the codebase is explicit and disciplined
about it: **there are two genuinely different systems both called "confidential compute" in
this project**, and the code refuses to conflate them even though it would be easy to.

### 1. Real Flare Confidential Compute (FCC) on Songbird

`isFccLiveOnNetwork(network, client)` in `providers/flare.ts`:
```
if (network !== 'songbird') return false;
// queries FlareContractRegistry for a "FlareConfidentialCompute" entry
// fails closed on ANY error
```
This is Flare's actual hardware-TEE product, and per the doc comment it's checked via a
live on-chain registry lookup — **not** a static flag. As of this session's read, this will
return `false` for every network except Songbird, and even on Songbird it depends on Flare
having actually registered the contract, which per the corpus (2026-07-19 through 2026-08-10)
has not happened yet.

### 2. HyperMove's own dev-only simulated extension on Coston2

`isHyperMoveTeeExtensionLive(network)` in `providers/flare.ts`:
```
if (network !== 'coston2') return false;
// checks TEE_EXTENSION_PROXY_URL + FLARE_INSTRUCTION_SENDER_ADDRESS env vars are set
// AND does a real fetch('/health') against the proxy
```
This is checking whether **HyperMove's own** Go-based `ext-proxy`/`extension-tee` services
(deployed for real to Coston2 in the 2026-07-23 E2E session, running with
`SIMULATED_TEE=true`) are configured and reachable. The doc comment is emphatic: *"Coston2
never carries real FCC hardware; this only confirms HyperMove's own... extension is
configured and reachable. Never conflate this result with 'real Flare FCC is live.'"*

## The extraction routing that uses this

`dream/extract.ts`'s `extractOneClusterConfidential()` picks which check to run based on
`DREAM_CONFIDENTIAL_NETWORK` (default `coston2`):

```
livenessMethod = network === 'coston2' ? 'hypermoveTeeExtensionStatus' : 'flareConfidentialStatus'
```

If the liveness check fails, it returns immediately with `failureReason: 'fcc_not_live'` and
**zero cost recorded** — the fail-closed discipline extends all the way through. If liveness
passes, it dispatches a `GENERIC_AGENT_TASK` instruction through `flare-instruct.ts`'s
`dispatchInstruction()` — the same mechanism `flare.instruct.dispatch` uses for any
instruction.

## Why the real-output path is provably unreachable today

Even when the dispatch itself succeeds (liveness passes, no network error), the code checks
for **both** `attestationQuote` and `insights` in the response `data` payload. The doc comment
states directly: *"the documented current reality: `processGenericAgentTask`'s honest refusal
stub never populates these fields... every real call today lands in one of the four
non-genuine branches below."* This is confirmed by the 2026-07-23 session's own findings about
the `tee-extension` service's design (an intentional "honest-stub boundary," not a bug).

## Task 5 — the attestation-verification code is real, tested, and unreachable

If a genuine dispatch *did* someday return an `attestationQuote`, `verifyAttestation()` (in
`confidential.ts`) would be called on it via a real Phala Cloud API call, and would fail
closed on any ambiguity. The source comment states this is covered by a dedicated test suite
using a *mocked* "FCC now live + extension returns real data" scenario — meaning the code path
is **proven correct in isolation, not merely aspirational**, even though it has never run for
real. This is a genuinely good engineering pattern: writing and testing the forward-looking
contract now, so zero code changes are needed on the day Flare's real implementation ships.

## Protocol Managed Wallets (PMW) — the remaining structural gap

Per the corpus (2026-07-19, 2026-07-20, re-confirmed 2026-07-23): Flare's real architecture
for financial-action instructions (as opposed to `GENERIC_AGENT_TASK`) routes through
Protocol Managed Wallets — Flare's TEE-held-key multisig signer, intended to be the actual
mechanism by which a third-party extension gets an XRPL/BTC transaction *signed inside the
TEE* rather than by a script-held key. **PMW's third-party invocation interface has not been
published**, as of every session in this corpus through 2026-08-10, and this session found no
new evidence either way (no PMW-related code exists in `hypermove-app`'s `src/lib/mcp/` — it
would live in the separate `services/tee-extension/` Go service if anywhere, which was outside
this session's read scope). This is the reason the 2026-07-23 session's real RLUSD settlement
used a script-held key instead — a deliberate, explicitly-labeled workaround, not a claim of
PMW-backed settlement.

## What "FCC & Flare integration currently works" actually means today

- **Architecture**: fully designed and documented, matching Flare's real published
  architecture (`InstructionSender.sol` → `ext-proxy` → `extension-tee` → PMW for signing).
- **Deployment**: real, live, on Coston2, running HyperMove's own extension in simulated-TEE
  mode — confirmed by a real E2E test in the 2026-07-23 session.
- **Dream Cycle integration**: fully wired, fail-closed at every stage, with cost never
  charged for a non-genuine result.
- **Actual confidential output from Flare**: zero, and provably will stay zero until (a)
  Flare deploys real FCC to Songbird (infrastructure timeline outside HyperMove's control)
  and (b) HyperMove's own `tee-extension` stops returning its honest refusal stub for
  `GENERIC_AGENT_TASK` (a decision within HyperMove's control, contingent on (a) actually
  landing).
- **Real TEE-signed financial settlement via PMW**: not possible today regardless of (a) or
  (b), because the signing interface itself isn't published.
