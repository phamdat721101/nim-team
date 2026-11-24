# XRPL Markdoc Tags + DeFi Documentation Contribution Analysis (2026-10-18)

> Follow-up to the same day's Lending Protocol deep-dive, triggered by a direct user link to
> [`xrpl.org/resources/contribute-documentation/markdoc-tags`](https://xrpl.org/resources/contribute-documentation/markdoc-tags).

## Contents

- [`01-markdoc-and-defi-contribution-analysis.md`](./01-markdoc-and-defi-contribution-analysis.md) — full Markdoc tag reference (what each tag does + which ones matter for a DeFi contribution specifically) + a verified, GitHub-API-grounded inventory of the entire existing DeFi documentation tree + a ranked list of concrete, contributable DeFi `.md` content.

## Headline

Learned the Markdoc tag system (Redocly built-ins + XRPL custom tags), the Tutorial Guidelines structural skeleton (Introduction → Prerequisites → Source Code → Steps → See Also, 3-7 steps, LLM-training-data as an explicit design goal), and the exact `_tutorial-template.md` file contributors are expected to start from.

Then did a direct GitHub-tree inventory (not memory, not the rendered nav) of every existing DeFi tutorial, concept, and use-case page, cross-referenced against live `feature` RPC status. **The counter-intuitive finding**: Lending Protocol and Single Asset Vaults — still Devnet-only, `majority: null` — already have the densest tutorial coverage in the whole DeFi tree (9 tutorials combined). Meanwhile **Price Oracles is live on Mainnet (`enabled: true`) with a real, working code sample already in the repo (`_code-samples/price_oracles/`) and zero tutorial anywhere.** Same pattern for AMM+CLOB interaction (`_code-samples/amm-clob/`). And no page in the entire tree composes two DeFi primitives together — every tutorial is single-primitive.

## Locked sentence

*"The highest-leverage DeFi contribution right now is not another Lending Protocol tutorial — that primitive already has 6-of-6 lifecycle transactions documented despite being Devnet-only. It's a Price Oracle tutorial: the feature is live on Mainnet, a real tested code sample already exists with zero corresponding doc, and composing it with the Lending Protocol (feeding a live price into a loan's terms) would be the first cross-primitive DeFi tutorial in the entire tree — directly serving the Tutorial Guidelines' own stated rationale that these pages exist to teach LLMs and developers real compositional patterns, not just isolated API calls."*
