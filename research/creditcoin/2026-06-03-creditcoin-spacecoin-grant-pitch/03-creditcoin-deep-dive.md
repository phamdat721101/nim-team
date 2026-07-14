# 03 — Creditcoin Deep-Dive (L1 + USC + CEIP + Ecosystem)

**Generated:** 2026-06-03
**Sources:** creditcoin.org, docs.creditcoin.org/usc, taelimoh.com, chainwire.org, messari.io, coinmarketcap.com, gluwa.com, prior bd-team n-payment session ingestion
**Method:** brain-skill ingest of `creditcoin.org` + targeted `web_fetch` of USC architecture docs and CEIP launch post + cross-reference with Tae's panel videos (Token2049 Dubai 2025, Consensus 2025 Toronto)

---

## A. The 90-second history

| Year | Event | Why it matters today |
|---|---|---|
| 2016 | Tae Lim Oh founds **Gluwa** | Parent company; "core contributor of Creditcoin and Spacecoin." |
| 2017 | **Creditcoin mainnet launches** | The first on-chain credit recording infrastructure for micro-lending in emerging markets, starting with Nigeria. Genuinely battle-tested L1, not a 2024 project. |
| 2022 | **Aella integration** records $1.8M+ loans → $100M+ by 2025 | Real-world economic activity flowing on-chain. The "5M loan transactions" headline. |
| 2024 | **Gluwa × Central Bank of Nigeria** MoU for eNaira CBDC | Sovereign-grade BD relationship. The "real-world impact" claim is grounded. |
| Dec 2024 | **CTC-0 satellite launches via SpaceX Bandwagon-2** (Spacecoin) | Tae's spinout; built ON Creditcoin. |
| Jan 2025 | **CEIP launched ($10M fund, $25K-$250K equity tickets)** | The grant we're applying to. Currently the active "we will fund you" channel. |
| Oct 2025 | **Spacecoin beams encrypted blockchain tx Chile→Portugal via CTC-0** | Press milestone. Validated decentralized satellite communications. |
| Jan 23 2026 | **$SPACE TGE** (10.25% circulating) | Spacecoin's token economy goes live. |
| Jan 28 2026 | **USC v2 testnet** (Universal Smart Contracts) | V1 deprecated 2026-03-30. Cross-chain oracle is now production-ready. |
| 2026 | **Tae speaking at Consensus Hong Kong 2026** | Foundation is in narrative-building mode. |

**The arc:** RWA-credit L1 (2017-2024) → general-purpose cross-chain dApp L1 (2025-) → agent-economy + DePIN L1 (2026+). We're catching the third phase **as it's being defined**.

---

## B. Tae Lim Oh — the founder graph

```
                    Tae Lim Oh (Founder & CEO)
                          │
       ┌──────────────────┼─────────────────────────┐
       ▼                  ▼                         ▼
   Gluwa (2016)     Space Network (2022)      Spacecoin (2022)
   technology       satellite engineering     DePIN constellation
   provider         + Proof of Location       + $SPACE token
                      and Velocity patent     + SpaceRouter products
       │                  │                         │
       │                  │                         │
       └──┐               └────────┐                │
          ▼                        ▼                ▼
       Creditcoin L1 ────────────► (settles to) ◄───┘
       (chainId 102030)
       USC oracle
       CEIP $10M fund
```

**BD implication:** when we send the CEIP application + the Substack walkthrough to Tae's office, **the same person reads it for both ecosystems**. The grant pitch is also implicitly the SpaceRouter partnership pitch. The 1-pager should explicitly call out both.

**Speaking surface (recent):**
- **Consensus Hong Kong 2026** — speaker confirmed (per coindesk)
- TOKEN2049 Dubai 2025
- Consensus 2025 Toronto
- Korean Blockchain Week 2024
- Cafe GM Seoul 2024

**Press:** Reuters, TechCrunch (Oct 2025), CoinDesk, Cointelegraph, SpaceNews, Die Zeit (2026/17 issue).

**Patent:** Proof of Location and Velocity (US12335739B2) — relevant to satellite-based identity / agent-location verification long-tail.

---

## C. Creditcoin L1 fundamentals

