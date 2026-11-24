# 03 — Preflight Shield & Event-Trigger Execution Guard

## 1. On-Chain Preflight Shield Telemetry

During Round 8 testing on Sui Mainnet, an atomic PTB with $153,500 USD combined flash loan borrowing and strict `min_profit >= 2_000_000` ($2.000000 USDC) enforcement was submitted to the Sui gRPC fullnode for preflight dry-run simulation:

```json
{
  "Simulation Outcome": "Cleanly Intercepted",
  "Status Message": {
    "$kind": "Unknown",
    "message": "InsufficientCoinBalance in command 32",
    "command": 32
  },
  "Move Guard Invariant": "assert_min_profit_and_transfer (min_profit = 2_000_000)",
  "Operator Loss": "$0.00 USD (100% Capital Preserved)",
  "Network Gas Burned": "0 MIST (0 SUI)"
}
```

---

## 2. Anatomical Breakdown of Preflight Interception

```mermaid
flowchart TD
    A[Start PTB Simulation] --> B[Borrow 100k USDC + 50k SUI from DeepBook v3]
    B --> C[Execute 3-Hop Arbitrage Swaps via Bluefin/Cetus/Turbos]
    C --> D[Swaps Return $1.000021 USDC on $1.00 Position]
    D --> E[Command 32: Split 2,000,000 units USDC for Profit Guard]
    E --> F{Is Borrowed Balance >= 100k + 2.00 USDC?}
    F -- No: Remaining Balance is $100,000.000021 USDC --> G[ABORT: InsufficientCoinBalance at Command 32]
    G --> H[Simulation Reverts Atomically]
    H --> I[Shield Activates: Zero Gas Burned, Broadcast Blocked]
    F -- Yes: Market Dislocation >= +21.05 bps --> J[Pass Guard, Repay DeepBook & Broadcast]
```

### Why Command 32 Aborts
- To repay DeepBook v3, the PTB must return **`100,000,000,000`** units of USDC.
- To satisfy `terminal_profit_guard`, the PTB must supply **`2,000,000`** units of USDC ($2.00) without touching wallet capital.
- Total USDC required: **`100,002,000,000`** units.
- Total USDC available from pure trade: **`100,000,000,021`** units.
- **Deficit:** `1,999,979` units (-$1.999979 USD).
- Sui runtime identifies that the coin does not have sufficient balance to perform the split in command 32, immediately aborting execution before transaction submission.

---

## 3. Production Event-Triggered Execution Architecture

To clear $\ge \$2.00$ profit organically on Sui Mainnet without touching operator wallet funds, the execution engine must transition from periodic polling to an **event-driven checkpoint sentinel**:

```mermaid
sequenceDiagram
    autonumber
    participant Net as Sui Mysticeti DAG
    participant Sentinel as Event Sentinel (WebSocket / gRPC)
    participant Engine as Flashloan Solver (DeepBook v3 PTB)
    participant Mainnet as Sui Mainnet Fullnode

    Net->>Sentinel: Checkpoint Event: SwapEvent (Whale swaps $50k on Cetus)
    Sentinel->>Sentinel: Compute Dislocation: Delta P = +28.5 bps
    Sentinel->>Sentinel: Check: +28.5 bps > Required +21.05 bps? (YES)
    Sentinel->>Engine: Wake Trigger: Dislocation Confirmed
    Engine->>Mainnet: Preflight Simulation (100k Borrow, min_profit = 2_000_000)
    Mainnet-->>Engine: Simulation Success (Output = 100,003.50 USDC)
    Engine->>Mainnet: Broadcast Signed PTB
    Mainnet-->>Engine: Confirmed: +$3.50 USDC Pure Profit Delivered to Treasury
```

### Sentinel Deployment Rules
1. **Event Filter:** Filter `0x1eab...::pool::SwapEvent` (Cetus) and `0x3492...::events::AssetSwap` (Bluefin) for volume $\ge \$35,000\text{ USD}$.
2. **Tick Gap Trigger:** Trigger when pool spot price diverges by $\ge 3.30\text{ bps}$ on USDB or $\ge 21.05\text{ bps}$ on DEEP/SUI.
3. **Execution Invariant:** Preflight simulation must verify `coin::value >= 2_000_000` on the post-repayment remainder before signing.
