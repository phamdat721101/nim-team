# Build With Current Products — XRPL Standards and Operator Readiness

## Decision

Build the settlement and observability substrate now. Treat lending, sponsorship, and WASM-linked capabilities as versioned experiments until their exact amendment status is independently verified.

| Product | Signal fit | Next deliverable | Guardrail |
|---|---|---|---|
| n-payment | Existing 0.30.1 T54/x402 XRPL surface | `xrpld` 3.3.0 compatibility fixture and quote-proof regression | RLUSD-first; no lending send path |
| HyperMove | Agent-callable payment workflow | MCP version-negotiation test plus `xrpl.settleTask` capability disclosure | Refuse unsupported capability calls |
| OpenX | Agent-marketplace observability | Show XRPL network/version and validated settlement evidence | Do not imply protocol endorsement |
| OpenX-S | Repository unavailable in product snapshot | Retain an XRPL capability contract for later Stellar parity review | No implementation assumption while missing |
| Kinetic | Repository unavailable in product snapshot | Capture standards status as a regime-data input only | No live product task without repository |
| brain-skill | Source reliability | Ingest official amendment and release pages into a dated evidence card | Flag stale or dynamic pages |
| openx-builder-skill | Repository unavailable in product snapshot | Define an XRPL compatibility checklist for a future scaffold | No distribution claim while missing |
| payment-skill | Distribution | Document the 3.3.0 tested-version matrix | Keep secrets and signing policy unchanged |
| agent-payment | Existing agent payment tooling | Keep XRPL settlement capability separate from unsupported lending capability | Preserve signing-policy gates |
| test-payment | Reference integration surface | Add a quote-proof settlement smoke scenario when the client fixture exists | Testnet only; no production credential reuse |
| OpenX deep-research analyst | Repository unavailable in product snapshot | Use this session as an evidence-bound research input when restored | Do not imply a deployed integration |
| OverGuild | Builder education | “Standards PR ≠ mainnet activation” quest lesson | Link primary source and date |
| bd-team | Intelligence operations | Monitor XLS-66/102 PR state and record reversals | Dashboard only after evidence review |

## Highest-value composition

**Evidence-bound XRPL agent settlement:** n-payment produces a T54/x402 quote and signed payment evidence; HyperMove exposes only the capability negotiated with the MCP client; OpenX renders the resulting validated transaction and version metadata. This improves trust without depending on an unactivated lending or WASM feature.

## What not to build

- A production XLS-66 lending product or a credit score that represents itself as mainnet-native.
- A generic “sponsored gas” API based only on an open XLS-102 change.
- Yield, TVL, or market claims sourced from an inaccessible bot-protected page.
