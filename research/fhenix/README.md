# Fhenix — Research Topic

Research on **Fhenix** (the FHE coprocessor company at `fhenix.io`) and the deep applied work to position **OpenX** (the FHE-AI-context project at `/Users/phamdat/privacy/fhe-ai-context/`) as the flagship Privacy-preserving AI product on the Fhenix ecosystem. The strategic angle: Fhenix has shipped CoFHE on Arbitrum + Ethereum mainnet, raised $22M+, and is running a $50K Buildathon with **Privacy-preserving AI as a named track** — OpenX is uniquely positioned to claim that slot.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-05-29 | Fhenix Buildathon × OpenX upgrade plan | [`2026-05-29-buildathon-and-openx-upgrade/`](./2026-05-29-buildathon-and-openx-upgrade/) | Market intel + Fhenix deep-dive (CoFHE, `@cofhe/sdk`, Buildathon, Lauren Dutton DevRel) + OpenX current-state audit + sequenced 5-day execution plan to win the Privacy-preserving AI track |

## Working hypotheses (evolving)

- **Fhenix has clean leader status in the FHE-on-EVM category as of May 2026.** CoFHE live on Ethereum + Arbitrum mainnet + Base testnet. $22M+ raised. Tandem (Offchain Labs) strategic. Active SDK monorepo updated *today*. The thesis is no longer speculative.
- **The empty competitive quadrant — encrypted memory + multi-rail pay + agent identity + signed bundles — is OpenX's slot to lose.** No competitor occupies the intersection. Position the brand as the *encrypted memory layer for AI agents*, not as "Patreon for agents."
- **Phala's own published FHE-vs-TEE comparison endorses combining both** — exactly OpenX's architecture. This is the strongest third-party validation available; quote it everywhere.
- **The Fhenix Buildathon is a 10-day-wave milestone-based program**, not a weekend hackathon. Submitting once and disappearing is wrong; sequencing 3 waves (Wave 1: mainnet + cognitive-memory explainer; Wave 2: KYA + paid agents; Wave 3: encrypted billing via n-payment v0.3) is right.
- **Lauren Dutton's public Calendly is a one-step DevRel relationship** — book it the same week as the `@cofhe/sdk` migration is shipped.
- **The big code work is small.** `@cofhe/sdk` migration (~14h) + mainnet redeploy (~1d) + brand-domain swap (~30m). The rest is positioning, content, and distribution discipline.
- **OpenX's biggest under-marketed asset is encrypted L1/L2/L3 cognitive memory** (23KB consolidator + 19KB visualization). No competitor has this. The cognitive-memory explainer is the headline of the Buildathon submission.

## Open decisions

1. **Buildathon submission deadline + wave-evaluation dates** — confirm with Lauren Dutton (book Calendly).
2. **Brand domain** — `openx.so` vs `openx.app` vs `openx.ai` vs other.
3. **n-payment v0.3 publication path** — separate package release or Wave 3 component of the OpenX submission.
4. **Mainnet deployer wallet funding** — Arbitrum mainnet ETH + Base mainnet USDC.
5. **First ecosystem-partner outreach** — Coffhee (encrypted trading), Silhouette (shielded trading), or Felend (DeFi lending) as the first partner-buyer.
6. **CLAUDE.md refresh** — update to reflect new positioning + retire older `/chat` single-agent references.
7. **`new-ui/` integration cadence** — 24 designed screens are sleeping; decide which ship in Wave 1 vs Wave 2 vs deferred.

## Cross-references

- **n-payment topic** — n-payment v0.3 privacy mode (FHERC20 adapter + ContextSeal + metadata filter) is part of OpenX's Wave 3 deliverable; FHE-on-payments is a co-narrative. See [`../n-payment/`](../n-payment/).
- **Kinetic topic** — sister agentic-payments product (Morph hackathon); shares x402 + ERC-8004 + cognitive-thesis foundation. See [`../kinetic/`](../kinetic/).
- **Virtuals topic** — Virtuals/ACP agent commerce; potential agent-buyers of OpenX brains. See [`../virtuals/`](../virtuals/).
- **External:**
  - Source code: `/Users/phamdat/privacy/fhe-ai-context/` (MIT)
  - Fhenix: `https://www.fhenix.io/`, `https://cofhe-docs.fhenix.zone/`, `https://github.com/FhenixProtocol`
  - Buildathon: `https://app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W/`
  - DevRel Calendly: `https://calendly.com/lauren-fhenix/30min`
  - Phala FHE-vs-TEE: `https://phala.com/learn/Confidential-Computing-vs-FHE`
  - Knowledge bases: `fhe-ai-context`, `agentic-market-research`, `signal-agentic-research`, `payment-skill`, `n-payment-source`.

## How to add a session here

1. New folder: `research/fhenix/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. If the session moved any open decision, update the **Open decisions** list.