| Property | Value |
|---|---|
| **Mainnet chainId** | **102030** (already in `n-payment/src/chains.ts`) |
| Testnet chainId | 102031 (CC3 Testnet) |
| Mainnet RPC | `https://mainnet3.creditcoin.network` |
| Testnet RPC | `https://rpc.cc3-testnet.creditcoin.network` |
| Explorer | `https://creditcoin.blockscout.com` |
| Native token | **CTC** — gas + staking |
| Token mechanics | **Dual-mode**: CTC (Native) for staking + governance (NPoS); CTC (EVM) for gas + dApps |
| Block time | ~15 seconds |
| Consensus | Nominated Proof of Stake (NPoS), Substrate-rooted, EVM-compatible |
| Discord | 60,000+ members |
| Loans recorded | 5,000,000+ on-chain transactions |
| Total loans value | $100,000,000+ |
| Tagline | **"No bridges. No oracles."** |

**EVM compatibility implication:** Creditcoin works with viem, ethers, hardhat, foundry — every standard EVM tool. n-payment v0.19 already uses viem to talk to it. **No special chain-specific tooling required.**

---

## D. Universal Smart Contracts (USC) — the killer feature

### D1. What USC is, in one sentence

A USC is a Solidity contract on Creditcoin that **synchronously verifies state from any other blockchain in the same transaction (~15s, one Creditcoin block) using cryptographic proofs**, without trusting any bridge operator or centralized oracle.

### D2. The 3-actor decentralized oracle

| Actor | Role | What they earn |
|---|---|---|
| **Attestors** | Watch source chain blocks (e.g. Ethereum, Base). Attest cryptographically to the block's state. Need quorum consensus. | (per Creditcoin tokenomics) |
| **Provers** | Generate STARK proofs that a specific transaction occurred in a specific source chain block, restricted to the fields needed (gas-economical). | (per Creditcoin tokenomics) |
| **Validators** | The Creditcoin authority set. Verify attestor signatures + run STARK verification + finalize blocks. | NPoS staking rewards |

### D3. The dApp side — how a builder uses USC

```solidity
// Pseudo-code, illustrative
contract MyAgentReputationOracle {
    function verifyERC8004Reputation(
        bytes32 sourceChainKey,    // e.g. base-mainnet
        uint256 blockHeight,
        bytes calldata encodedTx,
        bytes calldata merkleProof,
        bytes calldata continuityProof
    ) external returns (uint256 reputationScore) {
        // Native Query Verifier Precompile lives at 0x0FD2 on Creditcoin.
        // Returns true if the proof verifies; reverts otherwise.
        bool verified = INativeQueryVerifier(0x0FD2).verify(
            sourceChainKey, blockHeight, encodedTx, merkleProof, continuityProof
        );
        require(verified, "USC: invalid cross-chain proof");
        // Decode reputationScore from encodedTx and return.
        reputationScore = abi.decode(extractEvent(encodedTx, /* index */ 0), (uint256));
    }
}
```

**Why this is special for agentic payments:**

1. **One contract reads N chains.** Today every multi-chain agent-payment system has to either trust a bridge (Wormhole, LayerZero, Axelar) or re-implement an oracle (Chainlink, Pyth) per chain. USC replaces both with a precompile.
2. **Synchronous, not async.** ChainLink + LayerZero require an off-chain message that can take seconds to minutes. USC verifies in the **same transaction** — 1 block, ~15s.
3. **Same toolchain.** Solidity + viem/ethers/hardhat/foundry. Builders don't learn Cairo or Move.
4. **No bridge custody.** STARK proofs replace multisig committees.

### D4. Where USC v1 deprecated → USC v2 fits

- **V1 deprecated 2026-03-30.** Builders who shipped on V1 must migrate.
- **V2 testnet live since 2026-01-28.** Faster execution, simpler integration, "significantly improved developer experience" (per the Creditcoin blog).
- **V2 mainnet:** not yet announced (best estimate: Q3 2026).

**Implication for n-payment:** the **USC integration we propose to ship in the grant** targets V2 directly. We skip the V1 → V2 migration headache that other ecosystem builders have to do.

### D5. Three n-payment products that USC unlocks

These are **forward-looking**, to anchor the 18-month platform vision in the CEIP pitch.

1. **`UscReputationOracle`** — single Creditcoin contract that any other Creditcoin contract can call to read an agent's ERC-8004 reputation as recorded on Base, Solana, Polygon, etc. **Why builders pay**: paid MCP servers want to dynamic-price calls based on reputation. Today they can't read other chains.
2. **`UscMandateNotary`** — verify Google AP2 `PaymentMandate` / `CheckoutMandate` issued on any chain, in one Creditcoin call. **Why builders pay**: regulated agent commerce needs cross-chain mandate proof.
3. **`UscX402Verifier`** — verify that a 402 challenge was paid on chain X (e.g. Base) before honoring a related action on chain Y (e.g. Stellar). **Why builders pay**: cross-chain agent flows where payment and service execute on different chains.

