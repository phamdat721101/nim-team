# 01 — Build with all products: evidence-bound XRPL agent payments

> **Source of product truth:** [refreshed 2026-10-01 snapshot](../../_brain/product-state.md). A missing repository is not treated as an implementation surface.

## The lane

Build an **XRPL capability registry + simulated RLUSD agent-payment demo**. It is deliberately narrow: observe the live amendment state, allow read-only simulation, and prohibit Batch or Sponsor broadcasting when evidence does not permit it. This turns XRPL's safety posture into a credible agent UX rather than a speculative feature announcement.

## Product matrix

| Product | Current state | Next move |
|---|---|---|
| n-payment | Live, v0.31.0; XRPL/T54 surface present. | Define a typed capability response for `Batch` and `Sponsor`; make a stale response fail closed. |
| HyperMove | Live, v0.1.0; WebMCP + x402 layer. | Offer a read-only `xrpl.capabilities` tool and a simulated RLUSD payment flow. |
| OpenX | Live marketplace stack. | Surface signed evidence snapshots as task context; do not add custody or lending execution. |
| OpenX-S | Missing locally. | Document the capability contract only; no claimed code work. |
| Kinetic | Missing locally. | Keep any event card as a research artifact, not a product task. |
| openx-rollover | Live, read-only DeFi intelligence. | Add a non-executable RLUSD reserve / XRPL-health observation card. |
| brain-skill | Missing locally. | Specify source ingestion requirements for official release and reserve-report URLs. |
| openx-builder-skill | Missing locally. | Specify a future scaffold that starts in simulation mode. |
| payment-skill | Live, v2.1.0; read-only XRPL vault tooling. | Add a read-only capability and amendment-status explanation tool. |
| agent-payment | Live, v3.0.0. | Add policy language: no Sponsor or Batch execution without fresh capability proof. |
| test-payment | Live reference app. | Add fixtures for enabled, pending, stale, and unavailable capability states. |
| openx-deep-research-analyst | Missing locally. | Keep an evidence schema in the research package only. |
| OverGuild Page | Live community portal. | Draft a Vietnamese learning quest around safe simulation, amendment gates, and RLUSD reserve sources. |

## Five compositions

1. **Capability-gated n-payment.** A `getXrplCapabilityStatus()` result carries source URL, observed time, amendment name, and `canBroadcast`. The caller cannot turn a pending amendment into a sendable transaction by a UI flag.
2. **HyperMove demo.** A WebMCP tool demonstrates intent → evidence check → RLUSD simulation; its successful output is not a signed or submitted transaction.
3. **OpenX provenance card.** An agent task receives a compact, source-linked snapshot of `fixBatchV1_2`, Sponsor, and RLUSD status. This makes downstream reasoning auditable.
4. **payment-skill test ladder.** The test fixture matrix proves fail-closed behavior when an explorer is unavailable, evidence is stale, or an amendment is merely proposed.
5. **OverGuild workshop funnel.** A local draft can teach the exact difference between a protocol release, a validator vote, an enabled amendment, and a product launch. It is preparation for the October event window, not published outreach.

## Day-one execution list

1. Align capability fields and freshness policy across `n-payment`, HyperMove, and payment-skill.
2. Add only read-only/simulation fixtures before considering transaction code.
3. Record the Oct 9 Batch check as a scheduled evidence refresh, not a hardcoded launch date.
4. Create the demo narrative and screenshots locally after the capability contract is implemented.

## What not to build

- A Sponsor-funded Mainnet onboarding flow before the amendment is enabled and independently verified.
- A delegated-key implementation that assumes PermissionDelegation status or uses a master secret in an agent runtime.
- An RLUSD lending or yield product from total reserve figures alone.
- An XRPN/ETF analytics feature based solely on unverified prior-session claims.
