# Morph — Research Topic

Research on the **Morph network**: a payments-focused Ethereum L2 anchored to the Bitget ecosystem (BGB token, 120M users), using **Responsive Validity Proof (RVP)** — a hybrid optimistic + ZK rollup. Morph positions itself as "the settlement layer for a global payments network" with $0.003 avg tx, 0.3s block time, and 3K+ TPS.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-05-29 | Hackathon and ecosystem deep-dive | [`2026-05-29-hackathon-and-ecosystem/`](./2026-05-29-hackathon-and-ecosystem/) | Build In! Payments hackathon (May 18 – Jun 4), 5 tracks, $3,500 prize pool, ecosystem priorities, scoring playbook, build patterns |

## Working hypotheses (evolving)

- **Morph's strategic identity = the stablecoin payments chain.** Not general-purpose. Six explicit domains (merchant, remittance, FX/treasury, payroll/B2B, RWA+payments, enterprise wallets).
- **The accelerator is the real prize.** $150M Payment Accelerator. Hackathon → spotlight → accelerator pipeline.
- **BGB is a feature, not just a token.** Submissions that align with Bitget Wallet + BGB score higher.
- **PH/SEA is the geographic wedge** — explicit hackathon focus, Money 20/20 Asia presence, Filipino partner cohort.
- **Track 5 (x402 Agentic Payments) is the open slot** — no live Morph partner serves it yet. Highest-leverage track for any builder with existing x402 infra.
- **The standardized launch sequence**: testnet contracts → Morph Rails (HMAC) → Skill Hub manifest → 2-min video → build-in-public posts → submission.

## Open research questions

1. What's the **Morph mainnet** equivalent of HoodiTestToken — a real USDC?
2. Who are the **named accelerator alumni** so far, and what did their submissions look like?
3. What's the **Morph Foundation grant size** for non-hackathon builders?
4. What's the **integration path with OSL Pay** for fiat off-ramp on PH-targeted apps?
5. How does **BGB-as-gas** work end-to-end for a builder who doesn't already hold BGB?
6. Does Morph have a **Bitget Wallet co-marketing channel** for ecosystem-spotlighted projects?

## Cross-references

- **Kinetic topic** — applies all of this Morph research to the Kinetic upgrade. See [`../kinetic/`](../kinetic/).
- **n-payment topic** — Morph was outreach target #4 in the n-payment 10-target sequence. See [`../n-payment/2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md`](../n-payment/2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md).
- **External:**
  - morph.network — homepage with use cases + partner stack
  - blog.morph.network — narrative content + hackathon post
  - github.com/morph-l2 — engineering surface (8+ repos)
  - docs.morph.network — Docusaurus dev docs
  - morph.network/accelerator — $150M Payment Accelerator

## How to add a session here

1. New folder: `research/morph/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. If the session answered an open question, move it from **Open research questions** to **Working hypotheses**.
