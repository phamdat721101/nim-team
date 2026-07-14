# Stellar SCF May 2026 Demo Day — Projects Deep Dive

Six projects presented. Each received an SCF Build Award (up to $150K XLM) and is **live on Stellar mainnet**. Below is a structured breakdown of what they are, what they're solving, who's behind them, and what we can learn from their approach.

---

## 1. Content DAO — Creator-economy distribution layer

**Founder on stage:** Anna (co-founder)
**Category:** Creator economy / GTM infrastructure for Web3 projects
**Status:** Live with 600+ content creators onboarded

### Problem framing
- Only ~3% of people understand the real benefits of blockchain.
- Tons of Web3 content exists, but it doesn't communicate the *essence* of the technology to newcomers.
- Root cause: **broken collaboration between crypto projects and content creators**. Projects lack scalable distribution; creators lack monetization.

### Solution
- Protocol that unites content creators globally to make Web3 understandable at scale across all social platforms.
- **Reputation-based opportunities** for creators, paid in **USDC**.
- Projects launch **content pools**; an **AI distribution algorithm** assigns personalized tasks to creators based on each creator's on-chain reputation metrics.

### Narrative positioning
Anna framed Content DAO as the *next phase* of crypto growth tooling:

```
Quests (user onboarding) → Yaps (community engagement) → Content (Content DAO)
```

### Team signal
- Both founders are second-time co-founders, building in Web3 since 2018.
- Cite their own published scientific research on **on-chain reputation algorithms for content creators**.

### Take-aways for builders
- Creator-economy market is ~20× larger than the Web3 market — leverage point for adoption.
- Reputation × USDC payouts is the wedge; AI matching is the moat.
- They explicitly invite Stellar projects needing distribution to launch content pools — this is a free GTM channel for any Stellar startup.

---

## 2. Normal — Non-custodial investing app on Stellar

**Founder on stage:** Justin Benjamin (CEO & co-founder)
**Category:** Consumer DeFi / neobank-style investing app
**Status:** Mainnet launched **January 2026**, 2,000+ active users in 40+ countries

### Problem framing
- Bank apps are simple but have low yields.
- DeFi has high yields but is hostile to non-crypto-native users.

### Solution
- An investing app with the **savings rate of DeFi** and the **simplicity of a bank app**, all **non-custodial**, on Stellar.
- USDC at **8% APY** out of the box.
- Multi-asset roadmap: crypto, **tokenized equities & ETFs**, commodities (gold/silver/oil), custom indexes, DCA tools.

### How they made it accessible
- Login via **email or Google**.
- Wallet options: create new, import, or connect (e.g., **Lobstr**).
- **On/off-ramps**: Coinbase Pay, Stripe, MoneyGram → coverage in 40+ countries.
- Onboarding flow takes **less than a minute** for crypto-native users.

### Trust signal
- **Halborn security audit** completed before mainnet launch.

### Tech integrations highlighted
- Blend Capital (lending/yield)
- DeFi Index integrations

### Roadmap
- Tokenized equities/ETFs
- Commodities
- Custom indexes + DCA automation
- **Crypto credit card** (let users *spend* their yield)
- Long-term hardware-wallet support

### Asks
- Users, investors, **partner integrations for additional yield/staking**.
- Currently raising a **strategic round**.

### Take-aways for builders
- "8% APY USDC, in <1 min, on your phone, in 40 countries" is a sharp consumer wedge.
- The on/off-ramp triad (Coinbase Pay + Stripe + MoneyGram) is the unlock for global reach. Stellar's tier-1 fintech partnerships make this feasible.
- Halborn audit before mainnet is the de-facto cohort standard.

---

## 3. Rates — WhatsApp/Telegram FX & remittance for sub-Saharan Africa

**Founder on stage:** Iyin Aboyeji ("Ayo McCollum"), co-founder (also co-founder of Paystack)
**Category:** Cross-border payments / FX / stablecoin remittance
**Status:** Smart contracts on Stellar **audited by Saturna**; SCF-backed since SCF 35

