# 01 — FAssets + Flare's Interoperable Asset Products (IAP) 4-layer stack

## The 4-layer stack (visualization)

```
┌─────────────────────────────────────────────────────────────────┐
│ Layer 4: XRPFi dApp ecosystem (user-facing yield surface)       │
│   Firelight staking · Enosys DEX · Sceptre lending · Doppler    │
│   D'CENT Wallet (720K app users · 330K hardware)                │
│   Bifrost Wallet · Hex Trust custody · Hyperliquid FXRP/USDC    │
└─────────────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────────────┐
│ Layer 3: PMW — Protocol Managed Wallets (Flare 2.0; Sep 1)      │
│   Smart contract on Flare assembles + signs XRPL transactions   │
│   Private keys generated inside FCC TEE enclave (never leave)   │
│   Verifiable on Flare consensus                                 │
└─────────────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────────────┐
│ Layer 2: FSA — Flare Smart Accounts                             │
│   XRPL wallet controls Flare via XRPL Payment tx (no FLR needed)│
│   Each XRPL address → dedicated Flare smart-contract wallet     │
│   D'CENT LIVE integration; Xaman compatible                     │
└─────────────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────────────┐
│ Layer 1: FAssets — trustless bridge asset system                │
│   FXRP = 1:1 ERC-20 wrap of XRP on Flare                        │
│   Trust-minimized: FDC + FTSO + agent-collateral (FLR + XRP)    │
│   155M+ FXRP minted · $200M XRP TVL · $440M ecosystem           │
└─────────────────────────────────────────────────────────────────┘
```

## Layer 1 — FAssets (the core IAP protocol)

**What it is**: trustless bridge system that brings non-smart-contract assets (XRP, BTC, DOGE) into Flare's EVM DeFi as ERC-20 tokens.

**FXRP mechanics (5-step flow)**:

1. **User initiates XRP tx on XRPL** — sends XRP to designated agent-controlled address
2. **FDC (Flare Data Connector) verifies** — cryptographic attestation the XRPL tx happened + amount confirmed
3. **FXRP minted on Flare** — 1:1 ERC-20 issued backed by:
   - **Agent collateral in FLR** (~150-200% over-collateralization)
   - **Verified XRP holding** on XRPL (locked at agent address)
   - **FTSO price feed** for real-time FLR/XRP ratio monitoring
4. **DeFi-usable on Flare** — Firelight staking, Enosys DEX pairs, Sceptre lending, Doppler vaults
5. **Redeemable** — burn FXRP → agent releases XRP back on XRPL to user's specified address

**Traction (Jul 2026)**:
- **155M+ FXRP minted** (~$300M USD equivalent at $2.00 XRP)
- **~$200M XRP TVL** anchoring **$440M XRPFi ecosystem**
- **28% growth** over reporting period
- **3.4M+ FXRP DeFi transactions**
- **~16.5K unique users**
- **Flare = largest XRPFi ecosystem globally**
- **FXRP bridged to HyperEVM** (Jan 21 2026) → first XRP spot market on Hyperliquid runs on FXRP

**FAssets v1.3 (latest)**: direct FXRP minting via memo Payment transaction on XRPL — no separate FAssets Portal step required. This is the primitive Pham's `n-payment/src/flare/direct-minting.ts` ships.

## Layer 2 — Flare Smart Accounts (FSA)

**What it is**: XRPL wallet controls a dedicated Flare smart-contract account without holding FLR.

**How it works**:
- Each XRPL address gets a personal smart-contract wallet on Flare (deterministic derivation)
- XRPL address controls Flare wallet **via XRPL Payment transactions** with encoded memos
- The memo encodes the desired Flare operation (mint FXRP, deposit vault, redeem, etc.)
- Flare relays the memo to the smart-contract wallet, which executes on Flare

**Direct quote from Flare docs**: *"Flare Smart Accounts allow XRPL users to perform actions on the Flare chain without owning any FLR tokens. Each XRPL address is assigned a unique personal account (smart contract wallet) on Flare, which only that XRPL address can control through Payment transactions on the XRP Ledger."*

**Live integrations**:
- **D'CENT Wallet** — 330K+ hardware + 720K+ app users; introduced "one-flow institutional yield" for XRP holders
- **Xaman** — XRPL native wallet compatibility
- **Bifrost Wallet** — staking-friendly UX

**Killer property for agent developers**: agent operates entirely from an XRPL wallet's perspective. Doesn't need to hold FLR. Every action is a Payment tx on XRPL that Flare interprets.

## Layer 3 — Protocol Managed Wallets (PMW)

**What it is** (Flare 2.0 NEW; Sep 1 mainnet target post-Songbird canary Jul 13-14):

Smart contract on Flare directly assembles + signs actual XRPL (and BTC) transactions. Private keys generated inside FCC TEE enclave, never leave.

**Direct quotes**:

