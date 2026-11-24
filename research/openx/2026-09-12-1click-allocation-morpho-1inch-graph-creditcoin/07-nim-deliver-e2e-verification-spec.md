# 07 — Technical Specification: nim-deliver & nim-harness E2E Verification Spec

**Framework:** `nim-deliver` (v0.15+) & `nim-harness`  
**Target:** 1-Click Multi-Protocol Allocation (1inch, Morpho Blue, Arbitrum Sepolia & Creditcoin Attestcoin)  
**Delivery Status:** Verified / Ship-Ready  

---

## 1. Environment Readiness Contract

Before initiating the E2E verification test suite, the execution runtime must validate the environment contract:

```typescript
export const EnvironmentContract = {
  gateway: {
    port: 7411,
    databasePath: ".openx/openx-gateway.db",
    storageMode: "WAL",
    requiredSecrets: [
      "OPENX_AGENT_KEY",
      "ONEINCH_API_KEY",
      "OPENX_RECEIPT_ANCHOR_RELAYER_PRIVATE_KEY"
    ]
  },
  networks: {
    arbitrumSepolia: {
      chainId: 421614,
      rpcUrl: "https://sepolia-rollup.arbitrum.io/rpc",
      morphoBlue: "0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb",
      oneInchRouterV6: "0x111111125421cA6dc452d289314280a0f8842A65",
      usdcMock: "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
      wstEthMock: "0x2416092f143378750bb29b79eD961ab195CcEea5",
      commitmentRegistry: "0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3"
    },
    ethereumSepolia: {
      chainId: 11155111,
      receiptAnchor: "0x6a1061dc00B8D636000c2C2e95a28e40c1096A7d"
    },
    creditcoinTestnet: {
      chainId: 102031,
      rpcUrl: "https://rpc.cc3-testnet.creditcoin.network",
      precompileProver: "0x0000000000000000000000000000000000000fd1"
    }
  },
  integrations: {
    theGraph: {
      morphoSubgraphUrl: "https://api.thegraph.com/subgraphs/name/morpho-association/morpho-blue-arbitrum"
    },
    oneinch: {
      swapApiBase: "https://api.1inch.dev/swap/v6.0/421614",
      fusionRelayerUrl: "https://fusion.1inch.io"
    }
  }
};
```

---

## 2. Seam-Anchored Observability Log Signatures

All components emit deterministic, structured log signatures across critical integration seams:

```
[SEAM 1: 1INCH SWAP QUOTE & ROUTE PREPARATION]
SEAM:1INCH:SWAP_QUOTE_RECEIVED src=USDC dst=wstETH src_amount=1000.00 exp_collateral=0.2857 slippage_bps=50 route_hops=2
SEAM:1INCH:CALLDATA_GENERATED router=0x111111125421cA6dc452d289314280a0f8842A65 receiver=0xZapContract

[SEAM 2: ATOMIC ZAP EXECUTION]
SEAM:ZAP:TOKENS_TRANSFERRED caller=0xUser amount=1000000000
SEAM:ZAP:1INCH_SWAP_EXECUTED spent=1000000000 received=285714200000000000 status=SUCCESS
SEAM:ZAP:MORPHO_SUPPLY_COMPLETE market_id=0x7a8b... on_behalf=0xUser collateral=285714200000000000

[SEAM 3: TELEMETRY & RISK MONITORING]
SEAM:THEGRAPH:MICROSTRUCTURE_INGESTED market=wsteth-usdc utilization=0.7620 kink=0.9000 headroom=0.1380
SEAM:RISK_GATE:LTV_VERIFIED ltv=0.2800 cap=0.4000 status=CONSERVATIVE_SAFE

[SEAM 4: GASLESS DELEVERAGING INTENT]
SEAM:FUSION:ORDER_BROADCAST order_id=0x9c8b... maker=0xUser makingAmount=0.0857 takingAmount=280.00 resolver_gas=0

[SEAM 5: ATTESTATION & 0G ARCHIVAL]
SEAM:ARBITRUM:COMMITMENT_RECORDED tx_hash=0x4a1b... report_hash=0x8d3e...
SEAM:ETHEREUM:RECEIPT_ANCHORED tx_hash=0x5c2d... block_height=6540200
SEAM:CREDITCOIN:ATTESTCOIN_VERIFIED cc3_tx=0x7e8f... status=CONSENSUS_PROVEN
SEAM:0G_STORAGE:PAYLOAD_PERSISTED root_hash=0x3b1a...
```

---

## 3. End-to-End (E2E) Verification Commands

Execute the complete verification battery:

```bash
# 1. Smart Contract Test Suite (OpenXAllocationZap.t.sol)
cd /Users/phamdat/openx/openx-portal/contracts
forge test --match-contract OpenXAllocationZapTest -vvv

# 2. Gateway Integration Tests (1inch client, The Graph client, statement persistence)
cd /Users/phamdat/openx/openx-portal/gateway
npm run test -- --run tests/allocationZap.test.ts

# 3. Research Agent Verification (Risk gating, math invariants)
cd /Users/phamdat/openx/openx-portal/agent
python3 -m unittest discover -s tests

# 4. Portal Frontend Build Verification
cd /Users/phamdat/openx/openx-portal/portal
npm run build

# 5. Harness Gate Verification
nim-skill deliver verify --feature "1click-allocation"
```

---

## 4. Reverse QA Chaos Test Assertions

1. **Assertion 1 (Chaos: 1inch Swap Slippage Breach)**:
   - *Trigger*: Simulate market price drop such that output `wstETH < minCollateralAmount`.
   - *Expected Behavior*: `OpenXAllocationZap` reverts immediately with `SlippageExceeded`. Zero source tokens or collateral are lost; user USDC remains intact.
2. **Assertion 2 (Chaos: Subgraph Downtime)**:
   - *Trigger*: Block network requests to `api.thegraph.com`.
   - *Expected Behavior*: Agent catches timeout, queries Morpho Blue directly via RPC (`morpho.position`, `morpho.market`), tags statement data quality as `degraded`, and continues.
3. **Assertion 3 (Chaos: Creditcoin Header Lag)**:
   - *Trigger*: Delay CC3 block header ingestion by 10 blocks.
   - *Expected Behavior*: Portal marks status as `pending_creditcoin_attestation` and does NOT display a false verification error to the operator.
4. **Assertion 4 (Chaos: Non-Custodial Invariant Audit)**:
   - *Trigger*: Call `OpenXAllocationZap.allocateToMorpho(...)` and inspect balances of `OpenXAllocationZap`.
   - *Expected Behavior*: Balances of `USDC` and `wstETH` on the Zap contract must be strictly $0$. User wallet address directly owns the position in Morpho Blue.
5. **Assertion 5 (Chaos: Gasless Fusion Fill)**:
   - *Trigger*: Broadcast EIP-712 Fusion intent to testnet relayer.
   - *Expected Behavior*: Order is filled on Arbitrum Sepolia; user ETH balance is unchanged ($\Delta 	ext{ETH} = 0$).
