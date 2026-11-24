# Aave Daily Research — 2026-10-25

> In-cadence Sunday weekly catch-up. **First Aave daily briefing.** Bootstrapped the topic's missing daily prompt (v1.00) and upgraded it to **v1.01** the same session (Rule #03 core-vs-periphery incidents, Rule #04 governance-stage evidence tier).

## Contents

| File | Covers |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | 4-state briefing: context, 3 KILLER signals + sustained, metrics baseline, latest tech stack, trending use cases, feature highlights |
| [`01-build-with-all-products.md`](./01-build-with-all-products.md) | Repo-grep-grounded 13-product build matrix, 5 cross-product compositions, Day-1 list |
| [`PROMPT-UPGRADE-2026-10-25.md`](./PROMPT-UPGRADE-2026-10-25.md) | Why the bootstrap, new Rules #03/#04, `notServed` refinement, live MCP probe recipe |
| [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) | The reusable daily prompt, now v1.01 |

## Headline takeaways

1. **V4 is now multi-chain and multi-asset-class.** It runs on Arc (Sep 16) and Base with an Equities Hub of 7 Coinbase tokenized stocks (Oct 7 changelog, ~$10.1M deposits). SPCXc and Tether's USAT (Avalanche RWA hub) are pending at the ARFC / Direct-to-AIP stage. V4 deposits were >$1B in September.
2. **The live API shows more than the news:** `mcp.aave.com` `get_chains` lists 4 served V4 chains plus **OP Mainnet as `notServed`** (likely staging, provisional). **Arbitrum is V3-only.** The tool count is steady at 53.
3. **Agentic DeFi has split into "Aave prepares, the wallet authorizes"** (MetaMask Agent Wallet Guard Mode). Risk is automating too: Risk Stewards (AIP 523) and the LlamaGuard PT risk oracle on Chainlink CRE.
4. **The FlashLoopAdapter periphery exploit (Oct 1, ~$305K)** is a bug class, not an Aave-core failure. rollover-skill's `PortableMultiSplitFlashExecutor` was checked and is not exposed. Three other executors are still unchecked.
5. **Every product we ship is V3-only** (grep-verified). The capturable gap is policy + simulation + attestation + paid settlement between Aave's free prepare and the wallet's authorize. Top moves: the HyperMove `guarded_prepare` paid tool and the OpenX "Aave Position Guardian" seller-agent.

## F2 Gstack

**Effective unlocks: 3** (baseline session, no prior delta): V4 multi-chain read gap, the agent prepare/authorize split, and periphery bug-class hardening. **Grade: B+.** Live-API evidence and repo grounding are strong. GHO supply and Horizon deposits are stale (April/May figures), and the revenue figure is missing.

## Locked sentence

*"Aave's growth has moved to V4 — four live chains, a tokenized-equities hub on Base, an RWA credit hub queued on Avalanche, and OP Mainnet already registered in its own API — while its free, 53-tool MCP plus MetaMask's policy-gated Agent Wallet split agentic DeFi into 'Aave prepares, the wallet authorizes'; every one of our products still speaks only V3, and the value left for us to capture is the policy, simulation, attestation, and paid settlement layer between those two halves."*
