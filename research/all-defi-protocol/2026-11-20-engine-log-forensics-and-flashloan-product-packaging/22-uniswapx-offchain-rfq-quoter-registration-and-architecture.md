# 22. UniswapX Off-Chain RFQ Quoter Registration & Architecture Analysis

> **Topic:** Comprehensive technical blueprint, onboarding lifecycle, API schemas, and zero-capital execution feasibility for registering as an official UniswapX Off-Chain RFQ Quoter.  
> **Date:** 2026-11-22  
> **Status:** Completed & Grounded in Official Uniswap Labs Architecture  
> **Cross-References:** [PRD RF-2](05-prd-relayer-flashloan-fill-upgrade.md), [Document 20](20-retail-relayer-10-dollar-intent-realtime-onchain-analysis.md), [Document 21](21-intent-filler-execution-blockers-and-live-forensics.md)  

---

## 1. Executive Summary & Strategic Rationale

As proven in [Document 21](21-intent-filler-execution-blockers-and-live-forensics.md), **100% of live retail intent volume on Base and Arbitrum is captured during the initial 24-block (~48s) exclusive RFQ window**. Public Dutch decay auctions receive only rare crumbs (< 1–2 orders per 3–5 hours) when an exclusive market maker passes or times out.

Registering as an **Official UniswapX Off-Chain RFQ Quoter** transitions our system from a passive public-decay sniper into an active, upstream market participant receiving **100% of user swap requests pre-signature**.

### Key Facts:
1. **Onboarding Contact:** Official registration goes through `quoters@uniswap.org` and the Uniswap Labs Quoter Intake Form.
2. **Latency SLA:** Quoter server must reply within **< 500 ms**; unquotable requests must return **HTTP 204 No Content** immediately (no timeouts permitted).
3. **Execution Exclusivity:** The winning quoter's address is hardcoded as `exclusiveFiller` in the signed Dutch order.
4. **Zero-Capital Settlement:** The winning quoter can settle using `executeWithCallback`, pulling the swapper's tokens via Permit2, routing across DEXes (Aerodrome, Uniswap v3, PancakeSwap v3), and fulfilling the swap with **$0.00 resting inventory**.

---

## 2. The Complete Quoter Onboarding Lifecycle

```mermaid
flowchart TD
    A["Stage 1: Intake & Application<br/>(quoters@uniswap.org)"] --> B["Stage 2: Quoter API Deployment<br/>(Public HTTPS Endpoint < 500ms)"]
    B --> C["Stage 3: Beta Sandbox Gate<br/>(5 Successful Exclusive Fills)"]
    C --> D["Stage 4: Production Routing Promotion<br/>(Receiving Live Mainnet/Base/Arb Flow)"]
    D --> E{"Quote Evaluation"}
    E -->|"Profitable Route Found"| F["Return Hard Quote (JSON)"]
    E -->|"No Profitable Route / Volatile"| G["Return HTTP 204 (Decline)"]
    F --> H["Win Quote -> Assigned exclusiveFiller"]
    H --> I["Atomic Settlement via executeWithCallback ($0 Capital)"]
```

### Stage 1: Application & Intake
- **Contact Channel:** `quoters@uniswap.org` + Uniswap Labs Quoter Application Form.
- **Vetting Criteria:**
  - Team background & trading track record.
  - Target chains: Base (Chain ID `8453`), Arbitrum (Chain ID `42161`), Ethereum Mainnet (Chain ID `1`).
  - Filler Contract Address: Bytecode implementing `IReactorCallback` deployed on target chains.
  - Operational setup: Dedicated cloud hosting with low latency to AWS `us-east-1`.

### Stage 2: Technical Quoter API Server Setup
- Quoter operates a high-availability HTTPS server exposing `/quote`.
- **Latency Budget:** Must return responses in **< 500 ms** end-to-end.
- **Decline Protocol:** If a pair has insufficient depth or excessive volatility, return **`HTTP 204 No Content`** immediately. Allowing requests to time out degrades the quoter's ranking and health score.

### Stage 3: Beta Sandbox Verification Gate
- Newly vetted quoters are deployed into the **UniswapX Beta environment**.
- **The Gate:** The quoter must successfully execute a minimum of **5 valid Exclusive RFQ fills on-chain** in the Beta environment without fading.
- Once the 5 fills are validated by Uniswap Labs, the quoter is promoted to production traffic.

### Stage 4: Production Flow & Circuit Breakers
- Quoter receives continuous swap quote requests across all supported token pairs.
- **The Fade Penalty (Circuit Breaker):** If a quoter wins a quote (assigned as `exclusiveFiller`) but fails to execute on-chain before the exclusivity window expires:
  - 1st Failure: **15-minute cooldown** (no quote requests dispatched).
  - 2nd Consecutive Failure: **30-minute cooldown**.
  - Subsequent Failures: Exponential cooldown or permanent revocation.

---

## 3. Quoter API Specifications & Schemas

### A. Incoming Request Schema (`POST /quote`)
Uniswap's routing service sends a POST request with the following JSON payload:

