# 10 — Pre-Mortem: Tigers, Paper Tigers, Elephants

## Tigers (real risks, need mitigation)

**T1 — `ext-proxy` cannot start without Flare indexer-DB credentials, which this session
cannot obtain autonomously.** T-A6 names this as a hard human-required blocker, not a code
TODO. Mitigation: none available from this side except naming it clearly and early, so
whoever picks up implementation contacts Flare support before investing time in T-A1-A5.

**T2 — PMW's third-party invocation interface is unpublished; the financial-action path's
core value (real on-chain settlement) cannot ship in this PRD.** Named honestly in Sub-PRD A's
"Explicit boundary" section. The gate + routing (real, tested against live Coston2) is the v1
deliverable; the settlement logic itself is a tracked fast-follow contingent on Flare
publishing PMW's integration docs. Mitigation: the response shape reserves a
`settlementTxHash` field now, so the fast-follow is additive (fill in a field), not a breaking
change to `flare.instruct.dispatch`'s contract.

**T3 — Go is a new language surface for this repo.** No existing CI/lint/test tooling in
`hypermove-app` covers Go. Mitigation: `services/tee-extension/` is fully self-contained
(own `go.mod`, own Docker Compose, own test scripts) — it does not need to integrate with
`pnpm test`/`tsc --noEmit`; it has its own `test.sh`. This is consistent with treating it as a
genuinely separate deployable unit, not a module of the Next.js app.

**T4 — Rebalancing risk.** Same as the prior PRD's T3: this is a large lift relative to other
recent HyperMove increments (new language, new external dependency, new deployable unit).
Named honestly, not resolved — a sprint-prioritization call for whoever schedules it.

## Paper Tigers (concerns that sound serious but aren't, on inspection)

**PT1 — "Building a TEE extension without solving PMW makes this pointless."** Not true. The
extension's job in this ship is the relay/routing/gate infrastructure — which is real,
testable today against live Coston2, and is the majority of the actual engineering work per
Flare's own architecture (the getting-started guide's entire worked example is exactly this
layer, with a trivial GREETING task standing in for real business logic). PMW is one specific
task's *content*, not the infrastructure that carries any task.

**PT2 — "SIMULATED_TEE=true means this isn't really confidential compute."** Partially true,
narrowly, and explicitly acknowledged — not glossed over. It means development/testing doesn't
require real Confidential VM hardware, exactly as Flare's own docs specify for this stage of
building an extension. It does not mean the *interface* being built is fake — the same
`InstructionSender` → `ext-proxy` → `extension-tee` contract that works in simulated mode is
the same contract a real hardware-backed TEE machine would satisfy once registered.

**PT3 — "Reusing the `confidential` PriceTier for financial-action dispatch conflates two
different features."** Reasonably grounded, not conflated: both features do genuinely-gated,
more-expensive-than-a-read work (attestation-verified swap vs. instruction-relayed financial
action) — the tier represents "this costs more to serve," not "this is the same feature."
If usage data later shows these should be priced differently, splitting the tier is a
config-only change (add a key to `TIER_PRICE_USD`), not an architecture change.

## Elephants (unspoken assumptions worth naming out loud)

**E1 — This PRD assumes "instruct event ... sent by user" via the MCP path and a genuine
on-chain event are meant to be handled identically by the TEE-extension side, with any
difference in trust/provenance handled upstream (at the `InstructionSender` call site) rather
than inside the extension itself.** The user's Q1 answer ("both ... that can be sent by
user") supports this reading, but it's worth surfacing explicitly: if a future requirement
needs the extension to treat MCP-submitted and directly-on-chain-submitted instructions
differently (e.g., different trust levels, different cosigner requirements), that's a
`cosigners`/`cosignersThreshold` parameter change at the `InstructionSender.sol` call site
(already exposed by the Flare-mandated `TeeInstructionParams` struct), not a rearchitecture.

**E2 — This PRD assumes "TEE extension" and "TEE-proxy" are, per the user's own restated
architecture, meant to be one new deployable service (the pair together), not two
independently-deployable services.** Flare's own scaffold ships them as two Docker containers
within one Compose stack, deployed together — this PRD follows that, not a split deployment.
If a future requirement needs them independently scalable (e.g., one `ext-proxy` fanning out
to many `extension-tee` replicas for throughput), that's a Docker Compose scaling change, not
a code change to either binary.

**E3 — "Financial action" and "generic agent task" are treated as the complete initial set of
OPTypes, per the user's Q2 answer ("both").** If a third task family emerges later (e.g., a
pure-data-attestation OPType distinct from either), adding it is one new OPType constant +
one new handler function in `extension.go` + one new Solidity send function — the scaffold's
own "Making It Your Own" checklist (rename placeholders, update three files, regenerate
bindings) is the exact playbook, already documented in Sub-PRD A.
