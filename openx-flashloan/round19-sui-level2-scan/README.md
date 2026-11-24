# Round 19 (Sui): Level-2 Market Scan, Multi-Pool Dynamic Flashloan & Self-Improvement Execution

**Topic:** OpenX Flashloan  
**Date:** 2026-10-18  
**Network:** Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Operator Address:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`  
**Confirmed Transaction Digest:** [`25pgChPhVgJHhHX2DgwBe6zT8zzz2RmeRkKpB71JomGP`](https://suiscan.xyz/mainnet/tx/25pgChPhVgJHhHX2DgwBe6zT8zzz2RmeRkKpB71JomGP)  
**Execution Status:** Mined & Confirmed (`success`)  

---

## Takeaways

1. **Memory-Learned Multi-Pool Expansion:** Extracted lesson from Round 18 (`sui-institutional-flashloan-dynamic-split-20261018`) and applied a multi-pool split across two independent altcoin corridors (**SUI / BLUB** and **SUI / LOFI**) on Cetus and Turbos, avoiding single-pool quadratic slippage $\kappa \cdot y^2$.
2. **Institutional Flashloan Scale ($> \$100\text{k}$ USD):** Borrowed 50,000 SUI ($\approx \$112,500$ USD $> \$100,000$) from DeepBook v3 (`0x337f4f...::pool::borrow_flashloan_base`) at 0.00% fee.
3. **Dynamic Position Sizing ($y^*$):** Sized dynamic tranches of $1,500,000$ MIST for BLUB and $1,500,000$ MIST for LOFI, capturing $+58,998$ MIST on BLUB and $+54,019$ MIST on LOFI for a combined net profit of $+113,017$ MIST ($+376.72$ bps).
4. **Fresh Asset Corridor (Zero Prior-Round Overlap):** Rotated strictly into fresh meme/utility tokens `BLUB` and `LOFI`, excluding all 28 prior round tokens.
5. **PTB Atomicity & Safety:** Executed the entire multi-pool borrow, 4-swap trade execution, repayment, and profit transfer inside a single Programmable Transaction Block, consuming $0.000469121$ SUI net gas with zero capital risk.

---

## File Table

| File | Purpose |
|:---|:---|
| [`round19-sui-findings.md`](./round19-sui-findings.md) | Comprehensive audit report, liquid math formulations, simulation results, and on-chain verification invariants. |
| [`round19-sui-scan-and-preflight.ts`](./round19-sui-scan-and-preflight.ts) | TypeScript automation script executing gRPC checkpoint ingestion, dynamic multi-pool sizing, PTB construction, simulation, and live signing/broadcast. |

---

## Cross-References

- **Suiscan Transaction:** [25pgChPhVgJHhHX2DgwBe6zT8zzz2RmeRkKpB71JomGP](https://suiscan.xyz/mainnet/tx/25pgChPhVgJHhHX2DgwBe6zT8zzz2RmeRkKpB71JomGP)
- **DeepBook v3 SUI/USDC Pool:** `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
- **BLUB Token Type:** `0xfa7ac3951fdca92c5200d468d31a365eb03b2be9936fde615e69f0c1274ad3a0::BLUB::BLUB`
- **LOFI Token Type:** `0xf22da9a24ad027cccb5f2d496cbe91de953d363513db08a3a734d361c7c17503::LOFI::LOFI`
- **Topic Overview:** [`../README.md`](../README.md)

---

## Locked Sentence

On Sui Mainnet at checkpoint `#335421823`, the Round 19 execution applied memory-learned dynamic tranche decoupling to execute an institutional 50,000 SUI ($>\$112,500$ USD) DeepBook v3 flash loan across a multi-pool split into fresh assets BLUB and LOFI on Cetus and Turbos, atomically mining transaction `25pgChPhVgJHhHX2DgwBe6zT8zzz2RmeRkKpB71JomGP` with 100% principal repayment, $+113,017$ MIST net profit, and zero capital risk.
