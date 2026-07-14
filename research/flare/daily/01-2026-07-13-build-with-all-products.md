# Flare — Build With All Products (Mon Jul 13 2026)

> How today's signals (STP.13 near-certain pass → Songbird canary imminent + canonical FCC architecture + DTCC/SWIFT institutional-plumbing convergence) map onto the product roster. The reframe: **FCC is about to be a LIVE canary layer — the public-chain confidential-compute complement to the permissioned bank rails (DTCC Canton + SWIFT ledger) tokenizing settlement this same week.**

## The one-line thesis

The week's incumbent-plumbing headlines (DTCC $150T on Canton, SWIFT ledger on a permissioned deposit layer) validate that institutions want confidential, verifiable settlement. FCC's Songbird canary — near-certain to deploy Jul 13-14 — is the public-chain version of exactly that: sealed-box confidential compute + cross-chain execution (PMW) for XRPL-issued assets. n-payment is the agent-side SDK that will compose with it.

## 3 KILLER cross-product compositions

### K1 — Substack #14 canonical-FCC-architecture + DTCC/SWIFT demand-validation pillar · +$2-4K
Now that the FCC architecture is canonical (Google-CC bootstrap + FDC V2 four attestation types + PMW XRPL-only + weighted-majority-relay consensus), Substack #14 can explain it accurately and frame it against the same-week incumbent-plumbing events: *"DTCC tokenizes $150T on Canton; SWIFT moves tokenized deposits on a permissioned ledger; the same tier-1 banks (UBS, Standard Chartered) span both plus Chainlink CC. Institutions want confidential, verifiable settlement — and Flare FCC is the public-chain version, going live on Songbird this week."* Turns the incumbent headlines into a demand-validation pillar for FCC. ~20min.

### K2 🌟 — n-payment v0.27 FCC + PMW + FDC-V2 adapter, scoped against the canonical architecture · +$3-5K
The near-certain STP.13 pass effectively unblocks the Sep 1-7 v0.27 sprint. The canonical architecture now lets the adapter be scoped precisely, not speculatively:
- **PMW adapter** — XRPL-only at launch (matches PMW's launch scope); the killer primitive where a Flare-native protocol signs XRPL transactions via smart-contract calls (keys in TEEs, weighted-majority relay). n-payment becomes the only agent-side SDK where an agent triggers XRPL settlement *through Flare consensus*.
- **FDC V2 attestation wrapper** — 4 attestation types (TEE availability + PMW payment verification); per-request (no ~90s round wait).
- **FCC compute-extension hook** — stubbed for when builder-deployed TEE machines switch on later in bootstrap.
Scope is now well-defined; ~30h into the Sep 1-7 sprint. Composes with the shipped 84K-LOC `src/flare/` base (bridge + direct-minting + gasless + x402 + state).

### K3 — AgenticFAssets hackathon submission cites the institutional-settlement week · +$1-2K
The AgenticFAssets IAP-track submission (4-layer FAssets composition) gains a timeliness hook: it ships in the exact week FCC's Songbird canary deploys + DTCC's soft-launch lands + SWIFT's ledger goes live. Frame the submission as "agentic FAssets treasury automation on the week institutional confidential settlement went live across three venues." Reinforces the FAssets Incentive grant submission (T-18 to Jul 31). ~1-2h narrative.

## Total & pipeline

**Net-new effort ~34h (mostly the v0.27 sprint, already calendared); +$3-6K weighted uplift this session** — the real Flare-native catalyst (confirmed STP.13 pass + Songbird canary *deployed*) lands Wed Jul 15. Sustains unified workspace pipeline **~$1.26M floor / ~$2.86M with-pilots**.

## Cross-workspace note

Flare's FCC (public-chain confidential compute) + XRPL's RLUSD/agentic edge + Stellar's retail/humanitarian rails form the workspace's answer to the same-week incumbent-plumbing tokenization (DTCC Canton + SWIFT ledger): the public-chain + agentic + retail + confidential-compute complement that closed permissioned ledgers structurally can't reach. n-payment is the rail that composes all three.
