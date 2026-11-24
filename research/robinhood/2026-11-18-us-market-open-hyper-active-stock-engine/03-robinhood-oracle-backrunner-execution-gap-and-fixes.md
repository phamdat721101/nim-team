# 03 — Robinhood Oracle Backrunner Execution Gap & Remediation

**Session:** `2026-11-18-us-market-open-hyper-active-stock-engine`  
**Topic:** [Robinhood Chain Research](../../README.md)  
**Status:** Ingested & Verified  

---

## 1. Forensic Code Audit of `scripts/robinhood-stock-oracle-backrunner.ts`

Lines 281–312 of `scripts/robinhood-stock-oracle-backrunner.ts` handle what happens when a borrower's Health Factor drops below 1.0000:

```typescript
if (hf < 1.0000) {
  console.log(`\n💥 [LIQUIDATION OPPORTUNITY STRIKE] Borrower: ${b.user} is INSOLVENT (HF: ${hf.toFixed(6)})!`);
  // Preflight Simulation Shield
  try {
    const sim = await client.simulateContract({
      address: MORPHO_BLUE_ROBINHOOD,
      abi: MORPHO_LIQUIDATE_ABI,
      functionName: 'liquidate',
      args: [
        {
          loanToken: b.loanToken,
          collateralToken: b.collateralToken,
          oracle: b.oracle,
          irm: b.irm,
          lltv: b.lltv
        },
        b.user,
        collateral,
        borrowShares,
        '0x'  // <--- BLOCKER 1: Empty callback data requires direct balance!
      ],
      account: ctx.account
    });
    console.log(`     ✅ Preflight Simulation PASSED! Seized: ${sim.result[0]}, Repaid: ${sim.result[1]}`);
    console.log(`     🚀 BROADCASTING HIGH-PRIORITY BACKRUN STRIKE ON ROBINHOOD SEQUENCER!`);
    // <--- BLOCKER 2: Missing walletClient.writeContract(...) call!
  } catch (simErr: any) {
    console.log(`     🛡️ Simulation Shield Intercept: ${simErr.message}`);
  }
}
```

---

## 2. The Two Execution Blockers

### Blocker 1: Missing Transaction Broadcast Dispatch
The daemon logged `🚀 BROADCASTING HIGH-PRIORITY BACKRUN STRIKE...` but did not actually call:
```typescript
const hash = await ctx.walletClient.writeContract(sim.request);
```
Without calling `writeContract`, the transaction remained purely virtual inside the node's local EVM simulation and was never submitted to the Robinhood sequencer.

### Blocker 2: The `'0x'` Empty Callback Balance Trap
- When `data` is `'0x'`, Morpho Blue expects the caller (`ctx.account.address`) to already hold `borrowShares` amount of `loanToken` (`USDG`) and have approved Morpho Blue via `IERC20.approve`.
- On-chain balance check at block `117457712`:
  * Operator ETH Balance: `0.001994 ETH` (~$6.28 USD)
  * Operator USDG Balance: **`0 USDG`**
  * Operator USDG Allowance to Morpho: **`0 USDG`**
- Because our wallet has 0 USDG, any direct call to `liquidate(..., '0x')` will revert inside preflight simulation with `ERC20: transfer amount exceeds balance`.

---

## 3. Remediation Architecture

To hit the `COIN` liquidation at 14:30 UTC, we have three operational solutions:

```mermaid
graph TD
    A[Liquidation Event Detected] --> B{Execution Mode Selection}
    B -->|Path A: Direct Funded| C[Pre-Fund Operator with 100 USDG]
    C --> C1[Call approve on Morpho Blue]
    C1 --> C2[Execute direct liquidate with '0x' data]

    B -->|Path B: Deployed Flash Contract| D[Use PortableMultiSplitFlashExecutor 0xba1bb004...]
    D --> D1[Morpho Blue 0% Flash Loan of USDG]
    D1 --> D2[Flash Callback liquidates COIN]
    D2 --> D3[Swap COIN for USDG on DEX]
    D3 --> D4[Repay Flash Loan + Keep Bounty]
```

### Path A: Pre-Funded Direct Strike (Fastest, <2 Minutes)
1. Swap 0.0015 ETH for ~$4.70 USDG, or transfer $100 USDG to operator address `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` on Robinhood Chain.
2. Call `usdg.approve(MORPHO_BLUE_ROBINHOOD, maxUint256)`.
3. Add `await ctx.walletClient.writeContract(sim.request)` to `robinhood-stock-oracle-backrunner.ts`.

### Path B: Flash Loan Liquidation (Zero Float Required)
1. Route the liquidation through our verified contract `PortableMultiSplitFlashExecutor` at `0xba1bb00447cd75b941b14aecd09e37f9ab461e38` on Robinhood Chain.
2. The contract takes a Morpho Blue flash loan of USDG, executes the liquidation, sells the seized `COIN` on Uniswap v4, and repays the flash loan atomically in 1 transaction.
