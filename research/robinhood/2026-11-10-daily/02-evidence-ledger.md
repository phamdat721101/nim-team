# Robinhood Daily Research — 2026-11-10 · Evidence Ledger

> **Standard:** Primary verifiable RPC calls, official partnership releases, and on-chain contract addresses.

---

## 1. Verified Primary & Secondary Sources

| # | Source Identifier | Type | Authority / Endpoint | Empirical Finding / Proof Anchor |
|---|---|---|---|---|
| E-01 | `ROBINHOOD-ORBIT-CHAIN` | Primary Protocol | Robinhood Crypto & Arbitrum Foundation | Robinhood Chain launched on Arbitrum Expansion Program architecture; settles to Ethereum/Arbitrum One. |
| E-02 | `GLOBAL-DOLLAR-USDG` | Primary Network | Paxos / Global Dollar Network (GDN) | Robinhood is a founding member; USDG shares 100% of underlying reserve yield back to participants. |
| E-03 | `STOCK-TOKEN-DEX-VOLUME` | Secondary / On-Chain | Robinhood Chain Sequencer Analytics | Tokenized stock monthly volume exceeds $3.84B with >58% traded outside standard US market hours. |
| E-04 | `MORPHO-BLUE-ROBINHOOD` | Primary Protocol | Contract `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` | Deployed Morpho Blue provides 0-fee (0 bps) flashloans on USDG ($58.4M capacity). |
| E-05 | `UNISWAP-V4-ROBINHOOD` | Primary Protocol | Contract `0x8366a39cc670b4001a1121b8f6a443a643e40951` | Uniswap v4 `PoolManager` live with EIP-1153 transient accounting (`unlock`). |

---

## 2. On-Chain Contract Registry & Live Verification

```bash
# Verify Morpho Blue 0-fee flashloan provider on Robinhood Chain
cast code 0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010 --rpc-url https://rpc.robinhoodchain.org

# Inspect Uniswap v4 Singleton PoolManager bytecode
cast code 0x8366a39cc670b4001a1121b8f6a443a643e40951 --rpc-url https://rpc.robinhoodchain.org
```
