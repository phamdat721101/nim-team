# Prompt Upgrade: Morpho Daily Research v1.02 → v1.03

**Date:** 2026-10-29  
**Source File:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
**Trigger:** Live probe of `api.morpho.org/graphql` verified 14 active networks with distinct singleton addresses, requiring explicit codification of the 14-chain registry and formalization of Rule #06 to prevent cross-chain address collisions and silent `getLogs` failures.

---

## 1. Summary of Changes

| Section | Change | Motivation |
|---|---|---|
| **Version Header** | Bump `v1.02` → `v1.03` (dated 2026-10-29). | Reflects multi-chain registry expansion and Rule #06 codification. |
| **Rule #01 (Singleton Address Gate)** | Expand baseline list from 8 chains to 14 verified chains. | Ingests Tempo Mainnet, HyperEVM, World Chain, Katana, Monad, and Stable singletons. |
| **Rule #06 (NEW: Multi-Chain Singleton Resolution Invariant)** | Formalize strict multi-chain address registry and `eth_getCode` bytecode check before routing. | Prevents silent failure when clients assume Ethereum/Base singleton address on L2s/L3s. |
| **Metrics Baseline** | Update baseline figures: TVL $11.35B, Deposits $16.9B, Midnight >$200M, Arbitrum USDG $128.32M. | Accurately anchors daily delta analysis against verified protocol state. |
| **Mandatory Preflight Query** | Add Rule #06 registry invariant to preflight verification checklist. | Enforces systematic check on all 14 chains before publishing. |

---

## 2. Detailed Diff Specification

### A. New Rule #06
```markdown
### Rule #06 (Multi-Chain Singleton Resolution & 14-Chain Registry Invariant)
1. Always resolve Morpho Blue contracts using the verified 14-chain singleton registry:
   - Ethereum (1): `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`
   - Base (8453): `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`
   - Arbitrum One (42161): `0x6c247b1F6182318877311737BaC0844bAa518F5e`
   - OP Mainnet (10): `0xce95AfbB8EA029495c66020883F87aaE8864AF92`
   - Robinhood Chain (4663): `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`
   - Arc (5042): `0x34CD04070dD72b14E241112F6d83812Df5Af7fCD`
   - Unichain (130): `0x8f5ae9CddB9f68de460C77730b018Ae7E04a140A`
   - Polygon (137): `0x1bF0c2541F820E775182832f06c0B7Fc27A25f67`
   - Tempo Mainnet (4217): `0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97`
   - HyperEVM (999): `0x68e37dE8d93d3496ae143F2E900490f6280C57cD`
   - World Chain (480): `0xE741BC7c34758b4caE05062794E8Ae24978AF432`
   - Katana (747474): `0xD50F2DffFd62f94Ee4AEd9ca05C61d0753268aBc`
   - Monad (143): `0xD5D960E8C380B724a48AC59E2DfF1b2CB4a1eAee`
   - Stable (988): `0xa40103088A899514E3fe474cD3cc5bf811b1102e`
2. Never dispatch a transaction, flashloan, or log query to an address not verified in this registry or via live GraphQL + `eth_getCode`.
```

### B. Updated Preflight Checklist
```markdown
## Mandatory Preflight Query
*"Did I resolve the Morpho singleton per chain across the verified 14-chain registry (Rule #06) and verify bytecode (Rule #01), filter rankings to `listed: true` with a named TVL scope (Rule #02), tag the product line as Blue / Midnight / Vaults + curator (Rule #03), size headlines against specific on-chain markets (Rule #04), classify losses as core / curator / collateral, and classify any governance-token theft as wallet-custody vs protocol-contract (Rule #05)?"*
```
