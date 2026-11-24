# 01 — Build With All Products (2026-10-31)

> Cross-examines today's signals (§1 of `00-tldr.md`, Ripple Swell 2026, RLUSD multi-chain flow, and `fixCleanup3_4_0` countdown) against the 13-product portfolio in [`_brain/product-state.md`](../../../_brain/product-state.md) (refreshed 2026-10-31 09:53 +07). All items below are **build-move proposals**, not shipped code — scheduling and implementation remain Pham's call.

---

## 1. Product Grounding Snapshot (2026-10-31)

| Product | Status | Version | Last Commit | Relevance to Today's Signals |
|---|---|---|---|---|
| **n-payment** | ✅ live | `0.31.0` | Sep 19 (`03021c0`) | **Primary target** — Rule #83 pre-sign cap re-ordering in `src/client.ts` + `@x402/*` `>=2.28.0` dependency bump + multi-chain RLUSD address registry (Ethereum, Base, Robinhood, XRPL) |
| **HyperMove** | ✅ live | `0.1.0` | Oct 25 (`f2defc6`) | C2FO-style B2B invoice factoring agent tool + Robinhood Chain / Bitstamp agent settlement integration via WebMCP |
| **OpenX** | ✅ live | — | Jul 25 (`21ae8f7`) | Institutional trust-signal module citing BNY Mellon custody and OCC Ripple National Trust Bank charter for XRPL-settled bounties |
| **openx-rollover** | ✅ live | `0.1.0` | Sep 26 (`b88931b`) | Cross-chain carry radar: compare Ripple Treasury "24/7 Returns" and C2FO invoice financing against Arbitrum Pendle PT yields |
| **payment-skill** | ✅ live | `2.1.0` | Sep 23 (`ec20580`) | Inherits `n-payment` pre-sign cap fix; add assertion ensuring pre-sign evaluation before transport call |
| **agent-payment** | ✅ live | `3.0.0` | May 11 (`3fa636b`) | Multi-chain RLUSD fee-optimization router (XRPL <$0.001 vs Base $0.01 vs Ethereum $1.50) |
| **test-payment** | ✅ live | `1.0.0` | May 16 (`7bb9c71`) | Demonstration harness for t54 `x402-xrpl` + RLUSD client-side spending limits |
| **OverGuild Page** | ✅ live | `0.0.0` | Aug 24 (`a58572b`) | Vietnamese educational deep-dive on Ripple Swell 2026 institutional wave, OCC Trust Bank charter, and 12M x402 AI transactions |
| OpenX-S | ❌ missing | — | — | Missing at `/Users/phamdat/openx/stellar-openx` |
| Kinetic (signal) | ❌ missing | — | — | Missing at `/Users/phamdat/initia/signal` |
| brain-skill | ❌ missing | — | — | Missing at `/Users/phamdat/openx/brain-skill` |
| openx-builder-skill | ❌ missing | — | — | Missing at `/Users/phamdat/openx/openx-builder-skill` |
| openx-deep-research-analyst | ❌ missing | — | — | Missing at `/Users/phamdat/openx/openx-deep-research-analyst` |

---

## 2. Core Build Proposals

### Build Move 1 (CRITICAL) — `n-payment`: Pre-Sign Spend Cap Reordering & Multi-Chain RLUSD Registry

