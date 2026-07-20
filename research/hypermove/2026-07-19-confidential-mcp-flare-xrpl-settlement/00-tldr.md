# 00 — TL;DR

## The ask, restated

1. Analyze HyperMove source → update product context.
2. Enforce (via nim-skill) that the agent actually reads the Notion "Flare MCP Proposal" doc + its "User Flow" sub-page — don't work from memory or assumption.
3. From that doc, extract requirements for **confidential MCP + tool calling on Flare**, settled in **XRPL**.
4. Apply Gstack (Garry Tan's 15-frame review) to finalize a massive-upgrade PRD package for HyperMove that ships all of the above.

## What the Notion doc actually says

The main page ("Flare MCP Proposal") is a **48-hour hackathon PRD** for the "Flare Summer Signal — Confidential Compute Apps" track, version "1.0 (Hackathon Execution Ready)". It proposes **HyperMove Flare TEE-MCP**: an MCP server that runs inside a TEE ("Blind Host" — the host machine sees only encrypted input/output), sources verifiable prices from FTSO and verifiable off-chain events from FDC, and signs Flare-EVM transactions with a key sealed inside the enclave. The doc is explicit that for the hackathon, the SGX enclave is **simulated with a secure Docker container and a mocked attestation endpoint** — production SGX architecture is only documented, not built.

The "User Flow" sub-page walks through three parts: (1) the baseline MCP flow (tools/list → tools/call, plaintext, vulnerable to a host reading the strategy or stealing the key), (2) the confidential flow (remote attestation → sealed key custody → encrypted tool calls → opaque tx-hash-only output), (3) how FTSO/FDC give the TEE trustworthy inputs so a "blind" agent isn't just confidently wrong.

**What's missing, stated plainly:**
- **Zero mention of XRPL** anywhere in either document. Settlement is Flare EVM via `viem`, full stop.
- **Zero monetization** of the MCP tools themselves — this is a demo of confidentiality, not a paid product.
- **Zero connection to HyperMove's actual production MCP gateway** — the doc reads like it's describing a brand-new server, not an addition to the 23+-tool gateway that already exists in `src/lib/mcp/`.
- The TEE is explicitly a **hackathon simulation** (Docker + mocked attestation) — not something you'd ship.

## What HyperMove already has in production (the part the Notion doc doesn't know about)

`src/lib/mcp/` already ships a real MCP gateway: `gateway.ts` (metering → paywall → dispatch → ledger), `paywall.ts` (3-tier x402/MPP pricing: `t1_read` $0.001, `t2_realtime` $0.01, `t3_vector` $0.10, with session-bundled billing), `auth.ts` (WorkOS OAuth + wallet-signature + admin-token, 3-layer gate), `payment-router.ts` + `npayment-rails.ts` (real EIP-3009 settlement on 5 EVM chains **and** a real XRPL RLUSD settlement path via the T54 x402 facilitator — `settleXrplRlusd()` already exists and is wired end-to-end), `providers/flare.ts` (FTSO reads are live via a drift-proof `FlareContractRegistry` lookup; FAssets/FDC/FCC reads are **honest `softEmpty` stubs** — the codebase already refuses to fabricate data for not-yet-verified Flare primitives), and `tools.ts` (23+ tools including an XLS-65/66 `withAmendmentGate()` pattern that checks a live amendment-status read before attempting a vault/lending call, returning a structured "not active yet" response instead of guessing).

There's also a working reference implementation of exactly the enforcement pattern this task needs: `briefs.ts` already wraps a tool's execution in nim-skill's `runHarnessed()`, with an `enforcer` strategy that blocks a response missing required fields. This is the template for the new confidential-tool enforcement layer — not a new pattern, a fourth application of one already in production.

## What's real in the outside world right now (AutoResearch, verified)

- **XRPL x402 is live at scale.** t54.ai's XRPL x402 Facilitator has settled ~1M AI-agent transactions in XRP and RLUSD. Ripple joined the x402 Foundation as a **Premier Member** alongside ~40 institutions. This is the rail HyperMove's `settleXrplRlusd()` already talks to.
- **Flare Confidential Compute (FCC) is real, not hackathon-vapor.** It ships **Protocol Managed Wallets (PMW)** — explicitly **XRPL-only at launch** — plus an upgraded Flare Data Connector, on TEEs. Governance vote to deploy on Songbird (canary network): **July 6–13, 2026**. Official framing: *"add a smart contract execution layer to the XRP Ledger (XRPL), allowing Ripple-issued assets to be used in DeFi without manual bridging."* This means the Flare side of "confidential + XRPL" isn't a HyperMove invention — it's literally what Flare itself is building this exact rollout for.
- **"Confidential MCP" is now an industry term-of-art, dated this year.** OPAQUE announced OPAQUE 3.0 at the Confidential Computing Summit (June 23, 2026) as *"the first-ever verifiably governed and secure MCP."* There's a formal arXiv paper, "Attested Tool-Server Admission: A Security Extension to the Model Context Protocol," proposing exactly the pattern needed here — attestation-gated, per-tool-sensitivity dispatch on top of vanilla MCP.

## The synthesis (what actually gets built)

Not a new server. Not a rewrite. **A new tool tier in the existing gateway**, built from patterns already shipped elsewhere in the same codebase:

1. **Real attestation, not Docker theater.** A new `confidential.attest` tool + a `withAttestationGate()` helper (same shape as `withAmendmentGate()`) that checks a real TEE quote before any confidential tool executes, gated by `nim-enforcer` (same shape as `briefs.ts`'s `runHarnessed()`).
2. **FCC-aware Flare tools, honestly staged.** New `flare.confidential.*` tools behind a `FEATURE_MCP_FCC_V1` flag. Until FCC ships on Songbird, they return the same honest `softEmpty` pattern `providers/flare.ts` already uses for FAssets/FDC — never a fabricated confidential-swap result.
3. **XRPL as the settlement rail for the confidential tier.** A new `confidential` price tier settled exclusively via `settleXrplRlusd()` — reusing, not rebuilding, the existing T54 facilitator client. New tier price sits above `t3_vector` in `TIER_PRICE_USD`.

Everything is additive, flag-gated, and byte-identical-rollback by construction — following the exact discipline the codebase already enforces everywhere else.
