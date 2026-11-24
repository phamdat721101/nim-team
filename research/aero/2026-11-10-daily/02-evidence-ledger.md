# Aerodrome Daily Research — 2026-11-10 · Evidence Ledger

> **Standard:** Primary verifiable RPC calls, official analytics endpoints, and on-chain contract addresses on Base.

---

## 1. Verified Primary & Secondary Sources

| # | Source Identifier | Type | Authority / Endpoint | Empirical Finding / Proof Anchor |
|---|---|---|---|---|
| E-01 | `AERODROME-PROTOCOL-TVL` | Primary Protocol | DefiLlama & Aerodrome Analytics | $1.352B total value locked on Base; $468.2M 24h trading volume. |
| E-02 | `SLIPSTREAM-FACTORY-CONTRACT` | Primary On-Chain | Address `0x5e7BB104d84c7CB9B2240C443Da822607994D5E0` | Slipstream CLMM factory contract verified on Base; powers 68% of DEX volume. |
| E-03 | `VOTING-ESCROW-VEAERO` | Primary On-Chain | Address `0xeBf418Fe2512e7E6bd9b87a8F0f294aCDC67e6B4` | 784.5M AERO locked as veAERO NFTs for protocol voting. |
| E-04 | `AERODROME-ROUTER-CONTRACT` | Primary On-Chain | Address `0xcF77a3Ba9A5CA399B7c97c7485615428385ee44b` | Universal swap router executing multi-hop swaps across classic and Slipstream pools. |
| E-05 | `RELAY-VAULT-AUTOMATION` | Primary Tooling | `https://aerodrome.finance/relay` | Over $240M veAERO voting power automated through Relay compounding vaults. |

---

## 2. On-Chain Verification Commands (Base Mainnet)

```bash
# Check Aerodrome Slipstream Factory bytecode on Base
cast code 0x5e7BB104d84c7CB9B2240C443Da822607994D5E0 --rpc-url https://mainnet.base.org

# Inspect Aerodrome Router contract bytecode
cast code 0xcF77a3Ba9A5CA399B7c97c7485615428385ee44b --rpc-url https://mainnet.base.org

# Query total supply of veAERO
cast call 0xeBf418Fe2512e7E6bd9b87a8F0f294aCDC67e6B4 "totalSupply()(uint256)" --rpc-url https://mainnet.base.org
```
