# 02 — AutoResearch Findings (verified live, 2026-07-20)

Scope note: full AutoResearch runs an 8-segment web3-agentic-payments market scan against
n-payment's competitive position. That scan is not relevant to this build (this PRD is an
infrastructure/architecture task, not a market-positioning task). This section applies
AutoResearch's underlying discipline — recency/reliability/actionability scoring, cite
everything, never fabricate — to the specific, narrow research question this PRD actually
needed: **is the described architecture real, and is it buildable today?**

## Finding 1 — "Instruction events" and "TEE Proxy" are Flare's own terms, not an invented pattern

**Source:** `dev.flare.network/fcc/overview` (fetched live, 2026-07-20).
**Recency:** 5/5 (current docs, FCC "in the final stages of development" as of this fetch).
**Reliability:** 5/5 (official Flare Developer Hub).
**Actionability:** 5/5 (directly defines the contract/service split to build).
**Score: 15/15.**

Direct quotes:

> "Instruction Relaying: Function calls on TEE machines are triggered through instruction
> events on Flare's smart contracts, securely relayed by data providers."

> "TEE Proxy: A publicly accessible server that acts as the interface between the outside
> world and the TEE machine. It receives signed instructions from data providers, manages
> action queues, stores results, and serves them to external users."

This resolves the architecture ambiguity from earlier in this session — "watch instruct event
... call to TEE extension ... handle in confidential sandbox" is a plain-English description
of exactly this three-part system (`InstructionSender` contract → `ext-proxy`/TEE Proxy →
`extension-tee`/TEE Machine).

## Finding 2 — A real, cloneable, testnet-buildable scaffold exists today

**Source:** `dev.flare.network/fcc/guides/getting-started` (fetched live, 2026-07-20).
**Recency:** 5/5. **Reliability:** 5/5. **Actionability:** 5/5. **Score: 15/15.**

- Repos: `github.com/flare-foundation/fce-extension-scaffold`,
  `github.com/flare-foundation/tee-node`, `github.com/flare-foundation/tee-proxy`.
- Full working example (`GREETING` OPType, `SAY_HELLO`/`SAY_GOODBYE` OPCommands) deploys and
  E2E-tests against **Coston2** (chain ID 114) via a documented 4-script sequence
  (`pre-build.sh`, `start-services.sh --chain coston2`, `post-build.sh`, `test.sh`).
- `SIMULATED_TEE=true` + `LOCAL_MODE=false` runs a simulated code-hash/platform against the
  **live Coston2 chain** — no Confidential VM hardware needed for this ship's scope.
- Requires a public HTTPS tunnel (`ngrok`/`cloudflared`) to port 6674 for the `ext-proxy`, and
  Flare-indexer DB credentials (obtained by contacting Flare support/`@FlareDevs`) — both are
  real, named, currently-required external dependencies for a live Coston2 deployment (not
  invented friction).
- The Solidity contract (`InstructionSender.sol` in the scaffold, renamed
  `HelloWorldInstructionSender` in the example) and Go handler (`internal/extension/extension.go`)
  are both fully shown in the docs — this PRD's Sub-PRD A reproduces this exact shape with
  HyperMove's own OPTypes, not a guessed one.

## Finding 3 — PMW's third-party invocation interface is not in the published getting-started path

**Source:** same fetch as Finding 2, cross-checked against `dev.flare.network/fcc/overview`.
**Recency:** 5/5. **Reliability:** 5/5. **Actionability:** 3/5 (tells us clearly what NOT to
build yet, which is actionable, but doesn't unlock the signing feature itself).
**Score: 13/15.**

The getting-started guide's only worked example is the generic instruction-relay loop
(GREETING). Protocol Managed Wallets (PMW) — described in the overview as *"programmable
assembly, signing, and execution of transactions on external blockchains (XRPL, BTC) through
smart contract calls on Flare"* — is named as an FCC **system application**, distinct from a
regular Flare Compute Extension, and its guide-level integration path for a third-party
extension (like HyperMove's) to actually request a PMW-signed transaction is not shown in any
page fetched this session. Building against a guessed PMW ABI here would repeat the exact
mistake `providers/flare.ts`'s own comments warn against ("a wrong on-chain call is worse than
an honest not-live-yet"). **Decision: stub the signing call, ship the result-shape contract
(a `settlementTx` field that is `null` until PMW integration lands), track as fast-follow.**

## Finding 4 — Phala's dstack DeRoT is the real citation for "sealed signing key," if/when this
extends beyond Flare's own PMW

**Source:** `docs.phala.network/dstack/design-documents/key-management-protocol`,
`docs.phala.com/phala-cloud/key-management/get-a-key` (fetched live, 2026-07-20).
**Recency:** 5/5. **Reliability:** 5/5. **Actionability:** 2/5 (not used in this ship — FCC's
own TEE machines manage their own keys per the overview page; this is background grounding for
the Notion doc's original "Blind Host holds a sealed key" framing, confirming it's not
science-fiction, just not the mechanism this specific PRD invokes).
**Score: 12/15 — included for grounding, not for direct implementation.**

Decentralized Root-of-Trust (DeRoT): *"a verifiable Key Management Service (KMS) for TEE
governed by smart contracts, to replace the hardware-kept unrecoverable secret keys in TEE."*
Per-application derived keys are a real, documented, current Phala Cloud feature. Relevant
only as evidence that "TEE holds a sealed key and signs with it" is real, shipping technology
in this space generally — HyperMove's actual signing path for this PRD is FCC's own PMW (once
its interface is public), not a separate Phala integration.

## Finding 5 — Flare's STP.13 governance vote closed 2026-07-12; no explicit result located

**Source:** multiple (coinmarketcap.com/cmc-ai/flare, coindar.org, hackernoon.com,
news.bitcoin.com — all fetched live, 2026-07-20), cross-checked against
`dev.flare.network/network/governance`'s stated default-accept rule.
**Recency:** 5/5. **Reliability:** 3/5 (aggregator/news coverage of the vote's *schedule*, not
a primary on-chain result page — no source in this session's searches showed a post-close
tally). **Actionability:** 2/5 (informs risk framing in the pre-mortem, does not gate any task
in this PRD, since Coston2 dev/test does not depend on the Songbird vote outcome).
**Score: 10/15 — included, flagged as unconfirmed, not treated as settled fact.**

Flare's documented rule: *"If either the quorum is not met OR the vote against is not a
majority, the STP is accepted."* No source found reports a rejection. This PRD does **not**
assert FCC is live on Songbird — it explicitly scopes all work to Coston2, which is unaffected
either way.

## Applied AutoResearch discipline note

Per AutoResearch's scoring rule ("include only findings scoring ≥9/15"), all five findings
above clear the bar and are cited with their source and fetch date directly in the sub-PRDs
below, rather than restated as unsourced assertions.
