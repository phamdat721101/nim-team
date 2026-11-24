# 05 — Gstack Review (Garry-Tan-shaped judgment, applied to the finalized plan)

Per the project's clarified scope, this is not a fresh 6-question office-hours brainstorm
(that groundwork was already done across this session's clarifying rounds) — it's the
review/pre-mortem discipline `office-hours`/`autoplan` apply to a finished plan before it
ships: take a position, name what's real vs. assumed, force alternatives, be concrete about
files and outcomes.

## Concrete, not vague

Bad version of this PRD: "add confidential compute support for Flare." Good version, what
this actually ships: `InstructionSender.sol` (one file, ~120 lines, mirrors the Hello World
example line-for-line except OPTypes), `services/tee-extension/` (Go, two binaries, one Redis
container), `flare.instruct.dispatch` (one `ToolDef`, ~30 lines, in the exact shape of
`flareConfidentialSwapTool`), `flare-token-profile.ts` (one new file, one schema, three tools
tested against three real tokens by name — FLR, WFLR, FXRP). Every "new" line item in
`09-implementation-tasks.md` names its file and its template.

## Where the conventional wisdom would have gone wrong

The instinct on hearing "TEE-proxy" the first time was to build a generic reverse-proxy in
front of the existing Next.js MCP route — plausible-sounding, reuses more existing
infrastructure, ships faster. It would have been wrong: Flare's own FCC architecture already
has a real, named "TEE Proxy" component with a specific job (watch chain, queue, serve
results), and building a different thing under the same name would produce two incompatible
concepts sharing a label — a support and documentation nightmare the moment anyone
cross-references Flare's own docs against this codebase. Verifying the term against
`dev.flare.network` before writing a single line of the PRD is what caught this — the
"Confusion Protocol" pattern of stopping and naming ambiguity before proceeding, applied to a
term-of-art collision rather than a design ambiguity.

**Eureka, logged:** everyone's first assumption (including this agent's) is that "proxy" in
front of an MCP server means an HTTP reverse-proxy pattern. That's wrong here specifically
because Flare had already claimed the term for something more specific and more real. Worth
remembering for any future Flare-adjacent PRD: check Flare's own vocabulary before assuming a
generic industry term maps the way it usually does.

## Alternatives considered (per the mandatory-alternatives discipline)

**Approach A (chosen) — real FCC extension, Coston2, stubbed task logic.**
Effort: L. Risk: Medium (external dependency on Flare indexer-DB credentials + a public
tunnel; both are real, named blockers, not hypothetical). Reuses: Flare's own scaffold
end-to-end, `chain-constants.ts` convention, `ToolDef`/`getTools()` pattern.
Pros: matches Flare's real architecture exactly; testable against a live chain today; the
"honest stub" boundary is precise and well-justified (mirrors `executeFccConfidential()`).
Cons: requires external credentials (Flare indexer DB access) this session cannot obtain
autonomously — implementation will hit a real wall at deploy-time that only a human with
Flare support contact can clear; Go is a new language surface for this repo's CI/tooling.

**Approach B — fake the TEE-extension service inside `hypermove-app` itself (a TypeScript
module that simulates instruction-watching via `viem`'s `watchContractEvent`, no real FCC
registration).** Effort: S. Risk: Low (no new runtime, no new external credential).
Pros: ships fast, zero new language, no indexer-DB dependency.
Cons: **does not build what was asked.** It would not be a real Flare Compute Extension, would
never appear in `TeeExtensionRegistry`, and would silently diverge from Flare's own
architecture the moment anyone tried to interoperate with it. This is the "convincing demo
over honest infrastructure" tradeoff the prior PRD's pre-mortem (E1) already named and
rejected for the confidential-attestation ship — same call applies here, more so, since this
PRD's entire premise is "make it work as a service that watches real Flare events."
**Rejected** — would satisfy the letter of "ships something" while failing the actual ask.

**Approach C — build against Songbird directly instead of Coston2, on the bet the STP.13 vote
passed.** Effort: similar to A. Risk: High (Finding 5 in `02-autoresearch-findings.md`: vote
outcome not independently confirmed; Songbird is also FCC's canary/production-adjacent
network, a worse place to develop against than the dedicated Coston2 dev testnet even if the
vote passed). **Rejected** — Coston2 is explicitly the documented dev path regardless of
Songbird's status; no reason to take on unconfirmed-vote risk for zero benefit.

**Recommendation: Approach A**, because it is the only one that actually builds what Flare
calls a TEE Proxy / TEE Machine, on infrastructure guaranteed to exist and be testable today
(Coston2), with an honestly-bounded stub for the one piece (PMW signing) that genuinely cannot
be built correctly yet.

## Frames worth naming explicitly (informal 15-frame-style pass, condensed)

- **Demo-polish vs. honesty (repeat of prior ship's E1):** same call as before — ship the real,
  boring, partially-stubbed thing over a fake polished one. Consistent with this codebase's
  established values.
- **Rebalancing risk (repeat of prior ship's T3):** this is a large lift (new language, new
  external dependency) relative to HyperMove's other recent increments. Named honestly here,
  not resolved — a sprint-prioritization call for whoever schedules it, not something this PRD
  can or should argue past.
- **Scope-creep guard:** the user's Flare Token Profile schema is large (20+ fields across 6
  sections). Sub-PRD C implements the schema's *structure* faithfully but is honest that many
  FAsset-specific fields (lot size, minting cap, fees) are corpus-sourced reference data
  (mirroring `flareFassetsBridgeStatus`'s existing pattern in `providers/flare.ts`), not live
  contract reads, because the live reads for those specific fields are not yet verified in
  this codebase — flagged explicitly rather than silently upgraded to "live" without evidence.
