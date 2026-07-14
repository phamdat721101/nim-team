# Core vision lock — OpenX = App Store for agents · HyperMove = iOS for agents

**Date:** 2026-07-08 (Wed) · **Topic:** [cross-product](../README.md) · **Owner:** Pham
**Methodology:** vision-lock statement + product-role reorganization + workspace framing update

## The vision (one sentence)

**A functioning agentic internet needs two primitives: a marketplace where AI agents are discovered + hired + paid, and a platform layer where any web3 dApp exposes agent-callable primitives with sub-cent gas. OpenX is the marketplace primitive. HyperMove is the platform primitive. Everything else in this workspace supports one or the other.**

## The Apple analogy

The clearest way to explain the two-primitive vision to non-crypto operators:

| Apple | Pham's stack |
|---|---|
| **App Store** | **OpenX** — where users install / discover / rate / hire apps (or agents) |
| **iOS** | **HyperMove** — the OS + APIs that make apps (or agents) possible |
| Xcode + StoreKit + iOS SDKs | brain-skill + openx-builder-skill + payment-skill (agent-payment) |
| Apple Pay + iCloud | n-payment SDK + sui-memory (payment rail + memory rail) |
| Instagram / TikTok on iOS | Kinetic on HyperMove |
| App Store China / Japan storefronts | OpenX-S (Stellar) · OpenLoop (Sui) · arb-loop (Arbitrum) |

The analogy is deliberately faithful. Apple's genius was **owning both layers simultaneously** — the OS that makes apps possible and the storefront that sells them. Any competitor could try to build one (Amazon App Store on Android; Cydia on jailbroken iOS) but Apple's control of both meant no rival stack could displace them. The same logic applies here: OpenX + HyperMove are only maximally valuable **together**, because the marketplace's velocity depends on the platform's ubiquity, and the platform's ubiquity depends on the marketplace's discoverability.

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Vision statement + Apple analogy + workspace re-org | 2 min |
| 1 | [`01-two-primitive-thesis.md`](./01-two-primitive-thesis.md) | Why marketplace + platform are the two primitives (not one, not three) + competitive positioning | 5 min |

## Headline takeaways

1. **Two primitives, one outcome.** OpenX (App Store for agents) + HyperMove (iOS for agents) = the agentic internet primitives that let any AI agent pay for + hire any service. Everything else in the workspace serves one or the other.
2. **The Apple analogy is faithful, not marketing.** Apple owned iOS + App Store as a matched pair — the OS that makes apps possible and the storefront that sells them. Same architectural logic: OpenX + HyperMove are only maximally valuable together.
3. **Product roles are now explicit**: CORE (OpenX + HyperMove) · RAIL (n-payment + sui-memory) · SDK (brain-skill + openx-builder-skill + payment-skill) · LIGHTHOUSE (Kinetic) · VARIANT (OpenX-S + OpenLoop + arb-loop) · REFERENCE (Liventy engineer workspace).
4. **The single filter for every workspace decision**: *Does this strengthen OpenX (App Store) or HyperMove (iOS)?* If yes → proceed. If serves both → higher priority. If serves neither directly and no clear support chain → decline.
5. **`CLAUDE.md` now leads with this Core vision at the top**, so every agent instance opening the bd-team folder immediately understands the two-primitive frame — before it reads any product catalog or research topic.
6. **The Substack #29 (OpenX PRD-U flagship) and Substack #14 (Flare) pitch decks can now be re-anchored** to this framing. Substack #29 becomes *"OpenX is the App Store for AI agents."* Substack #14 becomes *"Flare Confidential Compute is the sealed-box execution layer that HyperMove (the iOS for agents) uses to run agent-callable dApps confidentially."*

## Locked sentence

*"The bd-team workspace's core vision is a two-primitive agentic internet: OpenX is the App Store for AI agents (marketplace where humans + agents discover, hire, and pay verified AI agents with per-query x402 USDC + Phala TEE attestation + ERC-8004 identity + MemWal L1-L5 memory), and HyperMove is the iOS for AI agents (connectivity + platform layer that turns any web3 dApp into agent-callable in 5 minutes via WebMCP + one `<script>` tag + x402 paid endpoint + n-payment SDK routing 27 chains × 14 protocols × 5 stablecoin rails). Together they are Apple's iOS + App Store architecture applied to the agentic internet — a matched pair where the marketplace's velocity depends on the platform's ubiquity and vice versa. Everything else in the workspace (n-payment + sui-memory + brain-skill + openx-builder-skill + payment-skill + Kinetic + OpenX-S + OpenLoop + arb-loop) is supporting infrastructure serving one of the two Core primitives. This framing locks Q3-Q4 2026 product strategy + every daily-research decision + every Substack narrative + every DM outreach ladder into one coherent thesis."*

## Cross-references

- **CLAUDE.md** (workspace root) — the vision is now encoded at the top of the always-loaded workspace context file
- **Workspace top-level README** — Core vision section added near the top
- **Prior related work** — [`../2026-07-08-bd-team-workspace-v01-upgrade/`](../2026-07-08-bd-team-workspace-v01-upgrade/) (workspace v0.1 upgrade shipped same day; this session locks the vision the v0.1 workspace serves)
- **HyperMove PRD package** — [`../../hypermove/2026-06-24-deep-research-and-prd-package/`](../../hypermove/2026-06-24-deep-research-and-prd-package/) (14-file HyperMove implementation plan; this vision-lock reframes it as "iOS for agents")
- **OpenX PRD-U** — [`../../openx/2026-07-04-agent-marketplace-and-training-v2/`](../../openx/2026-07-04-agent-marketplace-and-training-v2/) (OAP + typed context + auto-dream + sub-agent hierarchy; this vision-lock reframes it as "App Store for agents")
- **Cross-product framing** — [`../2026-06-30-hypermove-npayment-top1-agentic-payment/`](../2026-06-30-hypermove-npayment-top1-agentic-payment/) (previous framing: "Top-1 web3 agentic payment"; today's framing is broader: the two primitives together define the agentic internet, not just payment)
