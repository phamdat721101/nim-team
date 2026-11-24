# 00 — TL;DR

## The ask, restated

Build, from scratch, a **TEE-proxy for confidential HyperMove MCP**: a service that watches
"instruct events" on Flare (on-chain contract events, or an instruction submitted via a new
MCP tool) and dispatches the task to a **TEE extension** for confidential execution. Financial
tasks resolve to a real on-chain settlement transaction; generic-agent tasks resolve to a
confidential computation result. Both flow back to the end-user through MCP. Ship as a new,
isolated service — never touching the existing Next.js gateway's request path. Also ship
`flare.token.profile` — a new MCP tool that persists a structured "Token Profile" (native /
FAsset / ERC-20 identity, addresses, FTSO feed IDs, FAsset operational parameters) per the
schema the user supplied.

## What "TEE-proxy" turned out to mean (verified, not assumed)

This session's research corrected an initial misreading. "TEE-proxy" is not a HyperMove
invention or a generic reverse-proxy-in-front-of-MCP pattern — it is **Flare's own official
architecture term**, confirmed live against `dev.flare.network/fcc/overview` and
`dev.flare.network/fcc/guides/getting-started` (fetched 2026-07-20):

> "Each TEE deployment consists of two main components: **TEE Machine** ... and **TEE Proxy:**
> A publicly accessible server that acts as the interface between the outside world and the
> TEE machine. It receives signed instructions from data providers, manages action queues,
> stores results, and serves them to external users."

Flare Confidential Compute (FCC)'s real architecture maps almost exactly onto the user's
clarified requirements, term for term:

| User's term | Flare's real term | What it is |
|---|---|---|
| "instruct event ... sent by user" | **Instruction event** (emitted by an `InstructionSender` Solidity contract) | The on-chain trigger. A user or another contract calls `InstructionSender`, which calls `TeeExtensionRegistry.sendInstructions()`. |
| "watch instruct event from Flare" | **`ext-proxy`** (the TEE Proxy, Go) | Watches the target Flare network for instructions targeting your extension, queues them, forwards to the TEE node. |
| "TEE extension ... handle tasks" | **`extension-tee`** (the TEE Machine, Go) | Runs inside a (simulated, for testnet dev) confidential VM; receives `POST /action`, executes the task handler, returns a result. |
| "MCP handle to send resp to TEE extension then return to end-user" | New MCP tool (`flare.instruct.dispatch`) | Calls `InstructionSender`, then polls `ext-proxy`'s public result endpoint, returns the result through MCP. |
| "execute confidential on-chain settlement tx" (financial tasks) | **Protocol Managed Wallets (PMW)** | FCC's built-in system app for TEE-held-key signing of transactions on XRPL/BTC. Interface not yet public for direct integration — tracked as an explicit fast-follow, not guessed. |

This is a materially different (and more concrete) architecture than a generic "attestation
gate on a tool call," which is what HyperMove's existing `src/lib/mcp/confidential.ts`
(shipped 2026-07-19, see prior PRD package) already does. That prior work verifies a quote
presented by a caller before allowing a specific tool call to proceed. **This PRD's job is
different: stand up HyperMove's own registered Flare Compute Extension** — a real `ext-proxy`
+ `extension-tee` pair, backed by a real `InstructionSender.sol` contract — that reacts to
events instead of gating a single call.

## What's real and buildable today (verified 2026-07-20)

- **A working, cloneable scaffold exists.** `github.com/flare-foundation/fce-extension-scaffold`
  + sibling repos `tee-node` and `tee-proxy`, documented end-to-end in
  `dev.flare.network/fcc/guides/getting-started`. It deploys and tests against **Coston2**
  testnet (chain ID 114) today, using `SIMULATED_TEE=true` — no real Confidential VM hardware
  required for development. This reverses part of the prior PRD's stance (which said the FCC
  interface was "not yet publicly available" as of 2026-07-19) — the getting-started guide
  with a real Solidity contract and Go handler contract is now published.
