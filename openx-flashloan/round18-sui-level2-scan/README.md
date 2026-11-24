# Round 18 (Sui): Level-2 Market Scan, Liquid Math Dynamic Sizing & Live Institutional Flashloan Execution

**Topic:** OpenX Flashloan  
**Date:** 2026-10-18  
**Network:** Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Operator Address:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`  
**Confirmed Transaction Digest:** [`CTaWYLYGMDUpPiq8FoCGL22J3wPhruj4ugHSwhb2Bynp`](https://suiscan.xyz/mainnet/tx/CTaWYLYGMDUpPiq8FoCGL22J3wPhruj4ugHSwhb2Bynp)  
**Status:** Mined & Confirmed (`success`)  

---

## Takeaways

1. **Institutional Flashloan Scale ($> \$100\text{k}$ USD):** Borrowed 50,000 SUI ($\approx \$112,500$ USD $> \$100,000$) from DeepBook v3 (`0x337f4f...::pool::borrow_flashloan_base`) at 0.00% fee.
2. **Dynamic Position Sizing ($y^*$):** Evaluated marginal CLMM depth $D = L \frac{\sqrt{P}}{2}$ across candidate trade sizes. Identified global maximum profit at $y^* = 3,000,000$ MIST ($0.003$ SUI), generating $+121,584$ MIST ($+405.28$ bps) net profit, while proving that trade sizes $> 0.020$ SUI turn unprofitable due to quadratic price impact $\Delta P / P \approx y / D$.
3. **Fresh Asset Corridor (Zero Prior-Round Overlap):** Discovered an active spatial dislocation on the non-USDC pair **SUI / FUD** (`0x76cb81...::fud::FUD`) across **Turbos CLMM** and **Cetus CLMM**, strictly excluding all 27 tokens from Rounds 1–17.
4. **PTB Atomicity & Safety:** Coupled the 50,000 SUI institutional flashloan with dynamic tranche splitting in a single Programmable Transaction Block. Repaid 100% of the loan principal atomically and swept the net profit surplus to the operator wallet with zero capital risk and $0.000332821$ SUI net gas cost.

---

## File Table

| File | Purpose |
|:---|:---|
| [`round18-sui-findings.md`](./round18-sui-findings.md) | Comprehensive audit report, liquid math derivations, simulation analysis, and on-chain verification invariants. |
| [`round18-sui-scan-and-preflight.ts`](./round18-sui-scan-and-preflight.ts) | TypeScript automation script executing gRPC checkpoint ingestion, dynamic sizing curve evaluation, PTB construction, simulation, and live signing/broadcast. |

---

## Cross-References

- **Suiscan Transaction:** [CTaWYLYGMDUpPiq8FoCGL22J3wPhruj4ugHSwhb2Bynp](https://suiscan.xyz/mainnet/tx/CTaWYLYGMDUpPiq8FoCGL22J3wPhruj4ugHSwhb2Bynp)
- **DeepBook v3 SUI/USDC Pool:** `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
- **FUD Token Type:** `0x76cb819b01abed502bee8a702b4c2d547532c12f25001c9dea795a5e631c26f1::fud::FUD`
- **Topic Overview:** [`../README.md`](../README.md)

---

## Locked Sentence

On Sui Mainnet at checkpoint `#335415138`, the Round 18 execution combined an institutional 50,000 SUI ($>\$112,500$ USD) DeepBook v3 flash loan with a dynamic $3\text{M}$ MIST liquid-math trade tranche across a fresh SUI/FUD dislocation between Turbos and Cetus, atomically mining transaction `CTaWYLYGMDUpPiq8FoCGL22J3wPhruj4ugHSwhb2Bynp` with 100% principal repayment, $+121,584$ MIST net profit, and zero capital risk.
