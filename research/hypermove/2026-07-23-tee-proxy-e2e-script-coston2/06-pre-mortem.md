# 06 — Pre-Mortem: Tigers, Paper Tigers, Elephants

## Tigers (real risks, need mitigation)

**T1 — unchanged from the prior package.** `ext-proxy` cannot start against Coston2 without
Flare indexer-DB credentials. This package's Segment A explicitly stops here rather than
guessing around it. Mitigation: none available from this side except naming it clearly —
whoever executes contacts Flare support/`@FlareDevs` before expecting Segment A to go further.

**T2 — unchanged from the prior package.** PMW's third-party invocation interface remains
unpublished. This package's Segment C is a decoupled alternative for demonstrating *a* real
settlement, not a resolution of T2 — the eventual PMW-backed settlement is still a distinct,
tracked fast-follow.

**T3 (new) — the user-supplied Coston2 private key is compromised by exposure.** It was pasted
directly into chat during requirements gathering. The user was advised to rotate it and
separately explicitly chose to use it as-is, accepting the risk. Mitigation in this package:
the value never appears in any file, script, or doc produced here — every reference is an env
var name. Residual risk (using a known-exposed key on a live, even testnet, deployment) is the
user's accepted call, not something this package can mitigate further; noted explicitly so
it isn't silently forgotten by the time execution happens.

**T4 (new) — Segment C moves real (test) funds; a bug here is not "just infra."** Unlike
Segments A/B, which produce read-only-adjacent state (deployments, registrations, polled
results), Segment C actually spends RLUSD. A decode bug that misreads `amount` could send the
wrong quantity. Mitigation: `harness.guard`'s hard cap (Task 5, T5-4) and `maxHeals:0` (never
retry a payment blindly) are the two concrete guardrails; the unit test on the decode step
(T5-6) specifically targets this failure mode before any real network call happens.

**T5 (new, smaller) — `ngrok`'s free-tier URL changes on every restart.** If Segment B's
process restarts mid-run (e.g. a Docker health-check flake triggers a restart), the previously
recorded tunnel URL in the report would be stale. Mitigation: the report should capture the
tunnel URL at the point it's actually used for polling (T4-4), not at spawn time, so a restart
mid-run surfaces as a poll failure (a legitimate `status:'error'`) rather than a silently wrong
URL.

## Paper Tigers (concerns that sound serious but aren't, on inspection)

**PT1 — "Using the Go scaffold instead of the TS `hypermove-fce-extension` means this doesn't
prove the real HyperMove-MCP-calling path."** Not fully true, and not the point of this
package: the user explicitly chose the Go scaffold specifically to exercise on-chain
registration, which the TS rewrite doesn't cover at all. `GENERIC_AGENT_TASK`'s real
MCP-calling path (via `hypermove-fce-extension`) is validated separately in that project's own
test suite, cited in `01-source-code-context.md`. This package's job is registration + loop
proof + settlement, not re-proving what the TS extension already proved for itself.

**PT2 — "A script-held XRPL signing key means this whole exercise isn't really about
confidential compute."** Partially true, and explicitly not glossed over — see
`03-architecture-and-design.md`'s "Why Segment C lives in the orchestrator, not in
`extension.go`" section. The confidential-compute claim in this package rests entirely on
Segments A and B (real registration, real routing through a — simulated — TEE machine).
Segment C is explicitly labeled a non-TEE-backed settlement path, standing in for where PMW
will eventually sit. The report format enforces this distinction (`status:'real'` never
implies TEE-signed).

**PT3 — "Local Docker Compose simulation isn't a real proof of anything."** Same answer the
prior package gave for `SIMULATED_TEE=true`: Flare's own documented dev path for building and
testing an extension uses exactly this mode, before real Confidential VM hardware is involved.
The interface being exercised (`InstructionSender` → `ext-proxy` → `extension-tee` → result) is
the same interface a real hardware-backed TEE machine would satisfy once registered — this
package doesn't invent a fake interface, it exercises the real one in the one mode available
without T1's credentials.

## Elephants (unspoken assumptions worth naming out loud)

**E1 — this package assumes the local devnet's `chainId=31337` deployment and the Coston2
deployment can use the same Solidity bytecode/ABI without divergence.** True as long as
`InstructionSender.sol` itself isn't modified between the two deploys within one script run
(which it isn't, per this package's explicit non-goals) — but worth stating: if a future
change touches the contract, Segments A and B must be redeployed together, not independently,
or their `EXTENSION_ID`s will disagree in ways the report should surface as an inconsistency,
not silently ignore.

**E2 — this package assumes "the user accepted the exposure risk on the Coston2 key" extends
only to that specific key, for this specific testnet use, and not as a general precedent for
future credential handling in this project.** Stated explicitly so a future session doesn't
read this package's existence as license to relax the "never paste secrets in chat" discipline
generally — it does not.

**E3 — this package assumes a single execution session can complete all of Tasks 2-6
sequentially without the Coston2 or XRPL testnet faucets rate-limiting the run.** Both n-payment's
own error table (`INSUFFICIENT_FUNDS`, faucet hints) and Coston2's public faucet are subject to
rate limits outside this package's control. If execution hits a faucet rate limit, the correct
response is to surface it as a named `status:'error'` with the faucet URL in the message, not
to retry silently or fabricate a result — consistent with every other honesty rule in this
package.