- **The stack is Go + Solidity + Docker**, not TypeScript. Three Docker services:
  `extension-tee` (TEE node + your Go handler), `ext-proxy` (public proxy, watches the chain),
  `redis` (proxy-internal queue/state). This is a different runtime from `hypermove-app`'s
  Next.js/TypeScript codebase — confirming the user's explicit answer that this must be a new,
  isolated service (mirrors `services/llm/server.ts`'s standalone-service precedent, but a
  different language/runtime, so it is a new top-level directory, not a Node service).
- **Protocol Managed Wallets (PMW)** — the mechanism for "execute confidential on-chain
  settlement tx" — is a documented FCC system application (multisig k-of-n across TEE
  machines, nonce management, reissuance/nullification, FDC execution proofs), but its
  concrete contract interface for third-party extensions to invoke is **not covered by the
  published getting-started guide** (that guide only covers the generic
  `InstructionSender` → `ext-proxy` → `extension-tee` → result-poll loop, via the Hello World
  GREETING example). Per the user's own answer to Q5 ("do it later"), this PRD does not guess
  at the PMW invocation ABI — it defines the *shape* financial-task results must carry
  (a signed-tx placeholder field) and stubs the actual signing call.
- **Flare's STP.13 governance vote** (deploy FCC to Songbird) closed 2026-07-12. Flare's
  documented governance rule (`dev.flare.network/network/governance`): *"If either the quorum
  is not met OR the vote against is not a majority, the STP is accepted."* No source found in
  this session's search reports an explicit rejection. This PRD treats FCC's Songbird
  deployment as **likely proceeding, not independently confirmed** — the extension is built
  and tested against **Coston2** either way (Coston2 is Flare's persistent FCC dev testnet per
  the getting-started guide, independent of the Songbird canary-mainnet timeline).

## What this PRD does NOT do (explicit non-goals, named per the pre-mortem discipline this
codebase already uses)

- Does not implement real PMW signing logic (interface not published for third-party
  extensions as of this session's research — stubbed, tracked as fast-follow).
- Does not touch, replace, or duplicate `src/lib/mcp/confidential.ts` — that tool-scoped
  attestation gate stays exactly as-is; this is additive, parallel infrastructure.
- Does not attempt real hardware TEE deployment — uses `SIMULATED_TEE=true` against Coston2,
  per the scaffold's own documented dev path, matching the existing `docker/dstack-sim`
  module's identical "simulate, document the real path, don't fabricate a working prod
  deployment" discipline.
- Does not deploy to Songbird or Flare mainnet in this ship — Coston2 only.

## Sub-PRDs in this package

1. **[Sub-PRD A](./06-prd-sub-tee-extension-service.md)** — `services/tee-extension/`: the Go
   `InstructionSender.sol` + `ext-proxy` + `extension-tee` triad, financial + generic-agent
   OPType handlers (stubbed execution).
2. **[Sub-PRD B](./07-prd-sub-mcp-instruct-bridge.md)** — `flare.instruct.dispatch`: the new
   MCP tool in `hypermove-app` that submits instructions and polls for results.
3. **[Sub-PRD C](./08-prd-sub-token-profile.md)** — `flare.token.save` / `flare.token.profile`:
   the Token Profile schema as a real MCP tool.

## Locked sentence

*"HyperMove's existing confidential-MCP tier verifies a quote a caller hands it before
allowing one tool call to proceed — useful, but it cannot react to something happening on
Flare on its own, and it cannot produce a real on-chain settlement. This upgrade stands up
HyperMove's own Flare Compute Extension: a Solidity `InstructionSender` contract, a Go
`ext-proxy` that watches Coston2 for instructions and a Go `extension-tee` that executes them
—Flare's own real, documented, testnet-buildable TEE-proxy architecture, not an invented one—
running as an isolated service outside the Next.js app, bridged back to end-users through one
new MCP tool that submits an instruction and polls for the result. A second, independent tool
gives any agent a durable, schema-shaped memory of what a Flare token actually is before it
acts on it."*
