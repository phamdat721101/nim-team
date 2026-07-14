# 02 — Doppler + SOIL Deep-Dive (verified)

All facts below are from primary/verified sources (protocol sites, docs, D'CENT integration posts, launch coverage) as of 2026-07-13.

## Doppler Finance

- **What**: *"the institutional-grade yield protocol natively built on the XRP Ledger."* Deposit **XRP (~3.2% APR)** or **RLUSD (~8% APR)** into Doppler Vaults; yield via **CeDeFi (live)**, DeFi, and RWA strategies. (doppler.finance, doppler-finances.com)
- **Custody**: *"custody secured by **Fireblocks, BitGo, and Copper**"* — partnered custody providers with continuous proof-of-reserve. Messari: *"XRPfi... requires **centralized custody and offchain execution**"* → **CeDeFi, not trustless.**
- **XRP Vault mechanics** (docs.doppler.finance): deposit XRP directly on XRPL into the vault; **withdrawal = 7-day withdrawal period** after request, then **batch-processed ~01:00 UTC**; returns **auto-compounded** (position grows without manual action); depositors earn **Doppler Points (DP)**; **no platform fees** (only network fees).
- **RLUSD Vault**: *"the moment your RLUSD lands, yield is reinvested automatically — principal and interest grow together, denominated in RLUSD."* RLUSD vault accepts deposits on XRPL **or** Ethereum.
- **Distribution**: available directly in **D'CENT wallet** (no separate app).
- **Model summary**: diversified institutional strategies (arbitrage, basis trading via audited trading partners), flexible-ish (7-day exit), auto-compound, custody-backed.

## SOIL Protocol

- **What**: *"the **first compliance-first / regulated yield protocol on XRPL** — delivering **fixed yield on both RLUSD and XRP** through vaults backed by U.S. Treasuries, private credit, and institutional loans. No algorithms. No bridges."* (soil.co, xrpl.soil.co, app-soil.com)
- **APR**: **5-8% fixed APR** (D'CENT: *"Soil pays the most but locks your XRP for a set period"*; decrypt: target ~8% APR).
- **Backing (RWA)**: short-term **U.S. Treasuries, money-market funds, crypto hedge-fund loans, private credit strategies** — real-world yield, not algorithmic.
- **Operator + regulation**: developed by **ORQO Group**; *"operates through **licensed Funds in the EU, US and other jurisdictions**, structured for full regulatory compliance."*
- **Mechanics**: uses **permissioned Single Asset Vaults (SAVs) + fixed-term lending rules**; aggregates RLUSD from institutional lenders (family offices, fund managers); pooled capital deployed into MMFs + private credit. **Fixed-term lock** on deposits.
- **Risk stance**: *"No Smart Contract Risk — XRPL's built-in transaction logic removes the attack surface of EVM smart contracts."* No bridges.
- **Loyalty**: **SEED points** (APR boosts in future vaults).
- **Traction**: launched on XRPL; first **$1M pools filled in <72 hours** (repeatedly).
- **Permissioning**: as a *regulated, compliance-first* protocol with *permissioned* SAVs and *licensed funds*, deposits are gated to approved/KYC'd participants — the key integration constraint.

## The canonical 3-way comparison (D'CENT, adapted)

| Dimension | native XLS-65 SAV | Doppler | SOIL |
|---|---|---|---|
| **Live on XRPL mainnet** | ⏳ amendment-gated | ✅ | ✅ |
| **Assets** | RLUSD (via SDK) | XRP + RLUSD | XRP + RLUSD |
| **APR** | market | XRP ~3.2% / RLUSD ~8% | **5-8% fixed** |
| **Yield source** | on-ledger | CeDeFi / DeFi / RWA (diversified) | RWA (Treasuries + private credit + MMFs) |
| **Custody / trust** | **self-custodial** | **CeDeFi** (Fireblocks/BitGo/Copper) | **regulated funds** (ORQO, licensed) |
| **Liquidity** | vault redeem | **7-day** withdrawal (batch) | **fixed-term lock** |
| **Permissioning** | none | account/CeDeFi (verify) | **KYC / whitelist** |
| **Rate type** | variable | variable | **fixed** |
| **Best for** | trust-minimized (post-activation) | flexible agent surplus | highest yield on locked surplus |

## The risk model (what the adapter must expose)

Each source is tagged with a `custody` trust level and liquidity/permission constraints so the policy engine + caller can make an informed choice:

- `custody: 'self'` (native SAV) — lowest counterparty risk, but amendment-gated.
- `custody: 'cedefi'` (Doppler) — custodian counterparty risk (Fireblocks/BitGo/Copper), off-chain execution risk, 7-day illiquidity.
- `custody: 'regulated-fund'` (SOIL) — fund/issuer counterparty risk (ORQO + underlying RWA), term-lock illiquidity, **permissioned entry**.

**None are risk-free or trustless.** The honest positioning for the SDK: *n-payment lets an agent earn yield on idle XRPL treasury via the live XRPFi protocols, with the trust model and liquidity constraints of each source made explicit in the adapter metadata and enforced by the policy engine — it does not claim these are trustless DeFi yields.*

## Integration-shaping conclusions

1. **Doppler is the primary agent-integrable target** — CeDeFi but 7-day-flexible, XRP + RLUSD, in D'CENT (suggesting a defined deposit path). Likely a direct XRPL Payment to a vault/custody address (per docs) — **T0 confirms**.
2. **SOIL is secondary / operator-assisted** — highest fixed yield but **term-locked + KYC-permissioned**. Best suited to a KYC'd operator treasury, not a fully-autonomous agent wallet, unless T0 finds a permissionless programmatic path. Ships as quote + operator-assisted deposit if permissioning blocks autonomy.
3. **Both are earn-on-surplus** — neither can fund a just-in-time payment. The treasury design must keep a liquid buffer and treat yield as surplus deployment only.
4. **Native SAV is the trust-minimized future default** — ship it behind a sub-flag; it becomes the preferred `custody: 'self'` source once XLS-65 activates.