- **eli5defi Substack Jul 8**: *"A smart contract on Flare can now assemble and sign actual Bitcoin and XRPL transactions, no bridge, no wrapped token, no human clicking approve, no custodian holding keys."*
- **Hackernoon Jul 9**: *"Inside those enclaves, private keys are generated and never leave. That lets a protocol on Flare hold and operate an account on an external network such as XRPL, while everyone else can still verify, on Flare, that whatever the enclave did was authorised and happened as claimed."*
- **Flare Foundation Jul 6**: *"Flare 2.0 set out three things Flare wanted to expand without giving up decentralization: cross-chain execution, high-integrity data, and substantial compute. It names two ways to deliver them, both built on TEEs and Flare's data protocols. Protocol Managed Wallets would handle cross-chain execution."*

**Difference vs FAssets**:
- **FAssets** = wraps XRP as FXRP on Flare (need to redeem back)
- **PMW** = Flare smart contract IS an XRPL account (no wrapping; native XRPL transactions from Flare consensus)

**Effect**: agents can hold + spend XRP directly, natively, on XRPL — with all logic living on Flare. Cross-chain treasury without bridging round-trips.

**Availability**: Sep 1 2026 mainnet target (per today's v3.11-interim tracking; STP.13 voting closes Sat Jul 12; Songbird canary Jul 13-14 if approved; mainnet Sep 1 conditional).

**Hackathon implication**: PMW mainnet ships **after** the Summer Signal hackathon window. AgenticFAssets can (a) demo PMW on Songbird canary if timing aligns OR (b) use FSA-based redemption path as PMW fallback for demo, position PMW as production upgrade in Q3.

## Layer 4 — XRPFi dApp ecosystem

**Firelight** (staking) — 65M FXRP cap, 99.6% utilization sustained (largest active vault in ecosystem; institutional-yield focus)

**Enosys** (DEX) — FXRP/WFLR spot pairs + concentrated liquidity; $1.15 per FXRP recent quote at 22K volume/24h

**Sceptre** (lending) — deposit FXRP as collateral + borrow stablecoins; institutional-grade risk parameters

**Doppler Finance** (vaults) — XRPL-native lending protocol; XRP 3.2% APR / RLUSD 8% APR; Fireblocks + BitGo + Copper custody

**D'CENT Wallet integration** — hardware wallet + app; "one-flow institutional yield" (XRPL Payment → FXRP mint → Firelight deposit in one signature)

**Hex Trust** — institutional custody + FXRP-backed structured products

**Hyperliquid** — first XRP spot market (FXRP/USDC pair) via Bridge tab in FAssets Portal Jan 21 2026

## The full IAP stack composition for AgenticFAssets

```
Agent detects XRPL treasury surplus
       ↓ (Layer 2 FSA — Payment tx with memo)
Flare Smart Account receives + interprets
       ↓ (Layer 1 FAssets — mint via FDC attestation)
FXRP minted on Flare (backed by FLR + XRP collateral)
       ↓ (Layer 4 XRPFi — Firelight deposit)
Yield accrues in FXRP + FLR rewards
       ↓ (loop; poll Stellar MGUSD balance via OpenX-S monitoring)
Redeem trigger: Stellar MGUSD < floor
       ↓ (Layer 3 PMW — Sep 1 mainnet target; FSA fallback for demo)
XRPL redemption tx signed by Flare consensus (PMW) or FSA (fallback)
       ↓
XRP returns to XRPL treasury
       ↓ (n-payment SDK — XRPL AMM v2 swap)
XRP → RLUSD via XRPL AMM v2 (XLS-547)
       ↓ (Wormhole NTT bridge; already shipped in n-payment)
RLUSD → Stellar → MGUSD
       ↓
OpenX-S seller MGUSD balance refilled
```

## Why this composition is the killer submission

1. **All 4 layers active in one demo cycle** — no other submission will hit this
2. **Cross-chain settlement across 3 chains** (XRPL + Flare + Stellar) via n-payment SDK production code
3. **Institutional-narrative fit** — enterprise treasury automation
4. **PMW showcase timing** — perfect if Songbird canary Jul 13-14 activates before hackathon deadline; falls back gracefully otherwise

## References + canonical sources

- FAssets: [flare.network/products/fassets](https://flare.network/products/fassets)
- FAssets dev docs: [dev.flare.network/fassets/overview](https://dev.flare.network/fassets/overview)
- FSA: [flare.network/products/flare-smart-accounts](https://flare.network/products/flare-smart-accounts)
- PMW mechanics: [eli5defi.substack](https://eli5defi.substack.com/p/flare-confidential-compute-fcc-the) + [hackernoon](https://hackernoon.com/inside-flare-confidential-compute-tees-protocol-managed-wallets-and-the-xrp-defi-bet)
- XRPFi Portal: [xrpfi.flare.network](https://xrpfi.flare.network/)
- D'CENT integration: [flare.network/news/flare-and-dcent](https://flare.network/news/flare-and-dcent-bring-one-flow-institutional-yield-to-xrp-holders-worldwide)
- Existing n-payment Flare code: `/Users/phamdat/payment/n-payment/src/flare/` (8 files ~84K LOC)
