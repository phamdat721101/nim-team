# Cross-product build brainstorm — XRPL research (2026-08-13)

> **Session context:** Daily XRPL research briefing (v4.36, Aug 13, 2026).
> **Key inputs:** `fixCleanup3_3_0` voting on `xrpld v3.3.0` (Ripple YES vote, 8/35 dUNL), Coreum bridge relayer flaw analysis (~200K XRP), Mastercard "compliance passport" x402 framing, NYU Abu Dhabi UBRI extension, and XRP $1.01 floor whale accumulation (+380M XRP).

## 12-Product Build Matrix

| Product | Role | Today's XRPL Research Integration Move | Target Sprint / Status |
|---|---|---|---|
| **n-payment SDK** | Payment rail | **K7 Relayer Audit:** Harden `src/xrpl/` relayer deposit-verification against self-payment spoofing (Coreum flaw). **K1 Asset Choice:** Expose `asset: 'XRP' \| 'RLUSD'` in x402 payment handler. | Sep 2026 Sprint (v0.27.0) |
| **HyperMove** | Agent iOS | **K8 Compliance Passport:** Position WebMCP paid endpoints alongside Mastercard x402 Verifiable Intent identity headers. | Active / hypermove.dev |
| **OpenX** | Agent App Store | **RLUSD Market Rail:** Support RLUSD settlement alongside x402 USDC for AI agent marketplace services. | OpenX v2 |
| **xrpl-builder** | MCP SDK | **K1 Amendment Monitor Tool:** Add `xrpl_amendment_status` MCP tool returning live `fixCleanup3_3_0` vote count & UNL status. | PRD in progress |
| **nim-skill** | Agent Harness | **Verify Gate for Relayers:** Use `nim-enforcer` to verify cross-chain deposit proofs before triggering agent payouts. | v0.9.0 Live |
| **payment-skill** | Agent Skill | Expose `npx payment-skill pay --chain xrpl --asset RLUSD` CLI for autonomous agents. | npm package |
| **brain-skill** | KB Ingest | Ingest `xrpld v3.3.0` release notes & XLS-65/66 documentation into agent knowledge base. | KB active |
| **OpenX-S** | Stellar Fork | Benchmark OpenX-S budget escrow against XRPL XLS-65 Single Asset Vault primitives. | R&D |
| **Kinetic** | Prediction dApp | Expose XRP price volatility prediction cards settled via RLUSD. | Somnia native |
| **xrpl-cli-ng** | CLI Fork | Add `xrpl-cli-ng amendment check fixCleanup3_3_0` CLI utility command. | 270-commit fork |
| **openx-builder-skill** | Builder Skill | Auto-generate WebMCP wrappers for XRPL smart contracts (Hooks / AMM v2). | MIT skill |
| **Creditcoin / Spacecoin** | DePIN Rail | Cross-rail settlement bridge connecting DePIN telemetry to XRPL RLUSD micro-payments. | DePIN research |

## 5 KILLER Cross-Product Compositions

### K1: `fixCleanup3_3_0` Vote Tracking & Vault Readiness in n-payment + xrpl-builder
- **Concept:** Implement a live JSON-RPC `feature` POST check in `xrpl-builder` (`xrpl_amendment_status`) to track the progress of `fixCleanup3_3_0` toward the 29/35 (80%) threshold.
- **Value:** Ensures n-payment only enables production XLS-65 Single Asset Vaults once the protocol amendment is 100% mainnet-active, avoiding premature deployment.
- **Effort / Impact:** ~3h effort; +$4K-6K weighted pipeline value.

### K7: n-payment Relayer Deposit-Verification Audit (Coreum Flaw Acceptance Test)
- **Concept:** Write automated unit & integration tests in `payment/n-payment/src/xrpl/` verifying that inbound deposit listeners distinguish self-payments from valid cross-chain deposits.
- **Value:** Directly immunizes n-payment's 27-chain rail against the relayer logic flaw that compromised Coreum's XRPL bridge (~200K XRP loss).
- **Effort / Impact:** ~4h effort; +$5K-8K weighted security & trust value.

### K8: Mastercard "Compliance Passport" Narrative for HyperMove x402 Identity
- **Concept:** Reframe HyperMove's `.well-known/mcp.json` paid agent endpoints to incorporate Mastercard Verifiable Intent compliant identity headers.
- **Value:** Gives enterprise customers a turnkey "compliance passport" for AI agent commerce on XRPL & EVM rails.
- **Effort / Impact:** ~3h documentation & header design; +$3K-5K weighted enterprise positioning.

### K3: Native XRP vs RLUSD Dual-Asset Routing in n-payment x402 Adapter
- **Concept:** Update `fetchWithPayment()` on XRPL to support automatic fallback between native XRP (deterministic low-fee finality for micro-queries <$0.10) and RLUSD (stable value for larger tasks).
- **Value:** Aligns with on-chain agent transaction data showing high-frequency machine queries rotating toward native XRP while treasury balances stay in RLUSD.
- **Effort / Impact:** ~4h code update; +$3K-5K weighted EV.

### K5: Vietnamese Builder Content — "How fixCleanup3_3_0 Prepares XRPL for On-Chain Credit"
- **Concept:** Publish a deep-dive Substack tutorial in Vietnamese explaining `xrpld v3.3.0`, `fixCleanup3_3_0`, and how Single Asset Vaults (XLS-65) enable credit infrastructure without smart contract complexity.
- **Value:** Continues the Tequ playbook of shipping native-language developer content to build APAC DevRel leadership.
- **Effort / Impact:** ~2h writing; +$2K-3K weighted ecosystem value.

## Day-1 Execution Summary

1. **n-payment (`src/xrpl/`):** Add unit test suite testing relayer deposit-verification edge cases (self-payment guard).
2. **xrpl-builder:** Implement `xrpl_amendment_status` tool to check `fixCleanup3_3_0` status via public JSON-RPC.
3. **Substack:** Outline Vietnamese guide on `xrpld v3.3.0` & XRPL credit infrastructure.