**Context:**  
The V12 security disclosure (corroborating our Rule #83 and Rule #87 findings) demonstrated that AI agents transacting without client-side pre-sign spend caps are vulnerable to balance-drain attacks. Furthermore, Swell 2026 established RLUSD as a multi-chain standard across XRPL, Ethereum, Base, and Robinhood Chain (`chain=all` $2.6B).

**Specific Actions in `n-payment`:**
1. **Reorder Enforcement in `src/client.ts`:**
   - Current logic (lines 497, 503):
     ```typescript
     // CURRENT VULNERABLE PATTERN: Sign/pay first, check cap later
     const result = await adapter.pay(url, init, response, opts);
     const maxCap = this.config.policy?.maxPerTransaction ?? 100_000_000n;
     if (challengeAmount > maxCap) {
       throw new Error(`Challenge amount ${challengeAmount} exceeds max cap ${maxCap}`);
     }
     ```
   - Target fix:
     ```typescript
     // TARGET ENFORCED PATTERN: Check challenge against cap BEFORE adapter.pay()
     const maxCap = this.config.policy?.maxPerTransaction ?? 100_000_000n;
     if (challengeAmount > maxCap) {
       throw new Error(`Challenge amount ${challengeAmount} exceeds max cap ${maxCap}`);
     }
     if (this.config.policy?.policyEngine) {
       await this.config.policy.policyEngine.evaluatePreSign({ url, amount: challengeAmount, asset });
     }
     const result = await adapter.pay(url, init, response, opts);
     ```
2. **Tighten Dependency Range in `package.json`:**
   - Update `"@x402/core": ">=0.1.0"` → `">=2.28.0"`.
   - Update `"@x402/evm": ">=0.1.0"` → `">=2.28.0"`.
   - Update `"@x402/fetch": ">=0.1.0"` → `">=2.28.0"`.
3. **Multi-Chain RLUSD Registry:**
   - Update `src/tokens/rlusd.ts` with explicit chain routing:
     - XRPL: Issuer `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`, Currency `RLUSD` (hex `524C555344000000000000000000000000000000`).
     - Ethereum Mainnet: Official ERC-20 contract address.
     - Base: Official bridged/native Base address.
     - Robinhood Chain: Native integration mapping.

---

### Build Move 2 — `HyperMove`: C2FO-Style Instant Pay & Robinhood Settlement Tooling

**Context:**  
Ripple's partnership with C2FO proves enterprise appetite for AI/automated working-capital settlement. Suppliers want invoices paid in seconds via RLUSD rather than net-30/60 bank transfers.

**Action Plan:**
- Create a new WebMCP agent tool `hypermove-c2fo-pay`:
  - Input: Invoice ID, Supplier Trustline, Discount APY, Amount (RLUSD).
  - Logic: Verifies invoice metadata via WebMCP bridge, calculates dynamic APR discount, executes atomic settlement via XRPL native payment or XLS-75 delegated sub-key.
- Robinhood Chain Settlement Adapter:
  - Add an execution adapter enabling agents in HyperMove to settle institutional trades across Robinhood Chain and XRPL.

---

### Build Move 3 — `openx-rollover`: Ripple Treasury "24/7 Returns" vs. Arbitrum Pendle PT Carry Radar

**Context:**  
At Swell 2026, Ripple launched "24/7 Returns" for corporate treasury idle cash management. `openx-rollover` currently provides yield intelligence and rollover simulations for Arbitrum DeFi.

**Action Plan:**
- Design a comparison card module:
  - **Option A (DeFi Fixed Yield):** Arbitrum Pendle PT-USDC / PT-USDe (maturities 1M–6M, 5.2%–8.1% APY, smart-contract risk).
  - **Option B (Institutional Tokenized MMF):** Ripple Treasury 24/7 Returns (continuous yield, tokenized money market fund, OCC-chartered trust bank backing, 4.8%–5.1% APY).
  - **Option C (Invoice Factoring):** C2FO Instant Pay on XRPL (short-duration 15–45 day supplier receivables, 8.5%–12.0% annualized discount yield).
- Provide unified APR/APY and risk-adjusted metrics to institutional allocators.

---

### Build Move 4 — `OpenX`: Institutional Compliance Badging

**Context:**  
Enterprise clients transacting on decentralized agent marketplaces demand regulatory certainty.

**Action Plan:**
- Add an "Institutional Grade Settlement" badge to OpenX task listings that support settlement via RLUSD backed by OCC-regulated Ripple National Trust Bank and custody through BNY Mellon.
- Distinguishes regulated stablecoin settlement rails from uncollateralized or algorithmic alternatives.

---

### Build Move 5 — `OverGuild Page`: Vietnamese Educational Synthesis

**Action Plan:**
- Publish a detailed analysis for the Vietnamese developer and Web3 community:
  - Title: *"Ripple Swell 2026: Bước Ngoặt Thể Chế — Robinhood, BNY Mellon, Ngân Hàng Ripple OCC và Kỷ Lục 12 Triệu Giao Dịch AI Agent x402"*.
  - Key sections:
    1. BNY Mellon và Robinhood: Khi định chế tài chính truyền thống chọn XRPL và RLUSD.
    2. Ngân hàng Ripple National Trust Bank được OCC cấp phép: Ý nghĩa đối với thị trường stablecoin.
    3. AI Agent Economy: x402 trên XRPL vượt 12 triệu giao dịch và bài học an ninh bảo mật spend-cap từ V12.
    4. Cập nhật `fixCleanup3_4_0`: 4.5 ngày trước kích hoạt và giải quyết triệt để lỗi mint token 2015.

---

## 3. What Did NOT Change (Explicit Negative Verification)

- **Native Protocol Lending Amendments**: `LendingProtocolV1_1` (19/35) and `SingleAssetVault` (21/35) remain in validator voting; neither has reached majority. Protocol-native lending is NOT live on XRPL Mainnet.
- **Product Repository Code**: `_brain/product-state.md` confirms zero commits landed in `n-payment`, `openx-rollover`, or `payment-skill` since the last session. The Rule #83 and Rule #87 vulnerabilities remain open in current production code.
- **`fixCleanup3_4_0` Status**: Remains in countdown (`enabled: false`), with activation projected for November 4, 2026.
