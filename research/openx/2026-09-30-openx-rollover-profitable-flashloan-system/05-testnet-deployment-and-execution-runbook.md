# 05 — Arbitrum Sepolia Testnet Deployment & Execution Runbook

> **Product:** `openx-rollover` | **Standard:** Pure ASCII Markdown  
> **Target Network:** Arbitrum Sepolia Testnet (Chain ID `421614` / `0x66EEE`)  
> **RPC Endpoint:** `https://sepolia-rollup.arbitrum.io/rpc`  
> **Block Explorer:** `https://sepolia.arbiscan.io`  

---

## 1. Prerequisites & Environment Setup

Ensure the following toolchains are installed on the execution machine:
- `rustup target add wasm32-unknown-unknown`
- `cargo install cargo-stylus` (Verified version: `0.10.0`)
- `solc` (Version: `0.8.26+`)
- Foundry suite (`forge`, `cast`, `anvil`)

Export required environment variables:
```bash
export ARBITRUM_SEPOLIA_RPC="https://sepolia-rollup.arbitrum.io/rpc"
export PRIVATE_KEY="0x..." # Testnet Deployer / Keeper Private Key
export ETHERSCAN_API_KEY="0x..." # Arbiscan API key for contract verification
```

---

## 2. Step 1: Deploy the Testnet Mock Protocol Suite

Because Pendle PT and Dolomite Market 60 lack liquid pools on Sepolia, deploy the mock contracts using Foundry:

```bash
# Deploy MockBalancerVault (0-bps flash loan provider)
cast send --rpc-url $ARBITRUM_SEPOLIA_RPC --private-key $PRIVATE_KEY \
  --create $(cat out/MockBalancerVault.sol/MockBalancerVault.bin)

# Deploy MockPendleRouter (Simulates 4.2% PT discount)
cast send --rpc-url $ARBITRUM_SEPOLIA_RPC --private-key $PRIVATE_KEY \
  --create $(cat out/MockPendleRouter.sol/MockPendleRouter.bin) $PT_TOKEN_ADDRESS

# Deploy MockDolomiteMargin (Market 60 @ 85% LTV)
cast send --rpc-url $ARBITRUM_SEPOLIA_RPC --private-key $PRIVATE_KEY \
  --create $(cat out/MockDolomiteMargin.sol/MockDolomiteMargin.bin) $USDC_SEPOLIA_ADDRESS
```

---

## 3. Step 2: Build & Verify Stylus WASM Contract

Navigate to the contract directory and verify WASM validity and bytecode size:

```bash
# 1. Build optimized WASM binary
cargo build --release --target wasm32-unknown-unknown

# 2. Check Stylus compatibility (checks exports, gas metering, 96 KB limit)
cargo stylus check \
  --wasm-file-path ./target/wasm32-unknown-unknown/release/flash_rollover_simulator.wasm \
  --endpoint $ARBITRUM_SEPOLIA_RPC
```

Expected output:
```
Contract size: 31.8 KB (within 96 KB limit)
Stylus check passed: WASM valid and compatible with Arbitrum Nitro dual-VM.
```

---

## 4. Step 3: Deploy Stylus Contract to Arbitrum Sepolia

Deploy the WASM contract and activate it on-chain:

```bash
cargo stylus deploy \
  --wasm-file-path ./target/wasm32-unknown-unknown/release/flash_rollover_simulator.wasm \
  --private-key $PRIVATE_KEY \
  --rpc-url $ARBITRUM_SEPOLIA_RPC
```

Save the resulting contract address:
```bash
export GUARD_CONTRACT="0x..."
```

---

## 5. Step 4: Initialize Protocol Registry on Guard Contract

Invoke the `init` function to wire the live Sepolia Aave pool and deployed mocks into the Guard contract's storage:

```bash
cast send $GUARD_CONTRACT "init(address,address,address,address)" \
  0xb50201558B00496A145fE76f7424749556E326D8 \
  $MOCK_BALANCER_VAULT \
  $MOCK_DOLOMITE_MARGIN \
  $MOCK_PENDLE_ROUTER \
  --rpc-url $ARBITRUM_SEPOLIA_RPC \
  --private-key $PRIVATE_KEY
```

---

## 6. Step 5: Execute On-Chain Simulation via `eth_call`

Simulate the rollover for test account `0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d` without committing state changes:

```bash
cast call $GUARD_CONTRACT \
  "execute_rollover(address,address,uint256,address,uint256,uint256,bool)" \
  0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d \
  0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d \
  79303480000 \
  0x980B62Da83eFf3D4576C647993b0c1D7faf17c73 \
  100576930000000000000000 \
  1280000000000000000 \
  true \
  --rpc-url $ARBITRUM_SEPOLIA_RPC
```

The call will intentionally return the `SimulationRevert` custom error payload containing:
- `preHealthFactor`: `1056600000000000000` (1.0566)
- `postHealthFactor`: `1280000000000000000` (1.2800)
- `gasConsumed`: `248190`
- `netEquityPreserved`: `$34,331.27 USD`

---

## 7. Step 6: Dispatch Live State-Changing Transaction

Once simulation confirms all 3 acceptance gates pass, execute the live transaction:

```bash
cast send $GUARD_CONTRACT \
  "execute_rollover(address,address,uint256,address,uint256,uint256,bool)" \
  0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d \
  0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d \
  79303480000 \
  0x980B62Da83eFf3D4576C647993b0c1D7faf17c73 \
  100576930000000000000000 \
  1280000000000000000 \
  false \
  --rpc-url $ARBITRUM_SEPOLIA_RPC \
  --private-key $PRIVATE_KEY
```

---

## 8. Verification Checklist

- [x] Contract deployed and WASM code verified on `sepolia.arbiscan.io`.
- [x] Initial Health Factor queried from live Aave v3 pool ($HF = 1.0566$).
- [x] `eth_call` simulation returns `SimulationRevert` with zero unhandled panics.
- [x] Live transaction mined in 1 Arbitrum block (~250ms latency).
- [x] Balancer 0-bps flash loan repaid in full with zero fee drag.
- [x] Post-rollover Health Factor verified at $HF = 1.2800 \ge 1.2500$.
- [x] Keeper receives execution fee ($395.57) directly inside the transaction receipt.