### Problem framing
- "Free" remittance apps hide a **24% spread in the exchange rate**.
- Per IMF, **50%+ more money** moves through informal WhatsApp/Telegram channels than through banks and remittance apps.
- WhatsApp/Telegram swaps are cheaper but **chaotic** — admins are powerless against scams.

### Solution
- Chat with **Rates** on WhatsApp/Telegram → directly swap currency with someone in your community.
- Bridges off-chain demand (FX users in Africa) with on-chain liquidity (stablecoin pools).

### Traction
- 100 repeat users since Dec 2024.
- **>1 billion naira swapped** (~$1M USD).
- Users save **up to 94%** vs. traditional remittance apps.
- Bootstrapped with **virtually zero marketing spend**.

### Market sizing
- $73B/year through formal sub-Saharan Africa channels.
- $110B+/year through **informal** networks → addressable.
- Sub-Saharan TAM ≈ **$170B**; global multiple times larger.

### Tech & ecosystem
- Stellar smart contracts audited by Saturna.
- Partnership with **Link** (issuer of NGNC stablecoin) for liquidity.
- Brand-new **stablecoin infrastructure** unlocked by audit completion.
- Targeting the naira ↔ dollar corridor as a flagship pair.

### Asks
- Raising **$1M seed** to expand currency corridors and unlock liquidity infrastructure.

### Take-aways for builders
- **Distribution = chat, not app.** Meeting users where they already swap money is a moat.
- A founder with prior fintech credibility (Paystack) can compress trust-building.
- Stellar is uniquely well-positioned for FX corridors because of the asset-issuance + DEX history.

---

## 4. Socket Five (SocketFy) — Embedded passkey smart wallets on Soroban

**Founder on stage:** Shola
**Category:** Wallet infrastructure / SDK for Web2 → Web3 onboarding
**Status:** Live on Stellar mainnet (Soroban smart contracts)

### Problem framing
- Web3 onboarding still demands users understand **smart wallets, key phrases, private keys, transaction mechanics** before touching the actual app.
- Builders are forced to choose between Web2 simplicity and self-custody.

### Solution
- **Embed smart wallets directly into applications.**
- Authentication via **passkey** (familiar to Web2 users).
- Account creation triggers a **Soroban smart-contract account** linked to the user's passkey; on-chain signature verification.

### Two products
1. **End-user portal** — a single dApp aggregator. Users sign in with passkey, interact with multiple Stellar dApps from one place.
2. **SocketFy SDK** — drop-in for Web2 apps to embed smart wallets without exposing Web3 complexity to users.

### Target users
- **End users** familiar with Google sign-in / magic link / email-password — not Web3.
- **Builders** in the Stellar ecosystem and Web2 apps wanting Web3 capabilities under the hood.

### Take-aways for builders
- Passkey + Soroban smart wallet is the practical Stellar pattern for invisible-Web3 UX.
- An SDK for embedding smart wallets is leverage — lets every Web2 app become a distribution channel.
- This is a perfect **Integration Track** archetype for SCF.

---

## 5. Paridot (Peridot) — Cross-chain lending & leverage with one liquidity pool

**Founder on stage:** Joshua "Josh" (CEO & co-founder)
**Category:** Cross-chain DeFi / lending / margin
**Status:** Launched **2 weeks before Demo Day** (mid-May 2026)

### Origin story
- Founder was almost homeless in 2017, put last money into crypto because he believed it would change the world.

### Problem framing
- Cross-chain capital movement is broken: bridges cost ~$50, take 3 apps + 2 bridges + a prayer.
- **$90M lost to bridge exploits in 2024 alone.**
- A Solana user can't access Stellar lending markets without manually bridging, switching wallets, and paying gas on a chain they've never used.
- The fragmented cross-chain lending market is **$125B serving 4.4M users**, almost all dealing with unnecessary friction.

