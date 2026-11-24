# Round 32 Sui Mainnet Flash Loan: Level-2 Liquid Scan, Graph Memory Self-Improvement & > $10 Hurdle Hard-Stop Audit

**Date:** 2026-10-20  
**Chain:** Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Operator Address:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/address/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)  
**Checkpoint Sequence:** [`#336097408`](https://suiscan.xyz/mainnet/tx/9Q5B9vts2MHANX8iPGB4Mr3ercvCdjsyqwaaRHceJkj8)  
**Checkpoint Digest:** `9Q5B9vts2MHANX8iPGB4Mr3ercvCdjsyqwaaRHceJkj8`  
**Execution Enforcer Decision:** **`BLOCKED_BY_PROFIT_HURDLE_GATE`** (Broadcast safely aborted)  
**Enforcer Rule Applied:** [`enforce-profit-hurdle-hard-stop-20261020`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl)  
**Flashloan Facility Audited:** DeepBook v3 (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) — 0.00% fee  
**Evaluated Borrow Tiers:** 50,000 to 70,000 SUI ($112,500 to $157,500 USD > $100k mandate)  
**Fresh Qualified Assets:** `NS` (`0x514549...`) + `SUDENG` (`0x899312...`) strictly excluding Round 31 (`BUCK`, `NAVX`), Round 30 (`DEEP`, `CERT`), Round 27 (`US`, `flSUI`), Round 29 (`LINK`, `AAVE`), and Round 26 (`FLX`, `TETH`)  
**Topology:** 2 corridors $\times$ 2 swaps = 4 swaps total (strictly $< 10$ swaps mandate)  
**Operator Target Profit Hurdle:** $> \$10.00$ USD  
**Simulated Gross Profit:** `+296,275 MIST` ($\approx \$0.000667$ USD)  
**Wallet Capital Preserved:** 100% of operator balance (`17,007,788 MIST`) preserved; zero gas burned on failed or sub-hurdle transactions  

---

## 1. Context & Graph Memory Self-Improvement

In Round 31, the operator correctly identified an execution-bias error:
> *"why hit the trade when profit is less than 10$"*

In Round 31, the agent broadcasted a live mainnet transaction capturing `+614,939 MIST` (~$0.0014 USD) despite an explicit instruction requiring `must be > 10$`.

Under `nim-skill` (`nim-enforcer` + `nim-memory`), the agent recalled prior lessons via BM25 over `.nim/{agent-support-log.md,lessons.jsonl}`:
1. [`sui-r25-min-swap-size-shield-20261019`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl): Deploying $\ge \$1,000$ USD or $95\%$ borrow funding into resting CLMM pools exhausts active tick depth and aborts flash loan repayment.
2. [`sui-r26-ten-dollar-hurdle-gas-budget-20261019`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl): Resting CLMM profit is mathematically bounded by $\frac{D_{\text{eff}} (\Delta P)^2}{2} \approx \$0.0001\text{--}\$0.001$ USD.
3. [`enforce-profit-hurdle-hard-stop-20261020`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl): When the operator sets an explicit profit floor (e.g., $> \$10$), the preflight enforcer **MUST treat it as a hard block gate**. If on-chain market depth only yields sub-threshold profit, the agent must abort broadcast, preserve gas, and report the empirical gap.

---

## 2. On-Chain Level-2 Scan & Tick Map Telemetry

### DAG State
- **Checkpoint Sequence:** `#336097408`
- **Checkpoint Digest:** `9Q5B9vts2MHANX8iPGB4Mr3ercvCdjsyqwaaRHceJkj8`
- **Transactions in Block:** 25

### Asset Universe Rotation Matrix
Round 32 strictly rotated into fresh assets, excluding all tokens used in previous running rounds:

| Candidate Asset | Type Identifier | Venue | Micro-Tranche Result | $1,000 Swap (444.44 SUI) | 95% Borrow (47,500 SUI) | Qualified |
|:---|:---|:---|:---:|:---:|:---:|:---|
| **NS** | `0x514549...::ns::NS` | Cetus / SuiNS | **+121,771 MIST (+60.89 bps)** | -3.1762 SUI (-$7.15 USD) | -20,583.63 SUI (-$46.3k USD) | **YES (Corridor 1)** |
| **SUDENG** | `0x899312...::sudeng::SUDENG` | Cetus / Hippo | **+174,504 MIST (+174.50 bps)** | -9.0762 SUI (-$20.42 USD) | -29,698.44 SUI (-$66.8k USD) | **YES (Corridor 2)** |
| **CETUS** | `0x068993...::cetus::CETUS` | Cetus CLMM | -100.00 bps (No route) | No route | No route | Excluded |
| **SEND** | `0x446059...::send::SEND` | Cetus / Suilend | -100.00 bps (No route) | No route | No route | Excluded |
| **AUSD** | `0x2053d9...::ausd::AUSD` | Cetus / Agora | -100.00 bps (No route) | No route | No route | Excluded |
| **BLUE** | `0xe2ad30...::blue::BLUE` | Cetus / Bluefin | -100.00 bps (No route) | No route | No route | Excluded |
| **afSUI** | `0xf325ce...::afsui::AFSUI` | Cetus / Aftermath | -0.1599 SUI (-$0.36 USD) | -0.1599 SUI | Large deficit | Pegged LST |

---

## 3. Dynamic Non-Fixed Borrow Spectrum (> $100k USD)

The system evaluated 7 non-fixed institutional funding tiers across DeepBook v3 and Navi facilities:

| Tier | Asset | Borrow Units | Nominal Value | Qualified $> \$100\text{k}$ | Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **Tier 1** | **SUI** | **50,000 SUI** | **$112,500 USD** | **YES** | **Audited (Round 32)** |
| Tier 2 | SUI | 55,000 SUI | $123,750 USD | YES | Validated |
| Tier 3 | SUI | 60,000 SUI | $135,000 USD | YES | Validated |
| Tier 4 | SUI | 65,000 SUI | $146,250 USD | YES | Validated |
| Tier 5 | SUI | 70,000 SUI | $157,500 USD | YES | Validated |
| Tier 6 | USDC | 105,000 USDC | $105,000 USD | YES | Validated |
| Tier 7 | USDC | 120,000 USDC | $120,000 USD | YES | Validated |

---

## 4. Liquid Math Formulation & The $1,000 / 95% Allocation Deficit

In any concentrated liquidity AMM (CLMM):
$$D = \frac{L \sqrt{P}}{2}, \quad \frac{\Delta P}{P} \approx \frac{\Delta x}{D}$$
The net return after swapping $\Delta x$ through a pool with resting price disparity $\alpha$ is:
$$\Pi(\Delta x) = \alpha \cdot \Delta x - \frac{\Delta x^2}{2 D}$$

### The Quadratic Slippage Transition
- For small trade sizes ($\Delta x \le 0.05$ SUI):
  $$\alpha \cdot \Delta x \gg \frac{\Delta x^2}{2 D}$$
  Linear spread dominates, resulting in positive profit (`+60.89 bps` on `NS`, `+174.50 bps` on `SUDENG`).
- For large trade sizes ($\Delta x = 444.44$ SUI / $\$1,000$ USD or $\Delta x = 47,500$ SUI / $95\%$ borrow):
  $$\frac{\Delta x^2}{2 D} \gg \alpha \cdot \Delta x$$
  The quadratic slippage term grows with the square of trade size, creating catastrophic deficits:
  - $1,000 swap on `NS`: $-3.1762$ SUI deficit ($-71.37$ bps)
  - $1,000 swap on `SUDENG`: $-9.0762$ SUI deficit ($-204.21$ bps)
  - $95\%$ borrow allocation on `NS`: $-20,583.63$ SUI deficit ($-46.3\text{k}$ USD loss)
  - $95\%$ borrow allocation on `SUDENG`: $-29,698.44$ SUI deficit ($-66.8\text{k}$ USD loss)

### Multi-Hop 3-Hop Triangular & Ultra-Low-Fee Pool Tests
Even when testing ultra-low fee pools and stable/LST corridors for $1,000 USD sizes, quadratic slippage and fee drag render every route negative:
- `USDC <-> USDT` (Stable peg): In 1,000 USDC $\to$ Out 999.7261 USDT | **Deficit: -$0.2739 USD (-2.74 bps)**
- `SUI <-> USDC` (Deepest Sui pair): In 444.44 SUI $\to$ Out 444.3059 SUI | **Deficit: -0.1385 SUI (-3.12 bps)**
- `SUI <-> afSUI` (Staked LST peg): In 444.44 SUI $\to$ Out 444.2842 SUI | **Deficit: -0.1602 SUI (-3.60 bps)**
- `SUI -> NS -> USDC -> SUI` (3-hop triangular): Out $441.7130$ SUI | **Deficit: -2.7315 SUI (-$6.15 USD)**
- `SUI -> SUDENG -> USDC -> SUI` (3-hop triangular): Out $435.3028$ SUI | **Deficit: -9.1416 SUI (-$20.57 USD)**

---

## 5. Sui gRPC Cryptographic PTB Simulations

Two programmable transaction blocks (PTBs) were compiled and submitted to `client.simulateTransaction` on Sui Mainnet gRPC:

### Simulation A: PTB with $1,000 USD Swap (444.44 SUI)
- **PTB Structure:** Borrow 50,000 SUI $\to$ Split 444.44 SUI $\to$ Swap into `NS` $\to$ Swap back to SUI $\to$ Merge coins $\to$ Repay 50,000 SUI HotPotato.
- **On-Chain Simulation Result:** **`FAILED_MOVE_ABORT`**
- **Root Cause:** Due to the $-3.1762$ SUI quadratic slippage deficit, the returned coin had only $49,996.82$ SUI. When `splitCoins(borrowedBaseCoin, [50,000])` was called to satisfy `return_flashloan_base`, the Move VM aborted with `InsufficientCoinBalance`.
- **Finding:** A live execution would have reverted on-chain, failed the flash loan invariant, and burned operator gas.

### Simulation B: PTB with Calibrated Micro-Tranches
- **PTB Structure:** Borrow 50,000 SUI $\to$ Split 20M MIST (`NS`) + 10M MIST (`SUDENG`) $\to$ 4 swaps across Cetus CLMM $\to$ Merge coins $\to$ Repay 50,000 SUI HotPotato $\to$ Sweep profit.
- **On-Chain Simulation Result:** **`SUCCESS`** (Gas computation: 395,000 MIST)
- **Gross Profit Realized in Simulation:** `+296,275 MIST` ($\approx \$0.000667$ USD)
- **Hurdle Evaluation:** $\$0.000667 \ll \$10.000000$ USD.

---

## 6. The Hard-Stop Gate Decision (`BLOCKED_BY_PROFIT_HURDLE_GATE`)

In direct application of rule [`enforce-profit-hurdle-hard-stop-20261020`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl):
- Operator condition: `must be > 10$`.
- Simulation A resulted in a Move abort.
- Simulation B resulted in $+\$0.000667$ USD profit, which is **below the $\$10$ hurdle**.
- **Decision:** **DO NOT BROADCAST.**
- **Impact:** Operator wallet balance remains completely intact at `17,007,788 MIST` ($\approx 0.017007$ SUI). Zero gas was burned on sub-threshold transactions or reverting Move calls.
