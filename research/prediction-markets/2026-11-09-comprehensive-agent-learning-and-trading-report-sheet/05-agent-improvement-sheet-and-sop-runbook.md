# Agent Improvement Sheet & Standard Operating Procedure (SOP)

## Purpose & Scope

This Standard Operating Procedure (SOP) provides an unbypassable, step-by-step checklist for future autonomous trading agents operating on Limitless Exchange (Base L2) or equivalent prediction CLOBs. Following this protocol prevents regressions of the 8 codified failure modes and guarantees 100% adherence to owner risk constraints.

---

## The 8-Phase Standard Operating Procedure

```mermaid
flowchart TD
    P0["Phase 0: Workspace Root Assertion"] --> P1["Phase 1: Environment & Credential Doctor"]
    P1 --> P2["Phase 2: Active Market Slug Discovery"]
    P2 --> P3["Phase 3: Near-Open & Directional Safety Gates"]
    P3 -->|Fails Gate| P3_Skip["Log Decision: PASS & Wait"]
    P3 -->|Passes Gate| P4["Phase 4: Guarded Order Dispatch"]
    P4 --> P5["Phase 5: Chain-Fill Ground Truth Verification"]
    P5 --> P6["Phase 6: Resolution & Direct On-Chain Redemption"]
    P6 --> P7["Phase 7: Absorbing State Machine & Handoff"]
```

---

### Phase 0: Workspace & Working Directory Assertion
To prevent knowledge store corruption and relative path collisions, the runner must assert its execution context before performing any operations:
```javascript
import assert from 'node:assert/strict';
const ROOT = '/Users/phamdat/biz-team/bd-team';
assert.equal(process.cwd(), ROOT, 'Agent must execute strictly from repository root');
```

---

### Phase 1: Environment & Credential Doctor
Run an automated pre-flight doctor check verifying five invariant conditions:
1. **HMAC Credentials:** Verify `LMTS_TOKEN_ID` and `LMTS_TOKEN_SECRET` exist in environment.
2. **Account Profile Mode:** Perform authenticated `GET /profiles`. If `tradeWalletOption !== 'eoa'`, halt and ask the owner before changing it (lesson `limitless-profile-wallet-mode-drift-20261107`); never switch it unilaterally.
3. **Wallet Address Matching:** Confirm authenticated identity matches the local EOA signing key (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`).
4. **On-Chain Dual Allowances:** Query Base L2 USDC token contract (`0x833589fCD6...`):
   - `CTFExchange` (`0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`) allowance $\ge 10.0$ USDC.
   - `FeeModule` (`0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565`) allowance $\ge 10.0$ USDC.
5. **Gas Reserve:** Confirm wallet holds $\ge 0.001$ ETH on Base for on-chain redemptions.

---

### Phase 2: Active Market Slug Discovery
Never poll or trade on markets that have already resolved:
1. Fetch available slugs from `GET /markets?status=active`.
2. Inspect `market.resolutionTime` and current UTC time.
3. Skip any slug where `Date.now() >= market.resolutionTime`.
4. Ensure the selected market has a populated two-sided order book (`asks.length > 0 && bids.length > 0`).

---

### Phase 3: Near-Open & Directional Safety Gates
Before calculating edge, filter out coin-flip settlement noise:
1. **The 1.00 USD Near-Open Zone Rule:**
   - Compute basis gap: $\text{gap} = P_{spot}(t) - P_{open}$.
   - If $|\text{gap}| < 1.00\text{ USD}$, classify as `PASS_NEAR_OPEN` and abort trade evaluation. Inside this band, Chainlink TWAP settlement cannot be distinguished from noise.
2. **The Disagreement Filter:**
   - Compare Chainlink-calibrated direction against raw Binance spot direction.
   - If the two models disagree, **do not trade**. In Rounds 16–17, 100% of calibration-disagreement trades settled against the calibrated model.
3. **Strict Positive Edge Hurdle:**
   - Evaluate taker edge: $\text{edge} = q - \frac{A}{1 - \phi_{fee}}$.
   - Require $\text{edge} > +0.02$ (+200 bps margin of safety) before dispatching any market order.

---

### Phase 4: Guarded Order Dispatch & Network Timeout
All outgoing HTTP requests to the venue API must enforce an explicit timeout:
```javascript
const response = await fetch(url, {
  method,
  headers: buildAuthHeaders(...),
  body: body ? JSON.stringify(body) : undefined,
  signal: AbortSignal.timeout(8000) // Unbypassable 8s timeout prevents hung sockets
});
```
- If order dispatch returns `outcome: 'blocked'` or `NO_EXECUTABLE_LIQUIDITY`, **immediately abort and log `EXECUTE_BLOCKED`**. Do not enter the order cancellation path for an order that never entered the book.

---

### Phase 5: Chain-Fill Ground Truth Verification
Never trust off-chain order status APIs alone:
1. When checking order status, query `GET /markets/<slug>/user-orders` by `clientOrderId`.
2. If order is absent from `user-orders`, immediately query on-chain CTF token balance:
   ```javascript
   const currentCtf = await ctfContract.balanceOf(walletAddress, positionTokenId);
   if (currentCtf > initialCtf) {
     // Order filled on-chain! Transition to position monitoring.
   } else if (orderDeletedByRuntime) {
     // Order was cancelled unfilled. Transition back to scanning.
   }
   ```

---

### Phase 6: Resolution & Direct On-Chain Redemption
Do not use the off-chain `POST /portfolio/redeem` endpoint (reserved for custodial wallets):
1. Query market resolution: `GET /markets/<slug>` -> `winningOutcomeIndex`.
2. If our held outcome won ($index = \text{heldIndex}$):
   - Dispatch on-chain redemption directly to the Gnosis Conditional Tokens contract on Base L2:
     - Contract: `0xC9c98965297Bc527861c898329Ee280632B76e18`
     - Function: `redeemPositions(address collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint256[] indexSets)`
   - Verify transaction receipt and confirm USDC balance increment.

---

### Phase 7: Absorbing State Machine & Circuit Breakers
The agent operates under strict absorbing Markov state boundaries:
1. **One-Shot Loss Rule:** If cumulative loss in a session exceeds -$0.50 USDC, trigger `STOP_LOSS_HALT`. No further orders permitted.
2. **Take-Profit Rule:** On any winning redemption resulting in positive net profit, trigger `TAKE_PROFIT_HALT`.
3. **Time-Cap Rule:** Sessions must terminate at `TIME_CAP_25M` (25 minutes) regardless of market state.
4. **Handoff Generation:** Write immutable `handoff.md` and commit verified facts to graph memory.
