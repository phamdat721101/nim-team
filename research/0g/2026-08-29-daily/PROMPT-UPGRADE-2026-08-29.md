# PROMPT-UPGRADE — 2026-08-29 (v0 → v1, topic genesis)

**Prompt version:** v1 (first session creates the baseline prompt — no legacy rules engine to bump).
**Surfaces:** 0G daily research runs as a **dependency + GTM** (not price-ticker) network brief.

## Delta

| Action | Item | Rationale |
|---|---|---|
| CREATE | v1 baseline | First 0G daily session — no prior rules to diff against. |
| ADD | Signal line — Network state snapshot | Track mainnet status (explorers live), accounts, txns, blocks, partners, private-AI tokens as the anchor. |
| ADD | Signal line — Standards (ERC-8004) | Trustless-agents standard is the direct mapping to OpenX/HyperMove agent work. |
| ADD | Signal line — x402 / machine-economy Finance | Payment rail for n-payment + card on/off-ramp edge. |
| ADD | Signal line — Model pipeline | Which models are live on 0G Compute (inference fallback surface). |
| ADD | Signal line — Builder distribution | Hackathons / accelerator / Ecosystem Growth Fund openings. |
| ADD | Surfaces — 0g.ai, docs.0g.ai, blog.0g.ai, ChainScan, StorageScan, foundation | The recurring fetch set for AutoResearch. |
| ADD | Rule — Product-mapping convention | Every signal maps to the 12-product matrix (n-payment rail, HyperMove inference, OpenX pinning, brain-skill memory, etc.). |
| ADD | Rule — What NOT to build | Never rebuild 0G DA/storage/validators; consume 0G as dependency + GTM. |

## V1 Signal Lines

1. **Network state** — mainnet live: ChainScan (Mainnet) + StorageScan; accounts 5.5M, txns 29.2M,
   blocks 42.9M, partners 250+, private-AI tokens 311.6B (all Aug 2026 homepage figures — re-verify each run).
2. **Standards** — ERC-8004 Trustless Agents Standard support (since Jul 14, 2026); any further
   agent-standard / attestation alignment.
3. **Machine economy** — x402 micropayments, 0G Chain Finance layer (payments/stablecoins/agent
   wallets), card on/off-ramp on 0G Private Computer.
4. **Model pipeline** — newly live models on 0G Compute (Qwen, DeepSeek, MiniMax, GLM, 0GM
   proprietary); treats models as an inference-integration surface, not a trend chart.
5. **Builder distribution** — hackathons, Apollo Accelerator, Ecosystem Growth Fund, grant/track
   openings that bd-team can enter.
6. **Verifiable compute + storage** — 0G Compute TEE verifiable inference, 0G Storage Merkle-DAG
   pinning as an agent-memory/knowledge provenance surface.

## Surfaces (fetch set)

| Surface | URL | Anchor |
|---|---|---|
| Homepage | https://0g.ai | network-state stats + product lines |
| Docs / Builder Hub | https://docs.0g.ai | SDKs, Galileo testnet, storage/compute guides |
| Blog / Newsroom | https://0g.ai/blog | news, partnerships, releases |
| Mainnet Explorer | ChainScan | on-chain state |
| Storage Explorer | StorageScan | storage state |
| Foundation / Growth | 0G Foundation | accelerator + grants |

## Errors / outlook

- This is a **genesis** prompt; early 0G dailies will focus on re-verifying the network-state anchor
  and converting the model-pipeline + distribution lines into concrete K1–K4 execution, not price.
- Watch for: 0G mainnet stress/unlocks (infra risk), ERC-8004 tooling churn, and the next hackathon /
  accelerator window (learn from ETHGlobal Lisbon's 67 builds / 9 winners).
