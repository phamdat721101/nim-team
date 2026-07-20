# 10 — Pre-Mortem: Tigers, Paper Tigers, Elephants

## Tigers (real risks, need mitigation)

**T1 — Flare's FCC governance vote fails, or Songbird deployment slips past Q3 2026.**
Sub-PRD B's tools stay honestly `softEmpty` forever in that scenario — which is the *correct* behavior, not a bug, but it means the confidential tier's headline feature (actual confidential Flare execution) never activates. Mitigation: the PRD already treats this as expected-possible (Sub-PRD B's entire design is built around "gate honestly, don't assume"), and Sub-PRD A + C ship independent value (real attestation verification tool + a working XRPL settlement tier) regardless of B's fate.

**T2 — No TEE attestation provider is actually configured (`TEE_ATTESTATION_PROVIDER_URL` unset in every environment).**
Then `confidential.attest` always returns `softEmpty`, and `withAttestationGate()` always refuses — meaning Sub-PRD B's swap tool can never actually execute even if FCC ships, because it can never pass the attestation gate. Mitigation: T-A6 (documenting the env var) plus flagging this explicitly here so whoever owns deployment knows a real attestation provider (e.g. Phala Cloud) needs to be provisioned before this feature delivers its full value — not just before it ships code.

**T3 — Rebalancing risk (Gstack F14): this competes for engineering time against whatever else is on HyperMove's roadmap.**
Named honestly in the Gstack review as a weak frame. This PRD answers the specific request made; it does not make the case that this is the *highest-value* next increment versus alternatives. Mitigation: none attempted here by design — that's a prioritization call for whoever schedules the sprint, and pretending otherwise would be dishonest scope creep.

## Paper Tigers (concerns that sound serious but aren't, on inspection)

**PT1 — "This duplicates OPAQUE 3.0's Confidential MCP."**
Overblown. OPAQUE's announcement is a generic governance/identity layer with no chain-specific settlement story. This PRD's differentiator — XRPL-exclusive settlement coherent with Flare's own XRPL-only PMW scope, shipped inside an already-production multi-tool gateway — is a specific, defensible position, not a me-too. Addressed in Gstack F3/F12.

**PT2 — "Building an attestation tool without real enclave infrastructure is pointless."**
Not true. `confidential.attest`'s job is *verifying* a quote from an attestation provider — it doesn't need HyperMove to run its own enclave. This is exactly how Phala's own documented attestation-verification flow works (client verifies a quote produced elsewhere). The tool is real and useful the moment any TEE-backed process (HyperMove's own future enclave, or a third party's) produces a quote to check.

**PT3 — "The new `confidential` price tier at $0.50 is arbitrary."**
Reasonably grounded, not arbitrary: it's priced above `t3_vector` ($0.10) because a confidential-gated call does strictly more verification work (attestation check + FCC-liveness check + eventual execution) than a vector search, following the same "more work → higher tier" logic already implicit in the existing three-tier ladder (`t1_read` < `t2_realtime` < `t3_vector`). The exact number is a business decision that can be tuned later — the tier's *existence and mechanism* is what this PRD locks in, not the specific price point.

## Elephants (unspoken assumptions worth naming out loud)

**E1 — This PRD assumes the reader wants a real, honestly-staged system, not a demo that looks impressive in a screenshot.**
The Notion doc's Docker-simulated attestation would be *easier* to build a convincing-looking demo from. This PRD deliberately trades demo-polish for honesty (never fabricating an FCC-live result, never mocking an attestation quote) — that's a values call, not a purely technical one, and it's worth surfacing explicitly rather than assuming it's obviously the right trade for every audience (e.g., if this were purely for a hackathon submission rather than a production upgrade, the Notion doc's approach might actually score higher with judges who reward demo polish over architectural honesty).

**E2 — This PRD assumes "settled in XRPL" means the payment for the tool call, not that Flare's confidential-swap operation itself moves XRPL-denominated value.**
Those are two different things that could both plausibly be called "XRPL settlement." This PRD builds the first (payment for the API call) because that's the layer HyperMove's own gateway controls and already has working code for (`settleXrplRlusd`). The second (Flare confidential swaps that move XRPL-bridged assets specifically) is Flare's own FCC/PMW's job, not HyperMove's — HyperMove's tool just calls into whatever Flare exposes once it's live. If the user's intent was specifically the second meaning, that's worth a follow-up conversation, but nothing in the Notion doc or the user's phrasing suggested that narrower reading, and the broader reading (pay for the confidential MCP tool call itself, via XRPL) is the one that's actually buildable today.

**E3 — "Massive upgrade" was interpreted as "correctly-scoped, production-grade, honestly-staged upgrade" rather than "maximize surface area / feature count."**
A genuinely "massive" upgrade in the sense of raw feature count could have added a dozen speculative Flare/XRPL tools. This PRD instead adds exactly three tools plus one price tier — the minimum complete set that satisfies the stated requirement (confidential MCP + tool calling on Flare, settled in XRPL) without padding. If "massive" was meant more literally as "large surface area," that's a legitimate alternate reading worth flagging, though the codebase's own conventions (small, focused, honestly-gated additions) argue against it.
