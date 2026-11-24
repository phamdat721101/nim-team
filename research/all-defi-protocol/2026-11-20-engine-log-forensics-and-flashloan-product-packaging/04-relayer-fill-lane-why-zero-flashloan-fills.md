# 04 — Relayer fill lane: why zero orders were completed with flashloan funding

**Window:** Nov 19 15:40Z → Nov 20 12:59Z · **Code:** `scripts/unified-alpha-engine.ts:1347-1615` (`stepAcrossRelayerLane`)
**Prior grounding:** [Nov 19 file 13](../2026-11-19-engine-run-log-forensics-and-profit-path/13-across-relayer-fill-mechanics-and-flashloan-funding-forensics.md) (0 of 507 incumbent fills used a flashloan) · script `evidence/fill.py`

## Answer in one line

The lane **never uses a flashloan**. It calls `SpokePool.fillV3Relay` straight from the operator wallet ($1.06 USDC on Base, $0.27 on Arbitrum). A flashloan could not fund an Across fill anyway, because Across repays the relayer 1–2 h later and a flashloan must be repaid in the same transaction. Even with real float, the whole Base↔Arbitrum USDC fee pool over 21 h was **$0.77**.

## 1. What the code actually does

1. **Ingest:** polls `FundsDeposited` on both SpokePools and keeps intents in memory for 30 min.
2. **"CoW netting match":** pairs any Base→Arb intent with any Arb→Base intent that has the same token, and logs `Net Inventory: $0.00`.
   - That value is a **hardcoded string**. Amounts are never compared, and nothing is executed from the match.
   - The same three pairs are re-logged on every ~1.5 s tick: 147,681 lines, 90% of the log.
3. **Fill:** only if `outputToken == USDC` **and** `outputAmount <= operator USDC balance`. The sequence is: `simulateContract`, then `writeContract(fillV3Relay)`, paid from the wallet. There is **no flashloan call path** in this lane at all.
4. **Errors:** a silent `catch {}` with the comment "Revert shield caught, do not spam". Failed sends leave no trace.

## 2. The one attempt in 21 h: lost race, swallowed error

| Time (Z) | Event |
|---|---|
| 10:28:43.6 | Ingested Base→Arb #6476284, **$0.193 USDC**, fee 3.15 bps, so the fee is $0.00006 |
| 10:28:47.3 | `PREFLIGHT PASSED` on Arbitrum |
| 10:28:47 | Incumbent **`0x07ae8551`** filled it in Arbitrum block 525900750 (`evidence/fill.py`) |
| after that | Our `writeContract` threw (relay already filled), and the silent catch swallowed it. There is no `FILL BROADCAST` line, and the Arbitrum USDC balance is unchanged at 0.266444. |

On-chain readiness is **not** the blocker:
- USDC allowance to both SpokePools is max.
- There is gas on both chains: 0.00069 ETH on Arbitrum and 0.00165 ETH on Base.

## 3. Why flashloan funding cannot complete an Across fill

```
dest chain, tx N:   relayer pays recipient outputAmount ──► recipient
                    (flashloan would need repay HERE, same tx)
origin chain:       depositor's inputAmount sits in SpokePool
~60-120 min later:  HubPool root bundle (UMA optimistic) ──► relayer repaid inputAmount − LP fee
```

- Nothing comes back to the relayer inside tx N, so Morpho, Aave, Balancer and Uniswap flash callbacks all fail their repay check.
- "CoW netting" across two chains is not atomic either. The two fills are separate transactions on separate chains, and each needs its own float. Netting reduces only **rebalancing**, not the need for capital.
- The only "borrowed" variant is an open, collateralised credit line: borrow USDC on Aave or Morpho and repay after the bundle settles. That is capital (collateral) plus interest plus liquidation risk, not zero-capital.
- Ground truth agrees: 0 of 507 incumbent fills used a flashloan. Incumbents hold standing float ($1.17M and $246k).

## 4. Even with float, the economics are ≈$0

Base↔Arbitrum USDC-scale intents in this window: 1,077.

| Metric | Value |
|---|---|
| Median size | $10, a test-size flow |
| p90 size | $1,000 |
| Largest | $54k |
| Total volume | $522k |
| Mean fee (input − output) | 0.09 bps; 57% of intents have **0** fee |
| **Total fee pool, 21 h** | **$0.77**, before LP fee and gas |

| Float | Intents it could fill | Fee it could earn |
|---|---|---|
| $100 | 821 | $0.03 |
| $1,000 | 972 | $0.16 |
| $10,000 | 1,070 | $0.64 |

- The input − output spread also includes the Across LP fee, which goes to HubPool LPs, so the relayer's real cut is lower.
- Arbitrum and Base gas per fill (~$0.005–0.03) is larger than the fee on most of these intents.
- Every one of these fills is a race against `0x07ae8551`, which filled our only candidate in the same second.

Seeding $50–100 of float, as the Nov 20 spec proposed under "ARMED_CAPITAL_GATED", would not make this lane profitable.

## 5. Two more bugs found while reading the lane

1. **Log units:** `ACROSS INGESTED … Amount: formatUnits(outputAmount, 6) USDC` is applied to every token. 343 of 1,420 Base↔Arb intents are WETH (18 decimals) logged as `$11,450,381,149 USDC`. The fill path is protected by the USDC-only check, but any dashboard or "fee pool" figure built from these lines is wrong. This is the same bug class as RH line 470 in [01](01-log-vs-ground-truth.md) (WR-02).
2. **`depositId` masking:** `BigInt(topic) & 0xFFFFFFFF` truncates deposit ids. Across v3.5 "unsafe" deposits carry uint256 ids. A truncated id makes the relay hash differ. If a fill like that ever passed preflight, it would pay the recipient for a relay that can never be repaid. Remove the mask and pass the full uint256.

## 6. Recommendation (owner decision)

- **Turn this lane into a monitor, or remove it.** It is not a profit lane. A single relayer cannot fill with a flashloan, and at the observed fee pool funded float earns cents.
- If you keep it as an observer: log CoW stats as a per-minute counter, log fill errors instead of swallowing them, fix the units, and drop the `depositId` mask.
- If intents remain a strategic interest, the viable shape is a **capitalised solver/LP role** (the vault-JIT model in the [Nov 18 business-model session](../2026-11-18-vault-jit-flashloan-relayer-business-model/README.md)), priced on volume you would have to bring yourself. It is not a zero-capital flashloan strategy.
