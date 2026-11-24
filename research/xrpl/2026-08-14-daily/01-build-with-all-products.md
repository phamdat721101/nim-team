# Cross-product build brainstorm — XRPL research (2026-08-14)

> **Session context:** Daily XRPL research briefing (v4.37, Aug 14, 2026) — a disciplined sustained-day.
> **Key inputs:** Coreum XRPL bridge exploit exact quantification (198,715.88 XRP → Tornado Cash → FBI alerted, bridge halted), `fixCleanup3_3_0` vote-watch (8/35, no movement), XRPL Lending Protocol credit-at-protocol-layer thesis + Ripple Mint, XRP $1.01 floor with whale accumulation.

## 12-Product Build Matrix

| Product | Role | Today's XRPL Research Integration Move | Target Sprint / Status |
|---|---|---|---|
| **n-payment SDK** | Payment rail | **K7 Relayer Audit (elevated):** Harden `src/xrpl/` relayer deposit-verification on BOTH ingress (self-payment spoofing) AND egress (withdrawal/laundering-pattern detection per Coreum exact figure). **K1:** Expose `asset: 'XRP' \| 'RLUSD'` in x402 handler. | Sep 2026 Sprint (v0.27.0) |
| **HyperMove** | Agent iOS | Position WebMCP paid endpoints alongside x402 identity; fold Ripple's agentic-transactions vertical + AI Starter Kit into the enterprise story. | Active / hypermove.dev |
| **OpenX** | Agent App Store | Support RLUSD settlement alongside x402 USDC for AI agent marketplace services. | OpenX v2 |
| **xrpl-builder** | MCP SDK | **K1 Amendment Monitor Tool:** `xrpl_amendment_status` returning live `fixCleanup3_3_0` vote count & UNL status. | PRD in progress |
| **nim-skill** | Agent Harness | Use `nim-enforcer` to verify cross-chain deposit proofs (guard against Coreum-style self-payment spoofing) before triggering agent payouts. | v0.9.0 Live |
| **payment-skill** | Agent Skill | Expose `npx payment-skill pay --chain xrpl --asset RLUSD` CLI for autonomous agents. | npm package |
| **brain-skill** | KB Ingest | Ingest the Coreum bridge post-mortem + Rule #47 laundering-path facts + `xrpld v3.3.0` release notes into KB. | KB active |
| **OpenX-S** | Stellar Fork | Benchmark OpenX-S budget escrow against XRPL XLS-65 Single Asset Vault primitives. | R&D |
| **Kinetic** | Prediction dApp | Expose XRP volatility prediction cards reflecting the $1.00 floor + ETF-divergence signal, settled via RLUSD. | Somnia native |
| **xrpl-cli-ng** | CLI Fork | Add `xrpl-cli-ng amendment check fixCleanup3_3_0` CLI utility command. | 270-commit fork |
| **openx-builder-skill** | Builder Skill | Auto-generate WebMCP wrappers for XRPL smart contracts (Hooks / AMM v2). | MIT skill |
| **Creditcoin / Spacecoin** | DePIN Rail | Cross-rail settlement bridge connecting DePIN telemetry to XRPL RLUSD micro-payments; apply K7 relayer-verification lessons to Spacecoin bridge. | DePIN research |

## 5 KILLER Cross-Product Compositions

### K7 (elevated): n-payment Relayer Deposit-Verification Audit — Ingress + Egress (Coreum exact-figure acceptance test)
- **Concept:** Automated unit/integration tests in `payment/n-payment/src/xrpl/` that (a) reject attacker self-payments as inbound deposits (ingress) and (b) flag withdrawal/laundering-pattern flows to mixing services (egress), using the Coreum figures (198,715.88 XRP, Tornado Cash) as the benchmark case.
- **Value:** Directly immunizes n-payment's 27-chain rail against the exact relayer flaw + adds a sanctions/laundering detection dimension that positions the SDK for enterprise + law-enforcement-adjacent compliance.
- **Effort / Impact:** ~5h effort; **+$6K-9K weighted security & trust value** (elevated vs yesterday due to the FBI/regulatory angle now in scope).

### K1: `fixCleanup3_3_0` Vote Tracking & Vault Readiness in n-payment + xrpl-builder
- **Concept:** Live JSON-RPC `feature` POST check (`xrpl_amendment_status`) tracking `fixCleanup3_3_0` toward the 80% (29/35) threshold; only enable XLS-65 Single Asset Vaults when 100% active.
- **Value:** Prevents premature production Lending/Vault deployments; gives a monitorable mainnet-readiness gate.
- **Effort / Impact:** ~3h; **+$4K-6K weighted pipeline value.**

### K8: Mastercard "Compliance Passport" + Ripple Agentic-Transactions Story for HyperMove Identity
- **Concept:** Reframe HyperMove's `.well-known/mcp.json` paid endpoints with x402 Verifiable Intent identity headers, tying into Ripple's AI Starter Kit + `xrpl.org/docs/agents/agentic-transactions` as the sanctioned vertical.
- **Value:** Turnkey enterprise "compliance passport" for AI-agent commerce on XRPL & EVM rails.
- **Effort / Impact:** ~3h; **+$3K-5K weighted enterprise positioning.**

### K9 (+1 NEW): Ripple Mint / XLS-65 Working-Capital Narrative for OpenX + n-payment Treasury
- **Concept:** Position n-payment's RLUSD treasury + on-chain x402 settlement against Ripple Mint's institutional working-capital thesis; ready the collateralized-borrowing surface for when XLS-65/66 vaults activate.
- **Value:** Early positioning in the protocol-credit layer before the amendment activates — first-mover developer narrative.
- **Effort / Impact:** ~2h doc + design; **+$3K-4K weighted ecosystem value.**

### K5: Vietnamese Builder Content — "Getting Your Agent Paid Securely: XRPL Bridge Lessons"
- **Concept:** Substack in Vietnamese on Ripple's agentic-transactions vertical + the Coreum relayer flaw — "how to build an agent that accepts/pays securely on XRPL" using n-payment's K7-hardened rail.
- **Value:** Tequ playbook native-language content, rides the Ripple AI Starter Kit + security drama news cycle.
- **Effort / Impact:** ~2h; **+$2K-3K weighted ecosystem value.**

## Day-1 Execution Summary

1. **n-payment (`src/xrpl/`):** Expand K7 relayer test suite with egress withdrawal/laundering-pattern detection (Coreum 198,715.88 XRP case).
2. **xrpl-builder:** Implement `xrpl_amendment_status` tool for `fixCleanup3_3_0` live vote count.
3. **KB / nim-skill:** Ingest the Coreum post-mortem + Rule #47 laundering-path facts; add a nim-guard rule to reject cross-chain deposit proofs that pattern-match self-payment/mixing.