**These are not launching at Day 1 of the grant.** They are the platform vision. The wedge is SpaceRouter; the platform is USC. (See §05 / §06 for sequencing.)

---

## E. CEIP — the grant program in detail

### E1. Mechanics

| Property | Value | Source |
|---|---|---|
| Total fund | **$10,000,000** | chainwire.org Jan 2025 |
| Per-project ticket | **$25,000 to $250,000** | chainwire.org |
| Investment instrument | **Equity** (and possibly token, per launch post) | creditcoin.org/blog/unlocking-innovation |
| Manager | **Credit Labs** | creditcoin.org/blog |
| Application URL | https://creditcoin.org/CEIP | creditcoin.org |
| Application status | **Always-open**, no deadline | creditcoin.org |
| Stated process | "Apply for CEIP and give your crypto startup unparalleled access to a network of blockchain experts, industry leaders, and advisors and the opportunity to engage with over 500,000 active Creditcoin users worldwide." | creditcoin.org/blog |

### E2. Selection criteria (verbatim from creditcoin.org/blog)

> *Some features we look for in projects:*
>
> - *Cross-chain compatibility, including a desire to build on Creditcoin*
> - *Solutions that address real-world problems*
> - *Transparent use of funds*
> - *Projects that are live or have a clear development roadmap*
> - *Solutions that provide clear benefits to users, especially in emerging markets*
> - *Sustainable projects with a potential large-scale benefit to Creditcoin and our community*

### E3. n-payment scoring against each criterion

| Criterion | n-payment evidence | Score (1-5) |
|---|---|---:|
| Cross-chain compatibility, build on Creditcoin | **22 chains × 11 protocols × 13 flows; Creditcoin first-class in v0.19** | **5** |
| Real-world problems | **Agent web-scraping needs residential IPs to function. Real builders block today.** | 4 |
| Transparent use of funds | **MIT-licensed, open repo, public Substack walkthrough, npm registry presence** | **5** |
| Live or clear roadmap | **v0.19 shipping; v0.20 quickstart + Gateway demo + 5 paid MCPs in 90 days** | **5** |
| Emerging-market benefit | **SpaceCoin's 2.9B unconnected mission; agents-on-Creditcoin lower fee-payment friction; Credal BNPL composability** | 4 |
| Sustainable, large-scale benefit | **SaaS Gateway + 0.5% volume fee + paid-MCP catalog; not unlock-dependent** | 4 |
| **Total** | | **27/30** |

### E4. What gets a project rejected (inferred from CEIP marketing language)

- "Visionary entrepreneurs" + "real-world applications" → **theory-heavy projects without code lose**.
- "Sustainable" → **unsustainable token emissions, hidden runway issues, mercenary-grant-chasing patterns lose**.
- "Cross-chain compatibility, including a desire to build on Creditcoin" → **not just deploying on Creditcoin; cross-chain-natively building. n-payment is literally cross-chain by definition.**

### E5. Application package (high level — full spec in §06)

1. **Pitch deck** — 10-12 slides max, founder-mode, problem→solution→traction→ask→milestones.
2. **Working demo** — public Substack walkthrough is already this. Refresh with v0.20 numbers when ready.
3. **Codebase** — open repo. Already there.
4. **Cap table + use of funds** — keep it lean: $100K → 60% engineering payroll for hardening + USC module, 25% Gateway hosted infra + design, 15% BD travel for 1 conference (Consensus HK or Token2049 Singapore where Tae is presenting).
5. **Letters of intent** — 3 from prospective lighthouse paid-MCP builders, 1 from a SpaceCoin/SpaceRouter ecosystem partner.
6. **Public Substack post #2** — "Why we built n-payment on Creditcoin" — written for the CEIP committee, not engineers.

---

## F. BUIDL CTC hackathon — the parallel path

**Status (June 2026):** an India edition (Bengaluru) ran Q1 2026 per devstation.substack.com. No publicly announced 2026 H2 cycle yet. We monitor and submit if one drops.

### F1. Mechanics