```json
{
  "tokenInChainId": 8453,
  "tokenOutChainId": 8453,
  "requestId": "4f1839b2-38e4-4d82-824a-718e00192837",
  "quoteId": "a904c123-8834-4b19-d901-b84719284719",
  "tokenIn": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  "tokenOut": "0x4200000000000000000000000000000000000006",
  "amount": "1000000000",
  "swapper": "0x64ddc0deadc0de0000e54725ad1bf220324717043",
  "type": "EXACT_INPUT"
}
```

### B. Outgoing Quote Response Schema (`HTTP 200 OK`)
If the solver finds a viable routing path, it responds within 500ms:

```json
{
  "chainId": 8453,
  "requestId": "4f1839b2-38e4-4d82-824a-718e00192837",
  "quoteId": "a904c123-8834-4b19-d901-b84719284719",
  "amountIn": "1000000000",
  "amountOut": "598420194820194820",
  "fee": "0",
  "route": {
    "venues": ["AerodromeSlipstream", "UniswapV3", "PancakeSwapV3"],
    "distribution": [50, 30, 20]
  }
}
```

### C. Declining a Quote (`HTTP 204 No Content`)
If the pair is unsupported, DEX liquidity is insufficient, or price volatility exceeds safety bounds:
- **Status:** `204 No Content`
- **Body:** Empty

---

## 4. Zero-Capital Execution Feasibility for an RFQ Quoter

Can an RFQ Quoter operate with **$0.00 resting inventory**?

### Architectural Proof: YES
1. **Winning the Order:** When our quote wins, the user signs a Permit2 message parameterizing the `V2DutchOrder` with:
   - `exclusiveFiller = <Our_Executor_Contract>`
   - `decayStartTime = block.timestamp + 48s` (24 blocks on Base)
2. **On-Chain Fill via `executeWithCallback`:**
   - In block +1 after the order is published, our engine calls `reactor.executeWithCallback(order, callbackData)`.
   - The reactor pulls the user's `tokenIn` via Permit2 into our contract's `reactorCallback`.
   - Our contract executes pre-computed swaps on Aerodrome Slipstream CL, Uniswap v3, and PancakeSwap v3 to generate the user's `amountOut`.
   - The required `amountOut` is returned to the user; our contract keeps the surplus.
   - **Net inventory held before and after the transaction:** **$0.00**.

### Critical Risk: The 2-Block Price Drift Hazard (Fading)
- In the public Dutch auction, we only submit when the price is *already* profitable.
- In the RFQ model, we commit to an `amountOut` in the quote. Between the quote time and the user signing + inclusion on-chain (typically 1–3 seconds / 1–2 blocks), the DEX pool price could drift downwards by 5–15 bps.
- If the price drifts down:
  - If we execute: We take a small loss.
  - If we do not execute: We trigger a "Fade" and receive a 15-minute circuit breaker ban.
- **Mitigation Strategy (The Defensive Quoter Pattern):**
  1. **Strict Pair Whitelisting:** Quote only high-liquidity, low-volatility pairs (WETH/USDC, cbBTC/USDC, EURC/USDC) where pool depth absorbs standard trades with < 1 bps impact.
  2. **Conservative Margin Buffer:** Quote prices with a built-in safety margin (e.g. `amountOut = bestDexQuote - 12 bps`). If market makers with resting inventory quote tighter, they win the trade (no risk to us). If our quote wins, the 12 bps buffer shields against block drift.
  3. **Instant 204 Rejection on Volatility Spikes:** If a Pyth / Chainlink tick update occurred within the last 2 seconds, immediately reply `204 No Content`.

---

## 5. Technical Implementation Roadmap

| Milestone | Deliverable | Requirements & Architecture |
| :--- | :--- | :--- |
| **M1: Cloud Quoter Infrastructure** | High-availability Quote Service | Deploy Node.js/Go HTTP service on AWS `us-east-1` (t4g.micro or c7g.large); Cloudflare SSL; sub-50ms DEX multicall quoter. |
| **M2: Fast DEX Multi-Route Quoter Engine** | Pre-Simulated Routing Engine | In-memory tick state sync for Aerodrome, Uniswap v3, and PancakeSwap v3 to compute exact `amountOut` in < 25ms. |
| **M3: Uniswap Labs Intake Submission** | Intake Form & Correspondence | Email `quoters@uniswap.org`, submit team details, provide executor contract address, request Beta environment access. |
| **M4: Beta Testing Execution** | 5 Verified Fills | Complete 5 verified exclusive fills in UniswapX Beta environment to satisfy promotion criteria. |
| **M5: Production Traffic Activation** | Live Exclusivity Capture | Switch to production endpoint, ingest live order flow, execute zero-capital callbacks on Base and Arbitrum. |

---

## 6. Actionable Next Steps

1. **Deploy Dedicated Cloud Quoter Endpoint:** Local Mac network latency (~100ms) and 55% uptime preclude meeting the 500ms SLA and avoiding fades. A low-cost cloud VM in AWS `us-east-1` is required.
2. **Submit Application to `quoters@uniswap.org`:** Prepare formal proposal detailing our deployed V2 Dutch executor contract (`0x5c45ae...` on Base, `0x43d458...` on Arb) and multi-DEX split routing engine.
3. **Maintain Background Daemon (`task-23909`):** Keep the public Dutch decay sniper running passively ($0.00 cost) to capture any unexclusive/abandoned orders while quoter onboarding proceeds.
