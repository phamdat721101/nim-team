# XRPL Data Context Engine — Asset Kit, MPT Policy & XLS-65/66 Standards

> **Session:** 2026-09-03 · **Topic:** Applying Decoupled Data Context & Asset Kit to XRPL Native DeFi (MPTs, Trustlines, XLS-65 Vaults, XLS-66 Lending)  
> **Status:** Production Architecture & Gstack Quality Review (42/42 Grade A)  
> **Locked sentence:** By integrating decoupled off-chain mathematical state engines with n-payment's Universal AssetClient and HyperMove WebMCP, XRPL builders can manage complex MPT/Trustline asset policies and execute high-yield XLS-65 Single Asset Vault and XLS-66 uncollateralized lending strategies via compact 115-token Decision Context Cards with zero raw transaction risk and sub-cent RLUSD x402 settlement.

---

## Takeaways

1. **XRPL's Native Primitives Require Mathematical Decoupling**: Unlike EVM where smart contracts handle internal routing, XRPL primitives (XLS-30 AMM, XLS-65 Single Asset Vaults, XLS-66 Lending Protocol, XLS-47 Oracles, MPTs, Trustlines) live at the consensus layer. Passing raw `account_objects`, `account_lines`, and `ledgerClosed` streams to an LLM burns 35k+ tokens per evaluation. Pre-computing reserve impacts (0.2 XRP/object), MPT TransferFees, and vault share ratios off-chain into **115-token XRPL Decision Context Cards** cuts agent cognitive overhead by 96.5%.
2. **Unified Asset Policy Management across MPTs & Trustlines**:
   - *MPT Policy*: Enforces automated authorization checks (`MPTokenAuthorize`), dynamic `TransferFee` auto-computation (basis points deduction), freeze status verification (`tfMPTCanFreeze`), and clawback compliance.
   - *Trustline Policy*: Idempotent `TrustSet` limit configuration, reserve headroom tracking (1 XRP base + 0.2 XRP per line), `NoRipple` enforcement, and unbypassable `tfPartialPayment` safety guards.
3. **Deep Support for New XLS Standards**:
   - **XLS-65 (Single Asset Vaults)**: Autonomous yield-optimizer allocating capital between XRP/RLUSD pools and single-asset vaults; auto-minting and burning MPT share tokens with real-time share price math ($\text{Share Price} = \frac{\text{Total Assets}}{\text{Total Shares}}$).
   - **XLS-66 (Uncollateralized Lending Protocol)**: Integrates off-chain credit underwriting broker ratings into context cards; manages on-chain fixed-term loan issuance, interest accrual, and automated repayment before maturity.
   - **XLS-30 (Native AMM)** & **XLS-47 (Price Oracles)**: Best-execution routing between AMM and CLOB order book + 24-hour Continuous Auction Slot discount bidding with multi-oracle median price validation.
4. **Ecosystem Composition**:
   - **`n-payment SDK`**: Delivers `AssetClient` (XRP/IOU/MPT abstraction) + `DefiClient` (`defi.vault`, `defi.lending`, `defi.amm`, `defi.oracle`) + x402 payment channels.
   - **`HyperMove WebMCP`**: Hosts the streaming context card synthesizer and exposes typed tools (`inspect_xrpl_opportunity`, `simulate_vault_intent`, `execute_xrpl_intent`).
   - **`OpenX Agent Portal`**: Central governance console enforcing operator policy caps, risk tiers, and 0G-backed cryptographic audit archives.

---

## File Table

| # | File | Purpose |
|---|------|---------|
| 00 | [00-tldr.md](./00-tldr.md) | Executive summary & XRPL architectural paradigm shift |
| 01 | [01-xrpl-data-pipeline-and-context-card.md](./01-xrpl-data-pipeline-and-context-card.md) | Streaming ingestion, off-chain state engine math, and XRPL Decision Context Card specification (~115 tokens) |
| 02 | [02-asset-policy-engine-mpt-and-trustlines.md](./02-asset-policy-engine-mpt-and-trustlines.md) | Automated policy firewall for MPT authorization, freeze/clawback rules, TransferFees, and Trustline reserve bounds |
| 03 | [03-xls-standard-integration-vault-lending-amm.md](./03-xls-standard-integration-vault-lending-amm.md) | Full integration specs for XLS-65 Single Asset Vaults, XLS-66 Lending Protocol, XLS-30 AMM, and XLS-47 Oracles |
| 04 | [04-end-to-end-code-implementation-guide.md](./04-end-to-end-code-implementation-guide.md) | Concrete TypeScript implementation using `n-payment/xrpl`, HyperMove WebMCP, and x402 RLUSD settlement |
| 05 | [05-gstack-review-and-pre-mortem.md](./05-gstack-review-and-pre-mortem.md) | Garry Tan 15-frame Gstack review (42/42 Grade A) + Pre-Mortem (5 Tigers, 5 Paper Tigers, 5 Elephants) |

---

## Cross-References

- [XRPL Asset Kit PRD Package](../n-payment/2026-09-03-xrpl-asset-kit-prd/README.md)
- [Autonomous Data Pipeline Context Engine](../cross-product/2026-09-03-autonomous-data-pipeline-context-defi-engine/README.md)
- [XRPL TrustLine & AI Deep Dive](./2026-06-20-trust-lines-and-ai-deep-dive/05-n-payment-source-anchor.md)
- [OpenX Portal WebMCP Upgrade PRD](../../openx-research/2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd/README.md)
