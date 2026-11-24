# 03 — Simulation Pipeline & Testnet Verification Guide

**Topic:** [`arbitrum`](../README.md)  
**Date:** 2026-09-27  
**Target:** Arbitrum Sepolia Testnet (`https://sepolia-rollup.arbitrum.io/rpc`)  
**Pipeline Orchestration:** `cargo stylus`, `viem` TypeScript, `nim-hook`  

---

## 1. End-to-End Build & Deployment Toolchain

```
┌────────────────────────┐
│  Rust Source Code      │
│  (src/lib.rs, sim.rs)  │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  cargo stylus check    │ <─── nim-hook Gate 1: Check bytecode <= 96 KB
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  cargo stylus simulate │ <─── Local pre-flight against Arbitrum Sepolia RPC
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  cargo stylus deploy   │ <─── Deploys & activates WASM codehash on Arbitrum Sepolia
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│  viem Agent Driver     │ <─── Off-chain Sentinel invokes simulate_rollover()
└────────────────────────┘
```

---

## 2. Compilation, Size Check, & Testnet Deployment CLI

### Step 1: Add WASM target & verify Stylus CLI
```bash
rustup target add wasm32-unknown-unknown
cargo stylus --version # stylus 0.10.0
```

### Step 2: Build release binary & enforce 96 KB limit
```bash
cargo build --release --target wasm32-unknown-unknown

# Check binary byte size
BYTE_COUNT=$(wc -c < target/wasm32-unknown-unknown/release/stylus_rollover_simulator_guard.wasm)
echo "Compiled Stylus WASM binary size: $BYTE_COUNT bytes"

if [ "$BYTE_COUNT" -gt 96000 ]; then
  echo "[nim-hook BLOCK] Binary ($BYTE_COUNT bytes) exceeds 96 KB ceiling!"
  exit 1
fi
```

### Step 3: Validate with `cargo stylus check`
Verifies that the contract complies with Stylus constraints (no floating point instructions, valid exports):
```bash
cargo stylus check \
  --wasm-file target/wasm32-unknown-unknown/release/stylus_rollover_simulator_guard.wasm \
  --endpoint https://sepolia-rollup.arbitrum.io/rpc
```

### Step 4: Deploy to Arbitrum Sepolia Testnet
```bash
cargo stylus deploy \
  --wasm-file target/wasm32-unknown-unknown/release/stylus_rollover_simulator_guard.wasm \
  --endpoint https://sepolia-rollup.arbitrum.io/rpc \
  --private-key $SEPOLIA_DEPLOYER_KEY
```

---

## 3. Off-Chain Autonomous Agent Simulation Script (`viem`)

Below is the production TypeScript script enabling an autonomous AI agent to invoke the deployed Stylus contract on Arbitrum Sepolia:

```typescript
import { createPublicClient, http, getAddress, parseUnits, formatUnits } from 'viem';

// Arbitrum Sepolia Chain Definition
const arbitrumSepolia = {
  id: 421614,
  name: 'Arbitrum Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://sepolia-rollup.arbitrum.io/rpc'] }
  },
  blockExplorers: {
    default: { name: 'Arbiscan', url: 'https://sepolia.arbiscan.io' }
  }
} as const;

const STYLUS_CONTRACT_ADDRESS = getAddress('0xYourDeployedStylusAddress');

const stylusAbi = [
  {
    type: 'function',
    name: 'simulate_rollover',
    stateMutability: 'view',
    inputs: [
      { name: 'borrower', type: 'address' },
      { name: 'collateral_usd', type: 'uint256' },
      { name: 'debt_usd', type: 'uint256' },
      { name: 'current_ltv_bps', type: 'uint256' },
      { name: 'pt_discount_wad', type: 'uint256' }
    ],
    outputs: [
      { name: 'can_execute', type: 'bool' },
      { name: 'pre_health_factor', type: 'uint256' },
      { name: 'post_health_factor', type: 'uint256' },
      { name: 'new_debt_drawn_usd', type: 'uint256' },
      { name: 'net_equity_preserved_usd', type: 'uint256' }
    ]
  },
  {
    type: 'function',
    name: 'assert_solvency_invariant',
    stateMutability: 'view',
    inputs: [
      { name: 'pre_hf', type: 'uint256' },
      { name: 'post_hf', type: 'uint256' }
    ],
    outputs: [{ name: 'success', type: 'bool' }]
  }
] as const;

async function runTestnetStylusSimulation() {
  console.log('=== Arbitrum Sepolia Stylus Rollover Simulation Driver ===');

  const client = createPublicClient({
    chain: arbitrumSepolia,
    transport: http()
  });

  const block = await client.getBlock({ blockTag: 'latest' });
  console.log(`Connected to Arbitrum Sepolia Block #${block.number}`);

  // Test position parameters (matching Address 2 profile)
  const targetBorrower = getAddress('0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d');
  const collateralUsd = parseUnits('99872.79', 18);
  const debtUsd = parseUnits('79303.48', 18);
  const currentLtvBps = 8378n; // 83.78%
  const ptDiscountWad = parseUnits('0.993307', 18);

  console.log('[1/2] Invoking Stylus WASM simulate_rollover()...');
  const res = await client.readContract({
    address: STYLUS_CONTRACT_ADDRESS,
    abi: stylusAbi,
    functionName: 'simulate_rollover',
    args: [targetBorrower, collateralUsd, debtUsd, currentLtvBps, ptDiscountWad]
  });

  const [canExecute, preHfRaw, postHfRaw, newDebtRaw, equityRaw] = res;
  const preHf = Number(formatUnits(preHfRaw, 18));
  const postHf = Number(formatUnits(postHfRaw, 18));

  console.log(`\n--- Stylus WASM Simulation Result ---`);
  console.log(`  Can Execute:           ${canExecute}`);
  console.log(`  Pre-Rollover HF:       ${preHf.toFixed(4)} (Vulnerable <= 1.15)`);
  console.log(`  Post-Rollover HF:      ${postHf.toFixed(4)} (Safe Reset >= 1.25)`);
  console.log(`  New Debt Drawn:        $${Number(formatUnits(newDebtRaw, 18)).toFixed(2)} USD`);
  console.log(`  Equity Preserved:      $${Number(formatUnits(equityRaw, 18)).toFixed(2)} USD`);

  console.log('\n[2/2] Checking On-Chain Invariant Assertion...');
  const invariantPassed = await client.readContract({
    address: STYLUS_CONTRACT_ADDRESS,
    abi: stylusAbi,
    functionName: 'assert_solvency_invariant',
    args: [preHfRaw, postHfRaw]
  });

  console.log(`  Invariant Gate Passed: ${invariantPassed} (HF strictly improved and >= 1.25)`);
}

runTestnetStylusSimulation().catch(console.error);
```
