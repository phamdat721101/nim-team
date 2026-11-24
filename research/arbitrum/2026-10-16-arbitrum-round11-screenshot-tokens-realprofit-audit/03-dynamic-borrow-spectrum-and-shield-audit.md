# 03 — Dynamic Borrow Spectrum & Preflight Simulation Shield Audit

### 1. Dynamic Borrow Funding Spectrum

To satisfy the user mandate requiring non-fixed borrow sizing, $\ge 90\%$ allocation, and $\ge \$50.00$ minimum swap values, Round 11 formulated and evaluated a 5-tier dynamic borrow spectrum:

| Tier | Flash Loan Borrow | Allocated Trade Volume | Allocation % | Execution Route | Min Swap Value |
|---|---|---|---|---|---|
| **Tier 1 (Audited)** | **$55.000000 USDC** | **$50.000000 USDC** | **90.91%** | Direct & Cross-Pair Swaps (`rAAPL`, `GMX`, `PEAR`) | **$50.00** |
| **Tier 2** | $110.000000 USDC | $100.000000 USDC | 90.91% | 2x $50.00 multi-split legs across `token.png` | $50.00 |
| **Tier 3** | $220.000000 USDC | $200.000000 USDC | 90.91% | 4x $50.00 basket across `rAAPL`, `GMX`, `PEAR`, `NST` | $50.00 |
| **Tier 4** | $1,100.000000 USDC | $1,000.000000 USDC | 90.91% | 20x $50.00 tranche basket | $50.00 |
| **Tier 5** | $105,000.000000 USDC | $94,500.000000 USDC | 90.00% | Institutional tranche across non-USDC pools | $47,250.00 |

Every tier maintains an allocation percentage $\ge 90.00\%$ and ensures that every individual leg satisfies the $\ge \$50.00$ value threshold.

---

### 2. The Real-Profit Invariant & Zero-Buffer Policy

The user explicitly established:
> *"expect is having trade , no matter how much profit but must be > 0$ as net profit after pay for all cost such as AMM fee, slippage"*

Under this invariant, the following policies were implemented:
1. **Zero Operator Buffer Subsidy**:
   - `initExecUsdc = 0 USDC`.
   - The executor contract must be 100% self-funding from the flash loan and swaps alone.
2. **Strict Minimum Profit**:
   - `minProfit = 1 wei` (0.000001 USDC).
   - Any execution that returns less than `assets + minProfit` will revert in `_handleTriangular` or `_handleMultiSplitPair`.

---

### 3. Preflight Simulation Shield Execution

Before any transaction is submitted to the Arbitrum sequencer, the Preflight Simulation Shield executes `publicClient.simulateContract` against the live Arbitrum One state:

```typescript
const triangularParams = {
  flashToken: ROUND_11_CONFIG.tokens.USDC,
  flashAmount: parseUnits('55', 6), // 55.00 USDC
  minProfit: 1n,                    // Strictly > $0 net profit
  hops: [
    { tokenIn: USDC, tokenOut: rAAPL, venue: 2, fee: 500, amountIn: parseUnits('50', 6) },
    { tokenIn: rAAPL, tokenOut: USDC, venue: 2, fee: 500, amountIn: 0n }
  ]
};
```

#### Simulation Result
- **RPC Status**: Contract reverted as predicted with `InsufficientProfit(0, 1)`.
- **Reason**: Swapping $50.00 USDC through `rAAPL / USDC (5 bps)` returns $49.901102 USDC (-$0.098898 deficit). Ending contract balance was $54.901102 USDC, which is less than the $55.000001 USDC required.
- **Shield Action**: **INTERCEPTED OFF-CHAIN**. No transaction broadcast was dispatched.
- **Capital Outcome**:
  - Initial Operator USDC: `0.803203 USDC`
  - Final Operator USDC: `0.803203 USDC`
  - **Capital Impairment: $0.000000 (100% Preserved)**
  - **Capital Loss Avoided: $0.098898 USDC** (which would have been lost if forced with a buffer).

---

### 4. Comparison of Execution Modes

```mermaid
flowchart TD
    A["Candidate Trade ($50 on rAAPL)"] --> B{"Preflight Simulation Shield"}
    B -->|"Net Return < $50 (Deficit -$0.098)"| C["Simulation Reverts (InsufficientProfit)"]
    C --> D["Preflight Shield Intercepts Off-Chain"]
    D --> E["Zero Broadcast Dispatched"]
    E --> F["100% Operator Capital Preserved (0.803203 USDC)"]

    B -.->|"Antipattern (Round 10: Prefund 0.50 Buffer)"| G["Forced On-Chain Broadcast"]
    G --> H["AMM Takes $0.36 LP Fee Toll"]
    H --> I["Buffer Drained to Repay Morpho"]
    I --> J["Operator Net Loss (-$0.36 USD)"]
```
