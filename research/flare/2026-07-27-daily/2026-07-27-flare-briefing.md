# Flare briefing — 2026-07-27

## Context

The prior Flare daily line treated Jul 27 as a “default-rejected” STP.13 boundary. The official [Jun 28 FCC announcement](https://flare.network/news/flare-confidential-compute-votes-to-launch-on-songbird) does **not** establish that rule. It says the Songbird vote is rejection-based, gives a Jul 6–13 voting window, and describes FCC as pending governance approval.

The same official source defines the intended Songbird architecture: smart contracts, data-provider relayers/FDC V2 verifier servers, and Google Confidential Compute TEE machines operated by the Flare Foundation at bootstrap. It says PMW support starts with XRPL, custom builder extensions are switched on later in bootstrap, and Songbird precedes a final audit and a Flare deployment.

## Signals

### 1. STP.13 result and deployment: unverified, not rejected

The official source confirms the scheduled vote window and the rejection-based mechanism, but the official news index supplied in this run has no later dated result/deployment announcement. The correct state is **post-window, outcome unverified, Songbird deployment unverified**.

This replaces the unsupported “default-rejected” label. No result is fabricated from silence, and absence of a headline is not proof of rejection or activation.

### 2. XRPFi rollout: CEO-attributed secondary roadmap, 11/15

The user-supplied [U.Today article](https://u.today/flare-ceo-reveals-xrpfi-roadmap-will-xrp-price-follow-market-expectations) dated Jul 26 embeds a Hugo Philion post saying the next two weeks and following six months will be transformative for XRPFi. It describes planned technological updates and Confidential Compute direction.

The roadmap is worth tracking because it aligns with the official FCC architecture, but the article's claims about FXRP issuance, institutional activity, and availability remain **secondary** until matched by a dated official Flare release, proposal outcome, explorer record, or developer interface.

### 3. FCC capability boundary: official architecture, not present-tense execution

The official source supports these statements:

- PMW is intended to operate external-chain wallets, starting with XRPL.
- FDC V2 is the per-request proof layer for PMW and launches with four attestation types.
- Builder-operated TEE machines and custom extensions are later-bootstrap functionality.

It does **not** establish a publicly verified Songbird deployment in this run, so no tool should attempt confidential swap execution or advertise a live custom-extension surface.

## Impact

- **HyperMove:** retain `fcc_not_live`/unknown semantics for confidential action tools until a verified network status check passes.
- **n-payment v0.30.1:** keep the existing Flare/XRPL work as an integration runway; do not promise PMW signing until an official, testable interface exists.
- **OpenX:** any confidential-agent listing must label FCC support as roadmap/preview unless it presents verifiable deployment evidence.

## Research limitations

- A direct developer-URL fetch with a trailing slash returned 404, so no developer documentation was used as confirmation of deployment.
- Paid-tier HyperMove calls were unavailable; no payment was attempted.
- The CEO roadmap was available through secondary reporting and was not independently replayed from the original social post in this run.

## Locked sentence

*"Flare’s official FCC announcement documents a rejection-based STP.13 vote and a staged Songbird architecture—XRPL-first PMW, FDC V2, and Foundation-operated Google Confidential Compute TEEs—but this Jul 27 run finds no official result or deployment evidence, so the prior ‘default-rejected’ deadline is retired and confidential execution remains capability-gated; Hugo Philion’s CEO-attributed six-month XRPFi roadmap is promising secondary context, not a live-service claim."*
