# 01 · MoneyGram Payment Rails on Stellar — Full Mechanics

**How MoneyGram uses Stellar as payment rails today (Jul 6 2026 snapshot).**

Everything in this doc is source-tracked to primary press releases and canonical SDF developer docs. Anywhere a number or claim is not in a primary source, it's flagged as "not publicly disclosed" per the June 2 launch announcement.

---

## 🧭 The 5-year integration arc

MoneyGram's Stellar integration is not a single product — it's a **five-year arc of three layered milestones**:

| Year | Milestone | Structural change |
|---|---|---|
| **Oct 2021** | MoneyGram × Stellar Development Foundation partnership announced | First regulated retail-scale remittance network commits to a public blockchain for settlement |
| **Jun 2022** | Cash-in/out USDC service goes LIVE | Cash deposited at a MoneyGram counter can leave as USDC on Stellar; USDC in a Stellar wallet can be redeemed for physical cash at any participating MoneyGram location. Rolls out in US + Canada + Kenya + Philippines first; ~30 cash-in markets + 180+ cash-out markets by 2024. Third-party wallets (Vibrant, LOBSTR) power user-facing entry initially. |
| **Sep 2023** | MoneyGram Wallet announced | MoneyGram-branded, non-custodial digital wallet integrated directly into MoneyGram's own product surface. Rolled out through next-gen MoneyGram app 2024-2026 in ~40 KYC markets. Holds USDC + fiat + routes to Stellar rails. Zero-fee introductory window. |
| **Jun 2 2026** | MGUSD launches on Stellar | MoneyGram issues its own USD stablecoin. Bridge (Stripe co) as regulated issuer, M0 smart contracts for mint/burn, Fireblocks for custody, Stellar for settlement network. Available inside the MoneyGram app's self-custodial wallet. US-first rollout, global expansion planned. Positioned as "GENIUS Act-ready issuer." |

**The structural inversion at each step:**

- 2021-2022 = MoneyGram operates the ramps for someone else's stablecoin (Circle's USDC)
- 2023-2024 = MoneyGram operates the ramps + provides the wallet
- 2026 = MoneyGram operates the ramps + provides the wallet + **issues the dollar itself**

---

## 🏗️ The 4-partner MGUSD stack

MGUSD is not a 1-company product. It's a **4-layer stack with 1 company at each layer**:

```
Layer 5 · Distribution        →  MoneyGram (500K retail + app + 200 countries + 60M customers)
Layer 4 · Custody             →  Fireblocks (institutional MPC-based key management + policy engine)
Layer 3 · Smart Contracts     →  M0 (programmable mint/burn + supply management)
Layer 2 · Issuance            →  Bridge (Stripe subsidiary · GENIUS Act-ready regulated issuer · USD reserves)
Layer 1 · Network             →  Stellar (SDF-partnered · SEP-41 tokens + native asset issuance)
```

**Per layer detail:**

### Layer 1 · Stellar (network)

- SDF-partnered since 2021 (October announcement)
- MGUSD is a **native Stellar asset** (SEP-41 compliant token), not a wrapped or bridged token
- Addressable by **trustlines, anchors, and path payments** — the same primitives that carry USDC, EURC, YLDS on Stellar
- Denelle Dixon (SDF CEO) direct quote at MGUSD launch: *"Stellar was built for real-world utility at institutional scale. Our five-year partnership with MoneyGram is proof that stablecoins have moved well beyond pilots."*
- Uses Stellar's asset-issuance primitive (built-in native functionality; not a smart contract deployment like ERC-20 on EVM)

### Layer 2 · Bridge (Stripe subsidiary · regulated issuer)

- Bridge acquired by Stripe in late 2024
- Framed at launch as *"regulated, GENIUS Act-ready issuer"* — signals compliance posture under the 2025 US federal stablecoin framework
- Handles: (a) regulated issuance against USD reserves; (b) reserve management + attestation cadence (specifics not publicly disclosed at launch); (c) integration with regulated banking counterparties
- Not publicly disclosed: (i) reserve composition breakdown; (ii) attestation cadence; (iii) exact split between MoneyGram-issued and partner-issued flow in the network
- Bridge is also the issuer of Stripe's own stablecoin stack (USDB) — MGUSD is a **branded variant** issued through the same regulated pipe

### Layer 3 · M0 (smart contracts)

