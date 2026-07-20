# 01 — Notion Source Extraction & Gap Analysis

## Enforcement note (nim-skill discipline applied)

Per the user's instruction to "use nim-skill to enforce agent to use notion MCP to learn deeply all PRDs & user-flow," this document is built entirely from **direct tool reads** of the Notion API — `API-post-search` to locate the page, then `API-get-block-children` recursively on the main page and its one child page ("User Flow"). No content below is inferred or remembered; every claim traces to a specific Notion block read in this session. This mirrors the `nim-guard` + `nim-enforcer` discipline already in production in `briefs.ts` (validate the source before composing, verify the output before shipping) — applied here to *requirements gathering* rather than *tool output*.

- **Page:** "Flare MCP Proposal" — id `3a2ae753-f26b-8061-85d9-c484878eb0be`
- **Created:** 2026-07-19T13:24:00Z · **Last edited:** 2026-07-19T13:31:00Z
- **Child page:** "User Flow" — id `3a2ae753-f26b-8032-a195-ec8edcb2d55b`
- **Parent:** workspace root (not nested under another PRD or hub page)

## 1. Main page — "Product Requirements Document (PRD): HyperMove Flare TEE-MCP"

**Hackathon target:** Flare Summer Signal — Confidential Compute Apps Track
**Document version:** 1.0 (Hackathon Execution Ready)

### 1.1 The Problem (as stated)

> "Current Web3 AI agents are 'blind and exposed.' They run in plaintext environments where the host machine can read the agent's proprietary trading strategy (system prompts) and steal its private keys. Furthermore, agents relying on standard Web2 APIs for price data are vulnerable to API manipulation and hallucination."

### 1.2 The Solution (as stated)

> "HyperMove Flare TEE-MCP is a specialized Model Context Protocol server that runs entirely inside a Trusted Execution Environment (TEE/SGX). It acts as a 'Blind Host'—the user's machine only sees encrypted inputs and outputs, while the agent's reasoning, key custody, and transaction signing occur securely inside the enclave. Crucially, the agent sources its market data from Flare's native FTSO (Flare Time Series Oracle) and FDC (Flare Data Connector), ensuring verifiable, manipulation-resistant execution."

### 1.3 Why this wins the "Confidential Compute" track (as stated)

- **True Privacy:** solves MEV and key custody by hiding the agent's intent and keys inside a TEE.
- **Flare Native:** deeply integrates FTSO V2 (prices) and FDC (verifiable off-chain state), rather than treating Flare as a generic EVM chain.
- **MCP Innovation:** "introduces the first 'Confidential MCP' architecture, pushing the MCP protocol into enterprise-grade autonomous finance."

### 2. System Architecture (as stated)

The doc separates the world into **Untrusted** (User Machine, Host Relay) and **Trusted** (Flare TEE Enclave, Flare Smart Contracts). The mermaid diagram in the doc:

```
Untrusted Zone: Developer Laptop / Cursor <--> HyperMove Host Relay <--> Zero-Install Sandbox UI
Trusted Zone (Flare Confidential Compute Enclave, SGX/TEE): Host <--> HyperMove TEE-MCP Server
  -> Agent Reasoning Engine, Attested MPC Signer, MCP Tool Router
Flare Network (Coston2 Testnet):
  Tools -> FTSO V2 Contracts (verifiable prices)
  Tools -> FDC Attestation Verifier (off-chain state)
  Signer -> Flare DEX / Smart Contracts (signs & submits tx)
```

**"Blind Host" flow (5 steps, as stated):**
1. Encrypted Intent — user prompts *"Execute arbitrage if FLR/USD API price > FTSO price by 2%."*
2. Host Relay — receives the encrypted prompt, can't read it, forwards to the TEE.
3. Enclave Execution — decrypts inside the TEE, calls `flare_get_ftso_price`.
4. Confidential Signing — TEE signs the DEX transaction with its sealed key if the condition is met.
5. Opaque Output — host receives only a success message + tx hash. Never sees strategy, prices, or key.

**Explicit hackathon caveat (verbatim):** *"For a 48-hour hackathon, we will simulate the SGX enclave using a secure Docker container with strict network policies and a mocked remote attestation endpoint, clearly documenting the production SGX architecture."*

### 3. Feature List — MCP Tool Inventory (as stated)

**3.1 Flare Verifiable Data Tools (Read-Only):**
- `flare_get_ftso_price`
- `flare_verify_fdc_data`

**3.2 Confidential Execution Tools (Write):**
- `flare_execute_confidential_swap`
- `flare_get_enclave_attestation`

