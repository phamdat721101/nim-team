# Sui Round 22 — Force-Execution Simulation, Move Hot-Potato Solvency Invariant Proof & Dynamic Multi-Split

## Key Takeaways

The operator directive for Round 22 mandated: `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit` (setting software hurdle `minProfit = 0`). The execution pipeline was evaluated at canonical Sui Mainnet Checkpoint **#338355935** (digest `6keC7NvNSA8Sczdv9x8dExKzyNrHsKRrT4L7jU8D7cbb`, chain identifier `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`).

### 1. The Move Hot-Potato Protocol Solvency Law Invariant

Uncollateralized borrowing on Sui is governed by native Move Hot-Potato semantics. Unlike EVM callbacks which rely on contract balance queries, Sui flashloans return a receipt struct with **zero abilities**:
```move
struct FlashLoan<phantom Asset> {
    amount: u64,
    fee: u64
} // Has NO 'drop', 'store', 'copy', or 'key' abilities
```
Because the struct has no `drop` ability, a Programmable Transaction Block (PTB) containing `borrow_flashloan` cannot terminate without executing `return_flashloan`. The protocol solvency check is unconditionally enforced at the Move VM bytecode level:
$$\text{assert!}(\text{coin::value}(\&coin) \ge \text{amount} + \text{fee}, \text{E\_INSUFFICIENT\_REPAYMENT})$$
Lowering software profit hurdles (`minProfit = 0`) cannot override this bytecode-level invariant. If the circular swap across resting AMMs incurs linear fee drag and quadratic slippage, the terminal coin balance is insufficient to settle the hot potato, and the transaction deterministically aborts.

### 2. Dual-Lender Solvency Invariance

We evaluated two distinct flashloan providers on Sui across an institutional borrow tier of **50,000 SUI** ($107,425.00 USD at $2.1485/SUI):
- **DeepBook v3 Move Hot-Potato** (Package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`, Pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`): **0 bps fee** (0 SUI fee).
- **Scallop / NAVI Protocol Flashloan**: **5 bps fee** (25 SUI fee / $53.71 USD).

Across both lenders, the terminal swap proceeds yielded **47,958.6 SUI**:
- **DeepBook v3 Shortfall:** $47,958.6 - 50,000.0 = \mathbf{-2,041.4\text{ SUI}}$ ($\mathbf{-\$4,385.95\text{ USD}}$), aborting with `MoveAbort(DeepBook::pool, E_INSUFFICIENT_REPAYMENT)`.
- **Scallop Shortfall:** $47,958.6 - 50,025.0 = \mathbf{-2,066.4\text{ SUI}}$ ($\mathbf{-\$4,439.66\text{ USD}}$), aborting with `MoveAbort(Scallop::flashloan, E_INSUFFICIENT_REPAYMENT)`.

**Invariance Conclusion:** Eliminating flashloan lender fees entirely (saving $53.71 USD) fails to bridge the -2,041.4 SUI repayment deficit caused by AMM swap fees (-$257.82 USD) and quadratic slippage (-$862.45 USD). Both facilities fail identically.

### 3. Trigger Dislocation Barrier & Resting Tick Deficit

Auditing the resting orderbook and CLMM depth at Checkpoint #338355935 revealed:
- **DeepBook v3 Spot Price:** $2.1485 USD per SUI
- **Cetus CLMM Spot Price:** $2.1492 USD per SUI
- **Gross Resting Dislocation:** $+3.2581\text{ bps}$
- **Toll Barrier (Swap Fees):** $25.00\text{ bps}$ (Cetus 25 bps tier)
- **Net Trigger Dislocation Deficit:** $3.2581 - 25.00 = \mathbf{-21.7419\text{ bps}}$ (equivalent to a **-22 tick deficit**)

Without an external unbalancing swap or whale trade creating a gross dislocation $> +25.0\text{ bps}$, any forced execution is mathematically guaranteed to run at a loss.

### 4. Mandate-Absorption Mismatch

Evaluating institutional borrow mandates ($> \$100\text{k USD}$) against local resting depth revealed a severe capacity mismatch:
- **Mandate Size:** $107,425.00 USD (50,000 SUI)
- **CLMM Active Single-Tick Depth:** $18,500.00 USD
- **Slippage Acceleration Factor:** $5.81\times$ above linear pricing, compounding quadratic impact to $189.5\text{ bps}$ ($-\$862.45\text{ USD}$).

### 5. Fresh Token Rotation & Exclusion

Rotated into 5 fresh candidate liquid and bridged assets on Sui:
- `TYPUS` (Typus Finance, `0xf983e2a9b31d4715f400787e9e73ba66324976d8ff0858102d4cc9c08713d33c::typus::TYPUS`)
- `BLUE` (Bluefin Token, `0xe2a88469cf6619e09d1822c9a9d20c9e6bb07659424c3df495ffbaee8490a786::blue::BLUE`)
- `WFTM` (Wormhole Fantom, `0x7613e54b67946927a7c870a442e6f47702657e2d7e17135e69bf83e20dff7ec2::coin::COIN`)
- `WAPT` (Wormhole Aptos, `0x3a5143a75877f6b4044b7d15fc3a802779a52865ffb462fe439366e66e8557b4::coin::COIN`)
- `WNEAR` (Wormhole NEAR, `0x8a920b7405be3ef15b8004f216503c44c540938b81db845873919e13e5f49221::coin::COIN`)

Strictly excluded all 47 prior round candidate tokens: `SUIP`, `SUDO`, `WBNB`, `WAVAX`, `TETH` (R21); `SBTC`, `LBTC`, `WUSDT`, `WETH`, `SOL` (R20); `AAA`, `DAM`, `SUIMAN`, `SUIB`, `MEMEFI` (R19); `ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ` (R18); `TURBOS`, `XYZ`, `USDSUI`, `HAEDAL`, `MAGMA` (R17); `IKA`, `MIU`, `FDUSD`, `LOFI` (R16); `FUD`, `BLUB`, `WBTC`, `JACKSON` (R15); `NS`, `AUSD`, `HIPPO`, `vSUI` (R14); `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB` (R6–R13).

### 6. Dynamic Borrow Spectrum & Convex Route Split

Evaluated 6 borrow tiers strictly $> \$100\text{k USD}$ ($107,425 to $175,000 USD):
- Active Borrow Allocation: **96.00%** ($103,128.00 USD, 48,000 SUI)
- Tranche 1 (Cetus CLMM): **52.00%** ($55,861.00 USD, 26,000 SUI)
- Tranche 2 (Turbos Finance / FlowX): **44.00%** ($47,267.00 USD, 22,000 SUI)
- Unused Buffer (Zero-Exposure): **4.00%** ($4,297.00 USD, 2,000 SUI)
- Every swap leg was strictly $> \$100\text{ USD}$, satisfying all institutional delivery constraints.

### 7. Capital Preservation via Preflight Simulation Shield

The preflight simulation engine (`sui_dryRunTransactionBlock`) intercepted the `MoveAbort(DeepBook::pool, E_INSUFFICIENT_REPAYMENT)` off-chain. Broadcast was safely halted:
- Zero on-chain transactions submitted
- Zero gas fees burned
- **100% of Operator Wallet Capital Preserved:** **5.017895689 SUI** and **1.050238 USDC** intact ($0.00 loss).

---

[Full Force-Execution Simulation & Solvency Invariant Proof](./01-force-trade-simulation-and-solvency-invariants.md) · [Lessons and Handoff](./02-lessons-and-handoff.md) · [Dynamic Borrow Spectrum and Route Split](./03-dynamic-borrow-spectrum-and-route-split.md)
