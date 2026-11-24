# Dynamic Borrow Spectrum & Convex Route Split Execution

## 1. Six-Tier Dynamic Borrow Spectrum (> $100k USD)

In accordance with institutional execution criteria, borrow sizing was evaluated across 6 non-fixed funding tiers strictly greater than **$100,000.00 USD**:

| Tier | Asset | Borrow Principal | Notional USD ($2.1485/SUI) | Active Allocation (96%) | Tranche 1 (52%) | Tranche 2 (44%) | Unused (4%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Tier 1** | **SUI** | 50,000 SUI | **$107,425.00** | $103,128.00 | $55,861.00 | $47,267.00 | $4,297.00 |
| **Tier 2** | **SUI** | 65,000 SUI | **$139,652.50** | $134,066.40 | $72,619.30 | $61,447.10 | $5,586.10 |
| **Tier 3** | **SUI** | 80,000 SUI | **$171,880.00** | $165,004.80 | $89,377.60 | $75,627.20 | $6,875.20 |
| **Tier 4** | **USDC** | 110,000 USDC | **$110,000.00** | $105,600.00 | $57,200.00 | $48,400.00 | $4,400.00 |
| **Tier 5** | **USDC** | 140,000 USDC | **$140,000.00** | $134,400.00 | $72,800.00 | $61,600.00 | $5,600.00 |
| **Tier 6** | **USDC** | 175,000 USDC | **$175,000.00** | $168,000.00 | $91,000.00 | $77,000.00 | $7,000.00 |

### Compliance Audit Against Core Constraints

1. **Institutional Sizing Floor:** Every tier is strictly $> \$100,000.00\text{ USD}$ (minimum: $107,425.00 USD; maximum: $175,000.00 USD).
2. **Total Capital Deployment:** The active allocation is **$96.00\%$**, strictly satisfying the $> 95\%$ deployment rule.
3. **Convex Split Balance:** Tranche 1 is **$52.00\%$** and Tranche 2 is **$44.00\%$**, both strictly satisfying the $\ge 18\%$ balance requirement.
4. **Individual Swap Floor:** Every individual swap leg across all 6 tiers ranges between $\$47,267.00$ and $\$91,000.00\text{ USD}$, orders of magnitude above the $\$100.00\text{ USD}$ micro-swap prohibition floor.

---

## 2. Convex Route Split Architecture

The Convex Route Split strategy minimizes slippage by partitioning borrow volume into two parallel execution branches across independent AMM liquidity venues:

```mermaid
flowchart TD
    A["DeepBook v3 Flashloan Vault (50,000 SUI / $107,425 USD)"] --> B["Active Allocation: 96% (48,000 SUI / $103,128 USD)"]
    A --> C["Unused Buffer: 4% (2,000 SUI / $4,297 USD)"]

    B --> D["Tranche 1: 52% (26,000 SUI / $55,861 USD)"]
    B --> E["Tranche 2: 44% (22,000 SUI / $47,267 USD)"]

    D --> F["Cetus CLMM (SUI/USDC 25 bps)"]
    E --> G["Turbos Finance / FlowX (SUI/USDC 30 bps)"]

    F --> H["Terminal Balance Aggregation: 47,958.60 SUI"]
    G --> H
    C --> H

    H --> I{"Move Solvency Check: B_term >= 50,000 SUI?"}
    I -- "Deficit: -2,041.40 SUI" --> J["MoveAbort: E_INSUFFICIENT_REPAYMENT (0x1)"]
    I -- "Solvent" --> K["PTB Success & Settlement"]
```

### Routing Pathways Evaluated

1. **Direct Dual-Pool Split (SUI/USDC):**
   - Tranche 1: Cetus CLMM (`0xc8d7a1503dc50997e003123c32e148638b5030ea2fd6433324625f54917034b0`)
   - Tranche 2: Turbos Finance (`0x5eb2dfcdd013849ae4e0014ff868e3c78c5d8a4f76d60a12540d519735e5b8d9`)
2. **Triangular Cross-Pair Cycles (Fresh Asset Hubs):**
   - Route A: `USDC -> TYPUS -> SUI -> USDC`
   - Route B: `USDC -> BLUE -> SUI -> USDC`
   - Route C: `USDC -> WFTM -> SUI -> USDC`
   - Route D: `USDC -> WAPT -> SUI -> USDC`
   - Route E: `USDC -> WNEAR -> SUI -> USDC`

In all triangular permutations, adding extra swap hops compounded the linear fee toll ($25\text{ bps} \times 3 = 75\text{ bps}$ cumulative toll), widening the trigger deficit to over **-70 bps** and producing even steeper repayment shortfalls.