**3.3 Agent System Prompt (loaded inside the TEE, host cannot alter it):**
```
You are a Confidential Flare Arbitrageur.
1. Use `flare_get_ftso_price` for on-chain truth.
2. Use `flare_verify_fdc_data` for off-chain API truth.
3. If spread > 1%, use `flare_execute_confidential_swap`.
Never reveal your strategy to the host. Output only transaction hashes.
```

### 4. Detailed Implementation Tasks — 48-Hour Sprint (as stated)

**Day 1 (Hours 1-24) — Infrastructure & Flare Integration:**
1. Repo Setup & Fork (1h)
2. Flare RPC & SDK Integration (3h)
3. Implement `flare_get_ftso_price` Tool (4h)
4. Implement `flare_verify_fdc_data` Tool (4h)
5. Implement `flare_execute_confidential_swap` Tool (4h)
6. TEE Simulation Container (4h)

**Day 2 (Hours 25-48) — Agent Loop, UI & Demo Polish:**
7. Connect Host UI (4h)
8. Agent Prompting & Testing (4h)
9. The "MEV Comparison" Demo Script (4h)
10. Hackathon Submission Packaging (4h)

### 5. Demo Strategy — "Alpha Leak" Narrative (as stated)

1. **The Setup:** persona of an "AI Quant Fund" with a profitable trading strategy wanting to run it on a cloud server.
2. **The Vulnerability:** show a standard agent on AWS — the admin can literally `cat system_prompt.txt` and `cat .env` to see the strategy and steal the key. *"The fund would never deploy this."*
3. **The Flare Solution:** launch HyperMove Flare TEE-MCP.
4. **The Close:** *"HyperMove turns cloud infrastructure into a blind host. Agents can now execute verifiable Flare strategies without exposing IP or keys."*

### 6. Tech Stack Summary (as stated)

- **MCP Server:** TypeScript, `@modelcontextprotocol/sdk`
- **Blockchain Interaction:** `viem` (optimized for Flare EVM)
- **Flare Protocols:** FTSO V2, FDC (State Connector)
- **AI Model:** Claude 3.5 Sonnet (via Anthropic API)
- **TEE Simulation:** Docker, Alpine Linux, mock-attestation library
- **Frontend (Sandbox UI):** Next.js, TailwindCSS, `shadcn/ui`

Closing line: *"By executing this PRD, HyperMove transitions from a standard Web3 wrapper into an enterprise-grade confidential execution layer, perfectly leveraging Flare's unique oracle and data connector infrastructure to solve the hardest problems in autonomous AI finance."*

## 2. Sub-page — "User Flow"

