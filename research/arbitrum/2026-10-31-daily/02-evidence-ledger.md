# 02 — Evidence Ledger (2026-10-31)

> Every factual statement in `00-tldr.md`, `01-build-with-all-products.md`, and `03-ecosystem-tech-stack-and-use-cases.md` is audited and categorized below under our empirical evidence hierarchy (Rule #74).

---

## 1. Evidence Classification Ladder

1. **`live-observation`**: Direct on-chain RPC query, API probe, or repository grep executed during this session.
2. **`primary-current`**: First-party announcement, regulatory approval, official SDK repo, or published technical docs released within the current observation window.
3. **`primary-historical`**: First-party data from prior verified sessions or immutable historical ledger events.
4. **`secondary`**: Independent tech journalism, trade press, or industry news aggregators.
5. **`unverified`**: Single-outlet claims or unconfirmed rumors awaiting primary proof.

---

## 2. Evidence Audit Matrix

| Fact / Claim | Evidence Tier | Source / Verification Method | Detailed Provenance |
|---|---|---|---|
| Arbitrum One Block `519,875,726` & `0.020000 Gwei` Base Fee | `live-observation` | Live `eth_getBlockByNumber` & `eth_gasPrice` RPC via `https://arb1.arbitrum.io/rpc` | Probed 2026-10-31 03:34:20 UTC. Confirms sub-cent fee floor under Nitro EVM. |
| Arbitrum One Chain ID = `42161` (`0xa4b1`) | `live-observation` | Live `eth_chainId` RPC probe | Probed 2026-10-31 03:34:20 UTC. Matches canonical Arbitrum One Mainnet. |
| DefiLlama Arbitrum One TVL = `$1.430B` | `live-observation` | Live `https://api.llama.fi/v2/chains` API query | Probed 2026-10-31 03:34:28 UTC. Arbitrum TVL confirmed at $1,429,743,643. |
| Aave v3 Arbitrum TVL = `$487.61M` | `live-observation` | Live `https://api.llama.fi/protocols` query | Probed 2026-10-31 03:34:40 UTC. Largest lending market on Arbitrum. |
| GMX EVM TVL = `$196.03M` | `live-observation` | Live `https://api.llama.fi/protocols` query | Probed 2026-10-31 03:34:55 UTC. Flagship decentralized perpetual venue. |
| Morpho Blue Arbitrum TVL = `$168.03M` | `live-observation` | Live `https://api.llama.fi/protocols` query | Probed 2026-10-31 03:34:55 UTC. Growing isolated market facility hosting USDG vaults. |
| Fluid Protocol TVL = `$153.08M` | `live-observation` | Live `https://api.llama.fi/protocols` query | Probed 2026-10-31 03:34:55 UTC. Lending ($128.92M) + DEX ($24.16M). |
| Uniswap v3 Arbitrum TVL = `$128.67M` | `live-observation` | Live `https://api.llama.fi/protocols` query | Probed 2026-10-31 03:34:40 UTC. Deep CLMM liquidity pool. |
| Pendle v2 Arbitrum TVL = `$53.61M` | `live-observation` | Live `https://api.llama.fi/protocols` query | Probed 2026-10-31 03:34:55 UTC. Yield-tokenization market. |
| ARB Token Price = `$0.1620` | `live-observation` | Live `https://coins.llama.fi/prices/current/coingecko:arbitrum` API query | Probed 2026-10-31 03:35:01 UTC. Current market valuation. |
| Stylus WASM Activation Freeze across One/Nova/Sepolia | `primary-historical` | Emergency Security Council action on Oct 2, 2026 (`ArbOwner.setWasmActivationGas(2^64 - 1)`) | Enacted via configuration; verified unaffected existing contracts and renewals. |
| `[Constitutional] AIP: Stylus Activation Contract` Under ArbOS 61 | `primary-current` | Arbitrum Governance Forum proposal (introduced late Oct 2026) | Establishes multisig activation gate with Trail of Bits network stability audit. Leverages ArbOS 61 native features. |
| BoLD Conflict Dispute Safeguard | `primary-current` | Arbitrum BoLD documentation & security updates | Protocol safeguard allows pausing L1 settlement if conflicting valid-looking proofs appear in same step. |
| Arbitrum Stablecoin Growth Program (2M ARB for USDG) | `primary-historical` | Arbitrum Foundation official portal & announcements (launched Oct 15, 2026) | 2,000,000 ARB reward pool; 200,000 ARB per protocol reaching $10M USDG TVL over 30 days. |
| ArbOS Elara Priority Gas Auctions & Fast Feed WebSocket | `primary-historical` | Arbitrum Nitro & Fast Feed documentation (`wss://arb1-txfeed.arbitrum.io/`) | Two 125ms PGA ordering rounds per 250ms block; 97% DAO treasury / 3% Dev Guild fee split. |
| `_brain/product-state.md` Refreshed Status | `live-observation` | Workspace state check | Refreshed 2026-10-31 09:53 +07; 8 active monorepo products, 5 pipeline products. |
