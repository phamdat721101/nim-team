# Flare prompt upgrade — v3.27

**Date:** 2026-07-27  
**Change type:** Rule #13 correction; availability-proof discipline

## Correction: retire the “default-rejected” boundary

The official [FCC Songbird announcement](https://flare.network/news/flare-confidential-compute-votes-to-launch-on-songbird) specifies a rejection-based STP and a Jul 6–13 voting period. It says FCC goes live on Songbird **pending governance approval**. It does not define a later date on which lack of a public release means rejection.

Therefore, reports must no longer call an unpublished result “default-rejected,” “passed,” or “deployed.”

## Rule #13 — revised status model

For every governance-linked Flare capability, record four independent values:

1. `proposal_window` — scheduled notice/voting dates from official proposal material.
2. `outcome` — `verified_passed`, `verified_rejected`, or `unverified`.
3. `deployment` — `verified_deployed`, `not_verified`, or `not_applicable`.
4. `builder_availability` — `available`, `later_bootstrap`, or `not_verified`.

**Required wording:** if official evidence establishes only the first value, write “post-window; outcome and deployment unverified.” Never infer the other three from elapsed time.

## FCC availability checks

Before a product says FCC/PMW/FDC V2 is usable:

- locate an official outcome or deployment announcement;
- confirm a public network/developer/explorer surface for the target network;
- distinguish PMW system capability from custom TEE extension availability;
- retain a structured refusal (`fcc_not_live` or `status_unknown`) if any check fails.

## New secondary-roadmap tracker

Track CEO-attributed XRPFi rollout commentary as `roadmap_secondary` until a dated Flare release or deployed artifact corroborates it.

**Jul 27 baseline:** U.Today reports a Hugo Philion post pointing to a near-term update period and a six-month XRPFi phase. No product-readiness transition follows from this alone.

## Effect

v3.27 preserves the existing 23-rule structure while replacing an unsupported timing inference with a verifiable outcome/deployment/availability matrix.
