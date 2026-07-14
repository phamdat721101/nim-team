# Session — n-payment SDK analysis + 7-week hackathon strategy + TrustPay build

**Date:** 2026-05-27 (Wednesday)
**Topic:** [n-payment](../README.md)
**Owner:** Pham (BD/builder)
**Methodology:** Gstack (Garry Tan framework) + AutoResearch (web3 agentic market intelligence)

Kiro CLI investigation across the Notion `N-Payment Solution` page, n-payment source code, agentic-market-research KB, and live hackathon-site research.

## Files in this session

Four artifacts, building from "what is n-payment" to "how do we win the next 7 weeks of hackathons and BD."

| # | File | Purpose | Read time |
|---|------|---------|-----------|
| 1 | [`01-n-payment-sdk-analysis.md`](./01-n-payment-sdk-analysis.md) | Deep analysis of n-payment SDK + outreach playbook to web3 projects and chain foundations | 15 min |
| 2 | [`02-hackathon-strategy-n-payment.md`](./02-hackathon-strategy-n-payment.md) | 11-hackathon sprint plan with n-payment as the build base | 12 min |
| 3 | [`03-ecosystem-gaps-and-trustpay.md`](./03-ecosystem-gaps-and-trustpay.md) | Clean-sheet investigation: 5 missing pieces in agentic dev, "TrustPay" meta-build recommendation | 12 min |
| 4 | [`04-action-checklist.md`](./04-action-checklist.md) | Tactical action list synthesizing all three analyses | 5 min |

**Recommended reading order:**
1. Start with `04-action-checklist.md` for the immediate moves.
2. Read `03-ecosystem-gaps-and-trustpay.md` for the strategic frame.
3. Read `02-hackathon-strategy-n-payment.md` for hackathon tactics.
4. Reference `01-n-payment-sdk-analysis.md` for outreach + foundation BD context.

## Headline decisions from this session

### On the product
- n-payment SDK is positioned as "another x402 wrapper" but the codebase ships a full agent-finance OS (10 protocols, 17 chains, AP2, ERC-8004, policy engine, multi-agent delegation). **The Notion 1-pager dramatically undersells the asset.**
- The defensible category = "the protocol bridge that makes the standards war irrelevant for builders." Stripe analogy.

### On hackathons (May 27 to July 15, 2026 — 7 weeks)
- **Skip:** OKX X Cup (V4 Hooks + World Cup, wrong vertical), SoSoValue (research/exec, not payment fit).
- **Token effort:** Tatum × Walrus, Encode Agentathon (build serves the bigger Sui Overflow play).
- **Win-targeted:** Fhenix Wave 1, Morph Build In!, Arbitrum Open House, Mantle Turing Test, Celo Onchain Agents, Sui Overflow, Stellar APAC.

### On the build (clean-sheet recommendation)
- **TrustPay** = verifiable real-world stablecoin agent.
- Persona: **OFW remittance** (Filipina worker sends money home to Manila/Cebu/Mindanao).
- Layer 1 (demo surface): real-world stablecoin payment flow per chain (cKES on Celo, USDC on Morph, RLUSD-equivalent on Stellar).
- Layer 2 (moat): decision logger SDK that signs every agent action, anchors hash on-chain, stores reasoning blob on Walrus, accumulates ERC-8004 reputation, optional Fhenix CoFHE encrypted variant.
- One core build, 9 ecosystem-specific re-skins.
- Realistic capture: 4-6 hackathons fully won, 2-3 placing top 5.

### On BD outreach
- Four deal structures defined: foundation grant ($25K-$50K), reference deployment + revenue share, bundle co-listing on agentic.market, embedded financial services license ($75K + retainer).
- 10-target outreach sequence ranked: XRPL → Stellar SDF → GOAT → Morph → Virtuals → Theoriq → Halliday → Olas → Skyfire/Crossmint → Coinbase CDP.
- Three pre-outreach must-ships: live multi-chain demo, Notion page rewrite, pre-filled foundation grant templates.

## Open decisions for the human

1. **Persona lock for TrustPay:** OFW remittance, SME B2B, or Telegram consumer agent? (Recommendation: OFW remittance.)
2. **Submission resource allocation:** Solo build or team? Solo means the 7-hackathon plan needs trimming.
3. **Outreach kickoff:** Send the first 3 chain-foundation emails this week, or finish the live demo first?
4. **Notion page rewrite:** Do it this week to back outreach AND hackathon submissions, or defer?

## Sources

- **Notion:** `N-Payment Solution` page (ID: `36bae753-f26b-80fc-8378-d8689b228c6b`)
- **Local codebase:** `/Users/phamdat/payment/n-payment/src/` (n-payment v0.11.0)
- **Knowledge bases queried:**
  - `n-payment-source` — actual SDK implementation
  - `agentic-market-research` — competitive landscape
  - `agent-skills-research` — agent skill patterns
  - `payment-skill` — user-facing skill perspective
- **Hackathon URLs verified:**
  - Morph Build In! Payments — https://blog.morph.network/build-in-payments-hackathon-build-what-moves-money/
  - Tatum × Walrus — https://tatum.io/tatum-x-walrus-hackathon
  - Mantle Turing Test — https://dorahacks.io/hackathon/mantleturingtesthackathon2026/
  - Sui Overflow — https://overflow.sui.io/
  - Celo Onchain Agents — https://celoplatform.notion.site/Onchain-Agents-Hackathon-364d5cb803de800c9502d8a384716324
  - Arbitrum Open House Buildathon — https://openhouse.arbitrum.io/
  - Fhenix Buildathon (AKINDO) — https://app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W/
  - SoSoValue Buildathon (AKINDO) — https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/
  - OKX X Cup — https://web3.okx.com/xlayer/build-x-hackathon/xcup
  - Stellar APAC (Risein) — https://www.risein.com/programs/apac-stellar-hackathon
  - Encode Agentathon — https://www.encodeclub.com/programmes/agentathon

## Cross-references

- Stellar APAC submission feeds into the [Stellar topic](../../stellar/) — see [SCF May 2026 session](../../stellar/2026-05-29-scf-may-demo-day/) for the SCF environment context.
- Virtuals appears at outreach #5 — see [Virtuals topic](../../virtuals/) for the BD brief.
