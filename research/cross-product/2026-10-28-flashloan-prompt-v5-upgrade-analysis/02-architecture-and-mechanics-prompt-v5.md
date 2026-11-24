# Architecture and Mechanics of Flashloan Prompt v5

Prompt v5 transforms the flashloan research agent from a passive, single-block inspector into an active, trigger-first execution sentinel.

---

## 1. Dynamic Run Packet v5 with Verified Defaults

```yaml
mode: trigger_watcher                # trigger_watcher | research | unsigned_simulation | execution_admitted
network: base                        # verified network (base | arbitrum | sui)
asset_pair: WETH/USDC                # canonical anchor pair
use_verified_defaults: true          # if true, auto-binds verified lender, cap, and pools when null

# Execution & Risk Contracts
borrow_asset: "0x4200000000000000000000000000000000000006" # WETH
lender_provider: AAVE_V3
lender_address: "0xa238dd80c259a72e81d7e4664a9801593f98d1c5"
principal_cap_usd: 100000            # Approved session cap ($100k USD / ~42 WETH)
min_profit_usd: 10.0                 # Standard hurdle; relaxes to $0.01 if force_trade requested
force_trade_override: true           # Translates force trade to minimal solvency hurdle

# Watcher Configuration
watch_mode: block_events             # watch thin pool for swaps >= S_min
watch_pool: "0xd0b53d9277642d899df5c87a3966a349a798f224" # Base Uniswap v3 5 bp
s_min_threshold_usd: 50000           # Minimum trigger swap required to open profitable gap
max_watch_duration_sec: 1800         # Active watcher session timeout (30 mins)
```

---

## 2. Closed-Form Sizing Engine Mechanics

When a canonical `Swap` event is detected on the watch pool:
1. Ingest swap volume $T$ (USD) and swap direction.
2. Read pre-trigger active liquidity $L_{\text{thin}}$ and $L_{\text{deep}}$.
3. Compute post-trigger gap:
   $$\Delta_{\text{post}} = \Delta_{\text{rest}} + \frac{T}{D_{\text{thin}}(1\text{bp})}$$
4. If $\Delta_{\text{post}} > \sum \text{fees} + f_{\text{lender}}$, compute optimal back-run:
   $$S^*(T) = \min\left(\text{Cap}, \max\left(0, T \cdot \frac{D_{\text{deep}}}{D_{\text{thin}} + D_{\text{deep}}} \cdot \left(1 - \frac{\sum f}{\Delta_{\text{post}}}\right)\right)\right)$$
5. Formulate candidate calldata and route to simulation engine immediately.

---

## 3. Strict Pre-Execution Governance
* **Solvency Check**: Calldata generation verifies that simulated gross return $\ge S^* \cdot (1 + f_{\text{lender}}) + \text{Gas}$.
* **Harness Verification**: All outputs pass strict schema verification, prefix stability checks, and deterministic pre-save predicates.