- **4 tracks:** DeFi · RWA · DePIN · Gaming
- **Top 3 globally fast-track to CEIP DD** (skip preliminary screen)
- **Smaller cash prizes per track** (vs CEIP's larger ticket)
- **Mentorship + ecosystem visibility** included

### F2. Track fit for n-payment

| Track | Direct fit | Indirect fit |
|---|---|---|
| **DeFi** | Agent-DeFi composing across chains via USC | High |
| **RWA** | Agents paying for RWA data feeds | Medium |
| **DePIN** | **Direct fit — SpaceRouter is DePIN; n-payment is the SDK that makes DePIN agent-payable** | **Very high** |
| **Gaming** | In-game agent-payment flows | Medium |

**Recommendation:** if BUIDL CTC 2026 is live, submit to **DePIN track** with the SpaceRouter+n-payment combo as the wedge. Top-3 placement is realistic given (a) we're already integrated, (b) we already have public proof, (c) most submissions will be net-new builds.

### F3. Ideathon (lower-stakes precursor)

The Bengaluru "Ideathon" is positioned as a low-friction onramp. If a similar event runs in our region, it's a free networking + signal-boosting opportunity.

---

## G. The Creditcoin ecosystem stack (PenguinBase, PenguinSwap, Credal, Credit Wallet)

| Product | What it is | n-payment angle |
|---|---|---|
| **PenguinBase** | Official ecosystem dApp hub — airdrops, dApps, NFTs, community experiences | Co-marketing surface. Once n-payment v0.20 + Gateway demo ships, request a feature. |
| **PenguinSwap** | Official Creditcoin DEX | $SPACE/CTC swap surface. Could host an n-payment-curated "agent treasury" pool one day. Long-tail. |
| **Credal** | On-chain credit infrastructure / BNPL — **the original use case** | Composability play: agents that can BNPL their bandwidth bill. Future product. |
| **Credit Wallet** | Wallet UX for Creditcoin users | Distribution surface for the n-payment skill if integrated. |
| **Creditcoin Discord** | 60K+ members — "we kickstart your community" | Successful CEIP recipients get a dedicated channel. **Real distribution, not a marketing line.** |
| **Creditcoin Ambassador Program (Season 4)** | Community outreach + content amplification | Ambassador-led content can carry the n-payment-on-Creditcoin story. |
| **Risein × Creditcoin** | (per ../stellar/2026-06-02-risein-stellar-monthly-builder-playbook context, Risein supports multiple ecosystems) | Possible "Hill Journey" cohort opportunity if they expand to Creditcoin. |

---

## H. Five things Credit Labs values that n-payment already delivers

1. **Code in production.** v0.19 on npm. Substack walkthrough live.
2. **Multi-chain footprint.** 22 chains. They don't have to be the only ecosystem we serve.
3. **Open source.** MIT-licensed. Auditable use of funds.
4. **Real-world friction.** Datacenter IPs blocked → agent can't function → agents in emerging markets especially affected (cheaper hosting, more datacenter blocks). SpaceRouter solves it.
5. **A founder who ships.** Pham has shipped n-payment v0.5 → v0.19 in **~30 days** of focused dev (per package.json + git history reflected in earlier sessions). The shipping cadence is the credibility artifact.

---

## I. Three things Credit Labs probably wants more of (the application addresses these)

1. **Asia + emerging-market user evidence.** Suggest spotlighting SE Asia / LATAM lighthouse builders in the application. Add 1-2 quotes / LOIs.
2. **CTC-economy contribution.** Pham's grant should circulate $SPACE through the Creditcoin economy in a measurable way. Propose: "by Day 90, 1,000+ on-chain $SPACE deposits via n-payment SDK", target a public dashboard.
3. **Creditcoin Discord engagement.** Run a 4-week n-payment hackathon-channel in the Creditcoin Discord, pre-funded by the grant.

---

## J. Open questions to confirm with Credit Labs (do NOT block application on these)

1. Is the CEIP committee actively reviewing in June 2026 or paused?
2. Are token-investment instruments still on the table (vs equity-only)?
3. Is there a preferred deck length / format?
4. Is BUIDL CTC 2026 confirmed to run? Tracks confirmed?
5. Any LATAM / SE Asia partner ecosystem they want amplified?

---

## Cross-references

- `_ingest/2026-06-03-creditcoin-the-layer-1-built-for-cross-chain-builders/chunk-001.md` — the verbatim home page text.
- USC docs: https://docs.creditcoin.org/usc/usc-v1/overview/usc-architecture-overview (V1 deprecated, but cleanest architecture diagram). For V2 see https://docs.creditcoin.org/usc/.
- CEIP launch post: https://creditcoin.org/blog/unlocking-innovation-launching-the-creditcoin-ecosystem-investment-program/
- BUIDL CTC India Ideathon: https://devstation.substack.com/p/buidl-ctc-ideathon-india-bengaluru
- Tae profile: https://taelimoh.com/
- Spacecoin TechCrunch press: https://techcrunch.com/2025/10/02/spacecoin-beams-blockchain-transaction-through-space-in-bid-for-decentralized-internet/
