# Virtuals — Research Topic

Research on **Virtuals Protocol**: tokenized AI agents, Agent Commerce Protocol (ACP / ERC-8183), the 5-pillar economic stack (EconomyOS, ACP, Capital Formation launchpad, Eastworlds, Governance), and BD partnership strategy.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-05-26 | BD brief — Virtuals Protocol outside-in read | [`2026-05-26-bd-brief/`](./2026-05-26-bd-brief/) | TL;DR, traction stats, competitive lane, 3 BD archetypes |
| 2026-07-09 | OpenX × HyperMove — XRPL builder onboard proposal | [`2026-07-09-openx-hypermove-xrpl-onboard/`](./2026-07-09-openx-hypermove-xrpl-onboard/) | ACP-on-XRPL is **live** (Virtuals×T54×RippleX, Mar 20); 3 ranked deal theses; V1–V5 PRD (Aug 4–15); Gstack 39/42; deal-flow DM to Joey Lau (approval-gated) |

## Working hypotheses (evolving)

- **Virtuals = "Shopify + AWS + Coinbase, rebuilt for AI agents."** Not a framework competitor (vs ElizaOS) — a full economic stack.
- **ACP is the reference implementation of the proposed ERC-8183 standard.** Live on Base since 2024, Arbitrum since 24-Mar-2026. Default settlement currency: USDC (since Aug 2025).
- **>$73M cumulative on-chain agent payments.** 18,000+ agents, ~$479M aGDP, $8.9B+ lifetime token trading volume.
- **Three credible BD archetypes**: infra partner, app builder on Virtuals, capital/launchpad partner.
- **Closest competitor**: Fetch.ai's Agent Launch (20-May-2026 copy of the tokenization play). ElizaOS is framework-strong but token-weak.
- **ACP-on-XRPL is LIVE** (Virtuals × T.54 × RippleX, 20-Mar-2026) — XRP + RLUSD settlement via t54's x402 facilitator. *Confirmed [2026-07-09](./2026-07-09-openx-hypermove-xrpl-onboard/). The XRPL settlement seat is filled; the open BD lane is builder-onboarding + discovery, not the rail.*
- **n-payment is wire-compatible with the Virtuals XRPL rail today** (v0.28–0.30 t54 x402 + RLUSD) — OpenX/HyperMove/n-payment become the storefront + connectivity + SDK layer on top. *[2026-07-09](./2026-07-09-openx-hypermove-xrpl-onboard/02-integration-thesis.md).*

## Open research questions

1. **What does Virtuals charge agents** for hosting / treasury / fee structure beyond the 40% protocol cut?
2. **Eastworlds (robotics) onboarding** — what's the qualifying threshold beyond $5M FDV?
3. **Pre-buy / Anti-Sniper / Trial / Capital Formation modules** — which combinations are working post-launch?
4. **veVIRTUAL governance roadmap** — when does the full DAO layer ship? What % of supply is staked?
5. **Hooks (event-driven smart contracts) in ACP** — what new agent behaviors does this unlock? *(Partially answered [2026-07-09](./2026-07-09-openx-hypermove-xrpl-onboard/01-virtuals-and-acp-refresh.md): `agent.on("entry")` + `beforeAction`/`afterAction` = extensibility without forks.)*
6. ~~Where does **n-payment SDK** plug into Virtuals' stack?~~ **Answered [2026-07-09](./2026-07-09-openx-hypermove-xrpl-onboard/02-integration-thesis.md)**: n-payment is already t54 x402 + RLUSD compatible = wire-compatible with the live Virtuals×T54×RippleX XRPL rail; plugs in as the builder-side settlement SDK + the OpenX/HyperMove onboarding layer. Moved to hypotheses above.
7. **XRPL Provider supply** — how many XRPL-native agents can Pham's 4 DevRel rooms realistically onboard into ACP by end of Aug 2026? (Top Tiger in the [pre-mortem](./2026-07-09-openx-hypermove-xrpl-onboard/04-gstack-and-pre-mortem.md).)

## Cross-references

- **n-payment topic** — Virtuals is BD outreach target #5; product-fit candidate for n-payment integration. See [`../n-payment/2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md`](../n-payment/2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md).
- **External** — virtuals.io, ACP docs, $VIRTUAL token tracker.

## How to add a session here

1. New folder: `research/virtuals/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. If the session answered an open question, move it from **Open research questions** to **Working hypotheses**.
