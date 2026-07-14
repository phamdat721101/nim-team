# How New Projects Are Building on Stellar — Patterns & Playbook

Distilled from the May 2026 SCF Mainnet Demo Day. The six projects span very different verticals (creator economy, neobank, FX, wallet SDK, cross-chain DeFi, RWA lending) but share a strikingly consistent pattern of how they build, fund, ship, and gain trust on Stellar.

## 1. The Stellar tech stack new builders use

Even though "Stellar" is one network, the cohort actually targets **two complementary execution models**:

| Layer | What it is | Who uses it in the cohort |
|---|---|---|
| **Stellar Classic / asset issuance** | Native asset issuance, DEX, FX corridors | Rates (NGNC stablecoin liquidity), Normal (USDC rails) |
| **Soroban smart contracts** | Rust-based programmable contracts on Stellar | Rates (custom contracts), Socket Five (smart-wallet contracts), Alula (lending pools), Paridot (cross-chain lending logic) |

**Pattern:** New projects almost always pair Soroban contracts with Stellar Classic's asset/USDC rails. They use Soroban for programmability and Classic for liquidity and FX.

## 2. The "5 building blocks" that almost every project plugs into

Across the six projects, a near-universal Stellar lego set emerged:

1. **USDC on Stellar** — the unit of account. Yield, payouts, swaps, settlement all denominated in USDC.
2. **A Stellar wallet** — Lobstr is the cohort favorite for self-custody UX.
3. **An on/off-ramp** — Coinbase Pay, Stripe, MoneyGram are the defaults. Circle/CCTP for crypto-side liquidity.
4. **A security audit** — **Halborn** is the dominant choice; **Saturna** also used. Audit completion is the public mainnet trust signal.
5. **A DeFi yield primitive** — **Blend Capital** is the most-cited, used as the yield engine plugged behind a friendlier UX.

If you are building on Stellar today, your default architecture is: **your product UX → Soroban contracts → Blend (or similar) for yield → USDC for value → on/off-ramp → user**.

## 3. Funding & milestone playbook

Every project followed (or is following) the same shape:

```
Apply to SCF (Build Award, up to $150K XLM)
   │
   ▼
Tranche 1: Build core contracts + UX
   │
   ▼
Tranche 2: Halborn (or Saturna) security audit
   │
   ▼
Tranche 3: Mainnet launch + Demo Day announcement
   │
   ▼
Post-SCF: open external fundraising round (seed or strategic)
```

**Implications for a new builder:**
- Plan for **audit cost in your tranche structure** — it's the gating event between testnet and mainnet.
- Demo Day is essentially a **fundraising launchpad**. Multiple founders (Normal, Rates, Paridot) explicitly used the stage to announce strategic/seed rounds.
- Use the SCF dollar value to attract follow-on capital, not as the goal.

## 4. UX patterns: making Stellar invisible

Across the six pitches, every founder converged on the same insight: **users don't want to know they're using Stellar (or any chain).**

Specific patterns:

- **Passkey-based smart wallet authentication** (Socket Five) — replaces seed phrases entirely, smart-contract account on Soroban under the hood.
- **Email/Google login + custodial-feel onboarding while remaining non-custodial** (Normal, Paridot) — wallet creation behind a familiar auth step.
- **Chat-native interfaces** (Rates) — users transact through WhatsApp/Telegram bots, never see a wallet.
- **Personal IBAN + virtual cards** (Paridot) — TradFi-shaped surface area on top of cross-chain DeFi.

**Rule of thumb:** if your onboarding requires the user to read the word "blockchain" or "wallet" before they can use your product, you're building Web3 Classic, not Stellar 2026.

## 5. GTM patterns

### a. Geographic wedge first
- **Normal**: 40+ countries via Coinbase/Stripe/MoneyGram.
- **Rates**: Sub-Saharan Africa, naira ↔ dollar corridor.
- **Paridot**: cross-chain user base (Solana, Ethereum, Stellar all access same pool).

### b. Distribution via Stellar's existing fintech rails
The Coinbase / Stripe / MoneyGram / Circle partnerships are *Stellar Foundation–enabled* and treated as a public good — multiple cohort projects piggyback on the same partner stack.

### c. Creator/community distribution as a service
Content DAO is positioning itself as the *distribution layer* for other Stellar projects. Multiple projects (Normal, Paridot) have Demo Day chats actively planning to launch content pools with Content DAO. This is an emergent meta-pattern: **Stellar projects partner with each other for distribution, not just integration.**

### d. Hackathon resume as credibility
Paridot's "10 hackathon wins in 5 months" was the specific velocity signal that made the team look fundable. For new teams without prior crypto exits, hackathons are the practical credibility builder.

## 6. Partnership patterns

The cohort is interconnected. Notable partner edges from the May 2026 Demo Day:

- **SDF Ecosystem Growth team** brokers intros (e.g., Halborn intro for Alula).
- **Halborn / Saturna** — audit partners.
- **Coinbase Pay / Stripe / MoneyGram** — fiat ramps.
- **Circle / CCTP** — cross-chain USDC liquidity.
- **Wormhole / LayerZero** — cross-chain message passing (Paridot).
- **Blend Capital** — yield engine integration.
- **Lobstr** — wallet of choice for the cohort.
- **August / Wave Digital** — RWA curators (Alula).
- **Link (NGNC stablecoin)** — stablecoin liquidity for African corridors (Rates).

**Pattern:** A Stellar project's first 5 partnerships are highly predictable. Knowing the playbook lets a new builder pre-line up these conversations *before* applying to SCF, which dramatically de-risks the milestone path.

## 7. Where the white space is (based on cohort gaps)

Reading between the lines of what was *not* on stage:

- **Stellar-native consumer payments / merchant acceptance** — payments are still mostly P2P (Rates) or yield (Normal); merchant tooling is thin.
- **Stellar-native developer infra** — SDF has 6 live RFPs precisely because dev tooling is under-supplied.
- **Stellar-native identity / agent payments / x402** — none of the six projects targeted machine-to-machine commerce, despite this being a hot adjacent vertical.
- **Stellar-native social/games** — creator economy is being addressed (Content DAO), but no consumer social or game examples.
- **B2B SaaS rails on Stellar** — invoicing, payroll, treasury — barely represented.

For a new builder, these gaps are higher-prior probability SCF acceptances because they fill obvious holes the SDF can see in their funnel.

## 8. The recipe for an SCF-fundable project (synthesized)

If you want to build something the next Demo Day will host, the pattern is:

1. **Pick a clear user pain** that's currently solved poorly off-chain or on another chain.
2. **Use Soroban + USDC + an existing Stellar yield/liquidity primitive** rather than reinventing them.
3. **Hide Stellar behind a Web2-style auth** (passkey, social, email) or a non-app surface (chat, embedded SDK).
4. **Pre-line up Halborn (or equivalent) for the audit milestone** so tranches don't slip.
5. **Pick at least one big-name partnership to slot into the pitch** — fiat ramp, stablecoin issuer, RWA curator, cross-chain bridge.
6. **Plan Demo Day = your seed round announcement.** Build the deck and the funnel together.
7. **Match a Track**: Integration (you're plumbing existing pieces), Open (you're the new primitive), or Dev Tooling RFP (you're solving SDF's stated need).