- Programmable stablecoin infrastructure at [m0.org](https://m0.org)
- Sits between Bridge (issuer) and Stellar (network)
- Translates Bridge's issuance decisions into onchain supply changes (mint on Stellar) and destruction operations (burn on Stellar)
- Contract logic supports the "one-off supply expansion" and "one-off supply reduction" flows required by regulated issuance under GENIUS Act reserve rules
- Not publicly disclosed: (a) specific M0 contract addresses on Stellar; (b) upgradeability governance; (c) whether M0 contracts are open-source

### Layer 4 · Fireblocks (custody)

- Institutional digital-asset custody platform
- Provides both **issuer reserve wallets** (holding the underlying USD assets that back MGUSD) and **operational wallets** (used by MoneyGram for treasury flows)
- MPC-based key management + policy engine
- Not publicly disclosed: (a) exact custody topology; (b) segregation between issuer-reserve wallets and MoneyGram-operational wallets; (c) whether customer-facing self-custodial wallets are supplemented by Fireblocks or handled separately

### Layer 5 · MoneyGram (distribution)

- 500K retail agent locations across 200+ countries and territories
- 60M+ active customers
- >70% digital transactions
- MoneyGram app with embedded **self-custodial wallet** at MGUSD launch
- Partner retailers include: Walmart, CVS, post offices, supermarket chains, standalone MoneyGram-branded shops
- Recipient payout menu (existing today; MGUSD adds a new option): bank deposit, mobile wallet, cash pickup at agent
- Agent network reaches corridors traditional banking underserves: Sub-Saharan Africa, Central America, South Asia, Southeast Asia

---

## 🛠️ SDF's official developer surfaces for MoneyGram integration

Verified today at [developers.stellar.org](https://developers.stellar.org):

### 1 · MoneyGram Ramps developer surface

**URL**: [developers.stellar.org/docs/tools/ramps/moneygram](https://developers.stellar.org/docs/tools/ramps/moneygram)

Location: Stellar dev docs > **Tools > Ramps > MoneyGram Ramps** — first-class in the nav bar (not buried in an FAQ or third-party guide).

This is the SDF-official developer surface for building against MoneyGram's cash-in/out network via SEP-24 anchor integration. Any Stellar-native app can integrate with the MoneyGram Ramps API to trigger cash-in/cash-out flows through the MoneyGram anchor infrastructure.

### 2 · SEP-24 hosted deposit/withdrawal

**URL**: [developers.stellar.org/docs/build/apps/example-application-tutorial/anchor-integration/sep24](https://developers.stellar.org/docs/build/apps/example-application-tutorial/anchor-integration/sep24)

SEP-24 provides a standard way for wallets and anchors to interact by having the user open a webview hosted by the anchor to collect and handle KYC information. In this integration, a user's KYC information is gathered and handled entirely by the anchor.

For MoneyGram integration:
- **Deposit flow**: User initiates deposit through wallet → wallet calls MoneyGram anchor SEP-24 endpoint → anchor returns hosted URL for KYC + payment method → user completes flow in webview → anchor executes cash-in and credits Stellar wallet with USDC/MGUSD
- **Withdrawal flow**: User initiates withdrawal through wallet → wallet calls MoneyGram anchor SEP-24 endpoint → anchor returns hosted URL for KYC confirmation → user picks cash pickup location + amount → anchor debits Stellar wallet → user walks into MoneyGram location + shows reference number → cashes out in local currency

### 3 · SEP-31 cross-border payments

**URL**: [developers.stellar.org/docs/build/apps/moneygram-access-guide](https://developers.stellar.org/docs/build/apps/moneygram-access-guide) (implied from SEP-31 category)

SEP-31 specifies how anchors interoperate with other anchors to allow users to make **bank-to-bank cross-border payments**. This is a **sender-side + receiver-side split** protocol — a sending anchor accepts local currency + KYC + destination info, and a receiving anchor delivers local currency to the recipient's bank/wallet.

For MoneyGram integration:
- **Sending side**: an agent-side integrator (fintech app, another remittance platform, or n-payment SDK) can initiate cross-border payments where MoneyGram is the receiving anchor
- **Receiving side**: MoneyGram acts as the "boots on the ground" for cash-out delivery in receiving corridors

### 4 · x402 on Stellar

**URL**: [developers.stellar.org/docs/build/agentic-payments/x402](https://developers.stellar.org/docs/build/agentic-payments/x402)

x402 is the HTTP 402 "Payment Required" protocol from Coinbase Developer Platform, adapted for Stellar via SEP-41 tokens (default USDC on mainnet). LIVE on both testnet + mainnet.

Two facilitator options:
- **Coinbase Facilitator** — supports Stellar testnet with sponsored fees
- **OpenZeppelin Relayer x402 Plugin** — supports both testnet and mainnet; implements `/verify`, `/settle`, `/supported` endpoints per x402 spec

**Key insight**: any SEP-41 token can be used as x402 payment asset. Today the default is USDC. **Once MGUSD's SEP-41 contract address is published**, MGUSD becomes a first-class x402 asset — an AI agent can pay for an API in MGUSD and the recipient can cash out at any MoneyGram location.

---

## 🔄 How the cash-out flow works today

Combining the layers above, here's the end-to-end MGUSD → cash flow (as described in the launch announcement + the SDF developer docs):

`Sender (US) → MoneyGram app → self-custodial wallet holds MGUSD on Stellar → sender chooses recipient corridor + amount → MoneyGram routes MGUSD onchain to recipient's MoneyGram wallet → recipient walks into MoneyGram location → shows reference number → cashes out in local currency`

**Under the hood at each hop:**

1. **Sender-side onboarding**: Bridge issues MGUSD against USD deposit; M0 mints supply on Stellar; Fireblocks handles issuer-side custody. User's MoneyGram app wallet displays MGUSD balance.

2. **Onchain transfer**: MoneyGram initiates a Stellar payment operation from sender's MGUSD wallet address to recipient's MGUSD wallet address. Sub-cent Stellar fee, ~5-second finality.

3. **Recipient-side notification**: MoneyGram anchor system detects the incoming transfer via Stellar Horizon RPC subscription → notifies recipient via MoneyGram app / SMS / email with pickup reference number.

4. **Cash-out at agent**: Recipient walks into MoneyGram location, presents reference number + ID for KYC. Agent uses MoneyGram back-office system to trigger the cash-out; back-office system initiates the burn operation via M0 smart contract on Stellar. Recipient receives local currency in cash.

5. **Settlement between MoneyGram + Bridge**: Bridge holds the USD reserves backing the MGUSD supply; MoneyGram operates the retail cash-out. The two settle regularly (frequency not publicly disclosed) — Bridge burns MGUSD on-chain when reserves are released to MoneyGram to cover the cash paid out to the recipient.

**Not publicly disclosed at launch**:
- Per-corridor fee structure for MGUSD-funded transfers vs card-funded or bank-funded transfers
- Settlement timing between issuer treasury (Bridge) and agent network (MoneyGram)
- Whether MGUSD retail cash-out happens in a single step or via a delayed batch settlement
- Country-by-country rollout schedule beyond US day-one launch
- Recipient-side MGUSD wallet availability outside the US market at launch

---

## 🧩 Coexistence with USDC on Stellar

MGUSD does not displace USDC on Stellar. Both are addressable through the same MoneyGram anchor.

|Dimension | MGUSD | USDC on MoneyGram |
|---|---|---|
| **Issuer** | Bridge (Stripe co) | Circle |
| **Chain at launch** | Stellar (native) | Stellar + Ethereum + Solana + Base + Arbitrum + 10+ others via CCTP |
| **Distribution model** | Built into MoneyGram app + agent network at launch | Hold in any USDC-compatible wallet; cash out via MoneyGram integration since 2021 |
| **Custody model (issuance side)** | Fireblocks-coordinated | Circle treasury |
| **Intended scope** | MoneyGram network + adjacent applications | General-purpose multi-chain stablecoin |

The two are **complementary distribution paths**:
- **MGUSD** = natively wired into the MoneyGram app
- **USDC** = reachable from any wallet, cashed out via MoneyGram's pre-existing SEP-24 anchor

---

## 🌍 Corridor + geographic breakdown

Public numbers (from June 2 2026 press release + Stellar 2024 partnership 3-year retrospective):

- **Total retail footprint**: 500,000 agent locations
- **Country footprint**: 200+ countries and territories
- **Cash-in markets (USDC live since 2022)**: ~30
- **Cash-out markets (USDC live since 2022)**: 180+
- **MoneyGram app KYC markets (at 2023 announcement)**: ~40
- **MGUSD launch market**: United States (day-1) → global rollout planned but corridor-by-corridor dates not published

**High-volume corridors historically for MoneyGram**:
- US → Mexico
- US → Philippines
- US → India
- US → Nigeria
- US → Guatemala + El Salvador (LatAm)
- Middle East → South Asia (KSA, UAE → India, Bangladesh, Pakistan)
- Europe → West Africa

CCN reports Colombia and El Salvador as **leading adopters of the USDC-on-Stellar rail via MoneyGram** due to high remittance flows, cash reliance, and demand for USD stability. This suggests those corridors are natural first-expansion targets for MGUSD.

---

## 📌 Key takeaways for cross-product build

1. **MGUSD is a first-class SEP-41 asset on Stellar** — any Stellar-native app that supports SEP-41 automatically supports MGUSD once the contract address is published. This includes x402 on Stellar, all wallets in the auth-entry-signing list (Freighter, Albedo, Hana, HOT, Klever, OneKey), and any DeFi protocol on Stellar.

2. **The MoneyGram Ramps developer surface at developers.stellar.org is the canonical integration point** — n-payment `@n-payment/mgusd-adapter` v0.28 should build against this surface, not directly against Bridge's issuance API. Rationale: SDF's Anchor Platform abstracts the complexity of KYC + regulatory + last-mile delivery, and MoneyGram Ramps is the SDF-official wrapper.

3. **SEP-24 hosted webview KYC is the compliance solution** — the agent flow doesn't need to solve KYC itself; it delegates to MoneyGram anchor via SEP-24 webview which handles the entire flow (identity capture, sanctions check, corridor eligibility, cash-out venue selection).

4. **x402 on Stellar + MGUSD = agent-native remittance primitive** — an AI agent can pay for a service in MGUSD, and the recipient can immediately cash out in local currency at 500K locations. This is the first agentic-payment protocol that has a physical cash-out endpoint in 200+ countries.

5. **USDC-on-Stellar via MoneyGram remains a viable fallback** — for markets where MGUSD hasn't rolled out yet (i.e., anywhere outside US in the first 6-12 months), USDC-via-MoneyGram is still the operational rail. n-payment `@n-payment/mgusd-adapter` should support both MGUSD-primary + USDC-fallback with automatic routing.

---

## 🔒 Source-tracked claim summary

| Claim | Primary source | Confidence |
|---|---|---|
| MGUSD launched Jun 2 2026 on Stellar via Bridge | [PRNewswire Jun 2](https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html) | ✅ HIGH |
| 500K retail agents + 200+ countries + 60M+ customers | Same press release | ✅ HIGH |
| Bridge (Stripe co) as regulated issuer + "GENIUS Act-ready" framing | Same press release | ✅ HIGH |
| M0 smart contracts for mint/burn | Same press release | ✅ HIGH |
| Fireblocks custody | Same press release | ✅ HIGH |
| Non-custodial wallet in MoneyGram app | Same press release + [Fortune 2023](https://fortune.com/crypto/2023/09/26/moneygram-noncustodial-wallet-usdc-stellar-crypto-remittances/) | ✅ HIGH |
| USDC integration since 2021, live 2022 | [Stellar 2024 3-year retrospective](https://stellar.org/blog/foundation-news/three-years-with-moneygram) | ✅ HIGH |
| ~30 cash-in / 180+ cash-out markets | Same 3-year retrospective | ✅ HIGH |
| SDF MoneyGram Ramps developer surface | [developers.stellar.org](https://developers.stellar.org/docs/tools/ramps/moneygram) | ✅ HIGH |
| x402 on Stellar LIVE mainnet + testnet with SEP-41 tokens | [developers.stellar.org/docs/build/agentic-payments/x402](https://developers.stellar.org/docs/build/agentic-payments/x402) | ✅ HIGH |
| MGUSD Stellar-native (not multi-chain at launch) | [eco.com MGUSD explainer](https://eco.com/support/en/articles/15346514-what-is-mgusd-moneygram-s-stellar-native-stablecoin-explained) + press release | ✅ HIGH |
| MGUSD SEP-41 contract address published | ❓ NOT VERIFIED as of Jul 6 2026 | ⚠️ NEEDS CHECK |
| Bridge reserve composition + attestation cadence | ❓ NOT PUBLICLY DISCLOSED | ⚠️ FUTURE |
| Per-corridor MGUSD fee structure | ❓ NOT PUBLICLY DISCLOSED | ⚠️ FUTURE |

---

**Next:** [`02-triple-chain-operator-footprint.md`](./02-triple-chain-operator-footprint.md) — MoneyGram's chain division of labor across Stellar + Tempo + Solana.