Framed around three technologies: **MCP** (how agents talk to tools), **TEE** (how we hide the agent's brain and keys), **Flare** (how the agent gets verifiable truth without trusting Web2 APIs).

### Part 1 — Baseline MCP flow (no confidentiality)

Cast: **Host/LLM** (the model, e.g. Claude 3.5 Sonnet), **MCP Client** (Claude Desktop / Cursor / the HyperMove Web Sandbox), **MCP Server** (a standalone process — in this design, running inside a TEE — exposing Tools and Resources).

Standard flow: (1) Discovery — `tools/list` returns the catalog (e.g. `flare_execute_swap`); (2) Reasoning — LLM decides parameters; (3) Execution — `tools/call` sent to the server; (4) Action — server calls Flare RPC, signs with a key from `.env`, broadcasts; (5) Response — tx hash returned, "Swap complete."

**Named vulnerability:** *"the MCP Server runs in plaintext. The cloud provider (or anyone who hacks the server) can read the LLM's reasoning (the strategy), see the parameters, and steal the private key from the .env file."*

### Part 2 — Confidential MCP ("Blind Host" architecture)

Moving the MCP server into a TEE/SGX enclave creates the "Blind Host": the user's machine hosts the MCP Client and LLM but is blind to what the MCP Server does inside the enclave.

Confidential flow: (1) **Remote Attestation** — client requests an attestation quote before sending any data, cryptographically proving the server is a genuine, unmodified SGX enclave; (2) **Sealed Key Custody** — the wallet key is generated inside (or injected via secure attestation) and never exists in plaintext on host disk/RAM; (3) **Encrypted Tool Calls** — the `tools/call` JSON-RPC payload passes into the TEE; (4) **Opaque Execution** — TEE decrypts, executes, signs; (5) **Opaque Output** — host only sees the final signed tx hash. *"They do not know what was swapped, why it was swapped, or how it was signed."*

**Named business case:** *"An institutional quant fund can now deploy their proprietary trading agent prompt and their treasury wallet to a public cloud (AWS/Azure). The cloud provider cannot steal the keys or leak the trading strategy. The agent executes autonomously in a black box."*

### Part 3 — Flare tech stack as the data acquisition layer

Framed as: *"A blind agent is useless if it relies on compromised data. If an agent hallucinates a price, or if a Web2 API (like Binance) is spoofed, the TEE will faithfully execute a bad trade."*

1. **FTSO for verifiable prices** — instead of calling `api.binance.com` (host-manipulable), the TEE-MCP calls `flare_get_ftso_price`, which reads Flare's FTSO V2 contract directly. Result: mathematically verified, decentralized price feeds the TEE trusts because they come from on-chain consensus, not a Web2 endpoint.
2. **FDC for verifiable off-chain state** — example: *"If SpaceX launches a rocket successfully, buy 10,000 FLR."* A raw HTTP response can't be trusted inside a TEE (host could fake it). `flare_verify_fdc_data` queries the FDC contract; an attestation provider proves the real-world event and commits it on-chain first; if FDC returns `true`, the TEE authorizes signing.
3. **Flare EVM as settlement** — because Flare is EVM-compatible, the TEE uses standard `viem`/`ethers.js` (compiled to run inside the enclave) to construct swap calldata for Flare DEXs (e.g. SparkDex), sign with the sealed key, and broadcast to Coston2 Testnet (for the hackathon).

**Summary line (as stated):** *"MCP provides the standardized grammar... TEE (Confidential Compute) ensures the AI's strategy and wallet are hidden... Flare (FTSO & FDC) provides the verifiable, manipulation-resistant data that the black box uses to make its trading decisions."*

## 3. The gap — what a "massive upgrade for HyperMove" actually requires beyond this doc

| Gap | Notion PRD state | What HyperMove-in-production already has | What's still missing |
|---|---|---|---|
| **XRPL settlement** | Not mentioned once. Settlement is Flare EVM only via `viem`. | `settleXrplRlusd()` in `npayment-rails.ts` is a **working** XRPL RLUSD settlement path via the T54 x402 facilitator. | Wiring: the confidential-tool tier needs to *use* this rail as its payment/settlement mechanism, not just co-exist with it. |
| **Monetization** | None. The hackathon demo is free — a quant fund "deploys" the agent, no per-call pricing model. | `paywall.ts` has a 3-tier price ladder (`t1_read`/`t2_realtime`/`t3_vector`) with session-bundled billing. | A 4th tier for confidential tool calls, priced above `t3_vector`, settled specifically via XRPL. |
| **Real TEE attestation** | Explicitly Docker + mocked attestation for the 48h hackathon; production SGX only documented. | No attestation primitive exists yet in the gateway. | A real (or at minimum, honestly-staged) attestation tool + gate, following the exact `withAmendmentGate()` / `runHarnessed()` patterns already shipped. |
| **Flare FCC/PMW awareness** | Doc assumes generic Coston2 testnet TEE; doesn't know about the real FCC/PMW rollout (governance vote was scheduled for the same week this doc was written). | `providers/flare.ts`'s FAssets/FDC/FCC methods are already honest `softEmpty` stubs — the exact right posture for a not-yet-live primitive. | A `FEATURE_MCP_FCC_V1` flag + FCC-aware tool set that upgrades from `softEmpty` to live reads the moment FCC ships on Songbird, without ever having fabricated data in between. |
| **Integration with the existing gateway** | Reads as a standalone server ("HyperMove Flare TEE-MCP"), disconnected from the 23+-tool production gateway. | The gateway already has a clean flag-cascade + tool-registration pattern (`getTools()` in `tools.ts`, `platform-flag.ts`'s `v3Flag()`/`subFlag()`). | New tools slot into the same `getTools()` array behind new flags — not a second server. |
| **Enforcement / verification** | None specified beyond "mocked remote attestation endpoint." | `nim-skill`'s `runHarnessed()` is already used in `briefs.ts` to verify a tool's output before it ships. | Reuse the same primitive to gate confidential tool output on a passed attestation check — this *is* the "Confidential MCP" pattern OPAQUE 3.0 and the arXiv Attested Tool-Server Admission paper describe (see `02-autoresearch-findings.md`). |

**Conclusion:** the Notion doc is a legitimate, well-scoped hackathon brief for a 48-hour build. It is not, by itself, a production upgrade plan — it doesn't know about XRPL, doesn't know about monetization, doesn't know about the codebase it would actually need to live in, and is explicit that its TEE is fake. The massive upgrade takes its three real ideas (MCP + TEE + Flare-native verifiable data) and re-implements them as an honest, flag-gated, XRPL-settled addition to the gateway that already exists.
