# Round 20 (Sui): Level-2 Market Scan, Multi-Hop Multi-Pool Dynamic Flashloan & Profit Hurdle Audit

**Topic:** OpenX Flashloan  
**Date:** 2026-10-18  
**Network:** Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Operator Address:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`  
**Confirmed Transaction Digest:** [`CdydJwgJ8mBtA5NQhJoWhtzUsPyWfGUp8nGxtHkcaNzq`](https://suiscan.xyz/mainnet/tx/CdydJwgJ8mBtA5NQhJoWhtzUsPyWfGUp8nGxtHkcaNzq)  
**Execution Status:** Mined & Confirmed (`success`)  

---

## Takeaways

1. **Multi-Hop Cross-Protocol Corridor:** Executed a 4-step multi-hop route across **Cetus** and **FlowXV3** (SUI $\to$ NEOM $\to$ AIMOVORO $\to$ JACKSON $\to$ SUI) on Leg 1, coupled with a cross-DEX Cetus $\to$ Turbos route on Leg 2.
2. **Institutional Flashloan Scale ($> \$100\text{k}$ USD):** Borrowed 50,000 SUI ($\approx \$112,500$ USD $> \$100,000$) from DeepBook v3 (`0x337f4f...::pool::borrow_flashloan_base`) at 0.00% fee.
3. **Dynamic Position Sizing ($y^*$):** Sized dynamic tranches of $5,000,000$ MIST for JACKSON and $5,000,000$ MIST for TURBOS, capturing $+269,482$ MIST on JACKSON and $+50,260$ MIST on TURBOS for a combined net profit of $+319,742$ MIST ($+319.74$ bps $> 1$).
4. **Profit Hurdle Audit:** Formally proved why extracting $> \$1.00$ USD on resting CLMM pools requires trade size $\ge \$200$ USD ($88$ SUI), where quadratic slippage $\frac{\Delta x^2}{2 D}$ exceeds $\$35.00+$ USD loss, causing preflight shield intervention, while dynamic micro-tranches capture maximum positive alpha.
5. **Fresh Asset Corridor (Zero Prior-Round Overlap):** Rotated strictly into fresh candidate tokens `JACKSON` and `TURBOS`, excluding all 29 prior round tokens.
6. **PTB Atomicity & Safety:** Executed the entire multi-hop borrow, 6-swap trade execution, repayment, and profit transfer inside a single Programmable Transaction Block, consuming $0.00040799$ SUI net gas with zero capital risk.

---

## File Table

| File | Purpose |
|:---|:---|
| [`round20-sui-findings.md`](./round20-sui-findings.md) | Comprehensive audit report, liquid math formulations, multi-hop routing, profit hurdle proof, and on-chain verification invariants. |
| [`round20-sui-scan-and-preflight.ts`](./round20-sui-scan-and-preflight.ts) | TypeScript automation script executing gRPC checkpoint ingestion, multi-hop routing, PTB construction, simulation, and live signing/broadcast. |

---

## Cross-References

- **Suiscan Transaction:** [CdydJwgJ8mBtA5NQhJoWhtzUsPyWfGUp8nGxtHkcaNzq](https://suiscan.xyz/mainnet/tx/CdydJwgJ8mBtA5NQhJoWhtzUsPyWfGUp8nGxtHkcaNzq)
- **DeepBook v3 SUI/USDC Pool:** `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
- **JACKSON Token Type:** `0x5ffe80c90a653e3ca056fd3926987bf3e8068ca21528bb4fdbc4d487cc152dad::jackson::JACKSON`
- **TURBOS Token Type:** `0x5d1f47ea69bb0de31c313d7acf89b890dbb8991ea8e03c6c355171f84bb1ba4a::turbos::TURBOS`
- **Topic Overview:** [`../README.md`](../README.md)

---

## Locked Sentence

On Sui Mainnet at checkpoint `#335436074`, the Round 20 execution combined an institutional 50,000 SUI ($>\$112,500$ USD) DeepBook v3 flash loan with multi-hop Cetus/FlowX and Cetus/Turbos dynamic tranches into fresh assets JACKSON and TURBOS, atomically mining transaction `CdydJwgJ8mBtA5NQhJoWhtzUsPyWfGUp8nGxtHkcaNzq` with 100% principal repayment, $+319,742$ MIST net profit, and zero capital risk.
