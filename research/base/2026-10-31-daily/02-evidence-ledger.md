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
| Base L2 Block `53,313,374` & `0.005 Gwei` Base Fee | `live-observation` | Live `eth_getBlockByNumber` & `eth_gasPrice` RPC via `mainnet.base.org` | Probed 2026-10-31 03:08:15 UTC. Confirms sub-cent fee stability under EIP-4844 blobs. |
| DefiLlama Base DeFi TVL = $5.844B | `live-observation` | Live `https://api.llama.fi/v2/chains` API query | Probed 2026-10-31 03:08:22 UTC. Base TVL confirmed at $5.844B (-3.4% 7d delta). |
| Morpho Blue Base TVL = $4.321B | `live-observation` | Live `https://api.llama.fi/protocol/morpho` API query | Probed 2026-10-31 03:08:46 UTC. Accounts for 73.9% of Base's total DeFi TVL. |
| Aerodrome (Aero) Base TVL = $348M | `live-observation` | Live `https://api.llama.fi/protocol/aerodrome` API query | Probed 2026-10-31 03:08:46 UTC. TVL at $0.348B following 7-chain unified DEX merger. |
| Aave v3 Base TVL = $491M | `live-observation` | Live `https://api.llama.fi/protocol/aave-v3` API query | Probed 2026-10-31 03:08:46 UTC. TVL at $0.491B on Base. |
| Live Asset Prices (ETH $2,243.61, cbBTC $77,277, AERO $0.6260, VIRTUAL $0.5949) | `live-observation` | Live CoinGecko API probe | Simple price endpoint queried 2026-10-31 03:08:22 UTC. |
| Coinbase Agentic Wallet AWS Nitro MPC Enclave Architecture | `primary-current` | Coinbase Developer Platform (CDP) Docs & Official Announcement | Confirms hardware enclave MPC key management paired with ERC-4337 Smart Accounts and session caps. |
| Virtuals Protocol Agent Commerce Protocol (ACP) Scale | `primary-current` | Virtuals Protocol official documentation & dashboard | Modular EconomyOS, G.A.M.E protocol, and hundreds of millions in cumulative aGDP on Base. |
| `n-payment` `src/adapters/x402.ts` Missing Pre-Sign Cap | `live-observation` | Line-by-line inspection of `/Users/phamdat/payment/n-payment/src/adapters/x402.ts` | Lines 84, 102, 116 confirm unbounded challenge amount parsing, balance check only, and immediate transmission. |
| `_brain/product-state.md` Refreshed Status | `live-observation` | Script execution `scripts/product-status.sh` | Refreshed 2026-10-31 09:53 +07; 8 active monorepo products, 5 missing on box. |
| Mastercard AP4M Named Pilot with Base | `primary-historical` | Mastercard official press release (Oct 20, 2026) | Verified primary in prior session; Base operates as named L2 pilot partner. |