### Solution
- **One protocol where any user on any chain accesses the same liquidity pool.**
- Lend, borrow, leverage-trade, earn yield — without manual bridging, without gas tokens.
- **Fiat on/off-ramp** via credit card, bank transfer, CCTP for crypto.
- Login via socials or Stellar wallet.
- **Personal IBAN** for users (TradFi parity).
- APY unmatched by any non-crypto bank.

### Why now / why them
- **10 hackathon wins in 5 months** (Wormhole, The Graph, etc.).
- CEO writes the smart contracts personally.
- Co-founders from Deutsche Telekom, Stable, Trader Joe's.
- Quant lead with PhD in DeFi modeling.
- Active partnerships: **Stellar, Binance, Wormhole, Monad, LayerZero, Circle Alliance**.

### Roadmap
- Already shipped: fiat on/off-ramp, easy mode, basic cross-chain lending.
- Coming soon: virtual visas, leverage margin trading, more.
- 3-year vision: a **financial operating system for a multi-chain world**.

### Take-aways for builders
- "10 hackathon wins, ships code, partners with everyone" is the velocity signal.
- Cross-chain composability with Stellar as a first-class chain is a wide-open positioning lane.
- Bridging UX is the user-pain to attack — bridges work technically but fail experientially.

---

## 6. Alula — Institutional-grade RWA lending on Stellar

**Founder on stage:** Artem
**Category:** RWA / institutional credit / structured DeFi
**Status:** Audited by **Halborn**; first pool live (XLM/USDC). Two more layers shipping H2 2026.

### Problem framing
- **>$1.5B of tokenized real-world assets** already sits on Stellar (Figure, Ondo, etc.).
- But there's **no complete end-to-end system** to make those RWAs *productive* via institutional-grade lending.

### Solution — three-layer architecture

**Layer 1: Customizable credit pools.**
- Classic isolated lending markets.
- Parameters tailored per borrower → each RWA case becomes an isolated structured-credit product.
- Already live (first pool: traditional XLM/USDC).

**Layer 2: Vault strategies.**
- Optimal yield distribution across pools, since RWAs differ by liquidity and market characteristics.
- **Curators**: August, Wave Digital. Curated vault strategies launching on top of Layer 1.

**Layer 3: Native looping & leverage.**
- Maximize yield by borrowing against RWA collateral.
- Atomic, fully on-chain, "few clicks" UX.
- Multiplier example shown in demo: **5–7% base yield → 12–15% leveraged**.

### Differentiation
- Targets **liquidity-constrained RWA assets** that don't behave like normal DeFi assets — a gap classic DeFi lending doesn't fill.

### Tech & ecosystem
- Audited by **Halborn**; SDF made the intro to Halborn ("very fruitful").
- Partnerships with curators August and Wave Digital.

### Asks
- Bootstrapping liquidity.
- Followers should expect frequent product releases over the next 6 months.

### Take-aways for builders
- Stellar's RWA-on-chain head start is a real moat — but lending infrastructure is still missing.
- A layered architecture (markets → vaults → leverage) maps cleanly onto SCF tranche-based milestone funding.
- Big-name curator partnerships (August, Wave Digital) are an alternative to direct LP onboarding.

---

## Cross-cutting summary table

| # | Project | Category | Wedge | Audit | Notable partners |
|---|---|---|---|---|---|
| 1 | Content DAO | Creator economy | Reputation × USDC payouts | — | 600+ creators onboarded |
| 2 | Normal | Consumer DeFi | 8% APY USDC, <1min onboarding | Halborn | Coinbase Pay, Stripe, MoneyGram, Blend |
| 3 | Rates | FX/remittance | WhatsApp/Telegram-native FX | Saturna | Link (NGNC issuer) |
| 4 | Socket Five | Wallet SDK | Passkey-based Soroban smart wallets | — | (SDK for any Web2 app) |
| 5 | Paridot | Cross-chain DeFi | One liquidity pool, any chain, no bridging | (10 hackathon wins) | Stellar, Binance, Wormhole, Monad, LayerZero, Circle |
| 6 | Alula | RWA lending | 3-layer institutional credit | Halborn | August, Wave Digital |
