# Topic — OverGuild

> *The builder community portal and quest board for Web3, AI agent payments, and decentralized infrastructure in Vietnam and APAC.*

This topic tracks all research, technical content, and cross-product integration related to **OverGuild** (`/Users/phamdat/overguild/overguild_page` and `overguild_farm_be`), including the public portal, quest board, technical research articles, and lighthouse dApp integrations across the `bd-team` ecosystem.

---

## 1. Overview & Ecosystem Role

| Attribute | Details |
|---|---|
| **Repository Path** | `/Users/phamdat/overguild/overguild_page` |
| **Role in Workspace** | `COMMUNITY` / `PORTAL` — Web3 quest board & builder community portal for OverGuild HCMC |
| **Tech Stack** | Vite + React 18 + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion |
| **Design Language** | Retro 8-bit / RPG pixel aesthetic (`Space Grotesk`, `Press Start 2P`, cyan/gold/magenta neon shadows) |
| **Associated Services** | `ai.overguild.com` (AI signal API), `signal.overguild.com` (Kinetic demo), `dev.overguild.com/waitlist` |
| **Sister Products** | [`n-payment`](../n-payment/), [`HyperMove`](../hypermove/), [`OpenX`](../openx/), [`Kinetic`](../kinetic/) |

---

## 2. Technical Content Hubs Hosted in `overguild_page`

`overguild_page` houses 5 production technical deep-dives with custom architectural diagrams:

1. **`cdp-wallets/`**: Coinbase Developer Platform Server-Custodied Wallets and multi-wallet orchestration.
2. **`eip-3009/`**: `transferWithAuthorization` gasless meta-transaction signatures on EVM.
3. **`http-headers-x402-mpp/`**: HTTP 402 Micropayment Protocol headers and facilitator verification.
4. **`ows-agent-wallet/`**: Open Wallet Standard (OWS) for autonomous AI agent keychains.
5. **`solver-crosschain/`**: Intent-based cross-chain solver routing and settlement.

---

## 3. Sessions

| Date | Session | Folder |
|---|---|---|
| 2026-08-24 | **OverGuild Page Traction Upgrade PRDs (Master PRD + 24 Tasks + 39/42 Gstack)** — exported a 3-document PRD package to `overguild_page/docs/prd/` to display live ecosystem traction (765+ weekly npm downloads on `n-payment SDK`, 10+ VN devs scaling to 4 APAC hubs on `HyperMove MCP`, `OpenX` FHE compute), network showcases (GOAT Bitcoin L2 grant, XRPL RLUSD & XLS-65/66/75, t54 Labs 1M+ tx facilitator), and an interactive tabbed code sandbox. | [`2026-08-24-overguild-page-traction-upgrade-prd/`](./2026-08-24-overguild-page-traction-upgrade-prd/) |
| 2026-08-24 | **OverGuild Page Workspace Integration & Technical Tracking** — connected `/Users/phamdat/overguild/overguild_page` to `bd-team` workspace. Analyzed architecture, React/Vite stack, waitlist proxies, 5 technical content hubs, and bidirectional cross-product integrations with `n-payment`, `HyperMove`, `OpenX`, and `Kinetic`. Wired into `scripts/product-status.sh` and `_brain/product-state.md`. | [`2026-08-24-overguild-page-workspace-integration/`](./2026-08-24-overguild-page-workspace-integration/) |

---

## 4. Cross-References

- [Workspace Product State](../../_brain/product-state.md)
- [Product Status Automation](../../scripts/product-status.sh)
- [Telegram Partner Pipeline Reopen (Dev x & OverGuild)](../cross-product/2026-08-11-telegram-partner-pipeline-reopen/)
- [XRPFi DevRel Proof of Work (OverGuild HCMC)](../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/)
