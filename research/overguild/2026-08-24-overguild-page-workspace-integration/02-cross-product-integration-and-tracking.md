# 02 Cross-Product Integration & Workspace Tracking Matrix

This document maps how **`overguild_page`** connects to the broader 11 products in `bd-team` and outlines the live automated tracking pipeline.

---

## 1. Cross-Product Synergy Matrix

```
                                  ┌─────────────────────────────────────────┐
                                  │             OverGuild Page              │
                                  │   (Quest Board, Builder Community &     │
                                  │       Technical Content Hubs)           │
                                  └────────────────────┬────────────────────┘
                                                       │
         ┌─────────────────────┬───────────────────────┼───────────────────────┬─────────────────────┐
         ▼                     ▼                       ▼                       ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│    n-payment     │  │    HyperMove     │  │      OpenX       │  │ Kinetic (signal) │  │   brain-skill    │
│  (x402 & EIP-    │  │  (WebMCP Quest   │  │  (Agent Showcase │  │ (Lighthouse dApp │  │ (Ingest Content  │
│   3009 Headers)  │  │   Integration)   │  │   & Discovery)   │  │ signal.overguild)│  │    Articles)     │
└──────────────────┘  └──────────────────┘  └──────────────────┘  └──────────────────┘  └──────────────────┘
```

| Product | Synergy / Integration Vector | Concrete Implementation |
|---|---|---|
| [`n-payment`](file:///Users/phamdat/payment/n-payment) | **Payment Protocol Documentation & Demos** | `overguild_page`'s `http-headers-x402-mpp/` and `eip-3009/` articles document the exact protocol wires used by `n-payment`'s `fetchWithPayment(url)`. |
| [`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app) | **WebMCP Integration for Quests** | Exposing `webmcp.json` on `overguild_page` allows AI agents to query active quests, leaderboard stats, and submit quest completions autonomously. |
| [`OpenX`](file:///Users/phamdat/openx/fhe-ai-context) | **Community Agent Marketplace Hub** | OverGuild acts as the community launchpad for Vietnamese builders publishing agents on OpenX. (Reflected in commit `0c253d2 refactor page structure & share OpenX`). |
| [`Kinetic (signal)`](file:///Users/phamdat/initia/signal) | **Lighthouse dApp Host** | Kinetic's prediction card reference app is hosted and operated under `signal.overguild.com`. |
| [`brain-skill`](file:///Users/phamdat/openx/brain-skill) | **Content Vectorization** | `brain-skill` can ingest OverGuild's technical articles into the shared knowledge base for agent retrieval. |

---

## 2. Automated Workspace Tracking Architecture

`overguild_page` is now fully wired into the `bd-team` operating system:

1. **Monorepo Status Poller** ([`scripts/product-status.sh`](file:///Users/phamdat/biz-team/bd-team/scripts/product-status.sh)):
   - Evaluates `/Users/phamdat/overguild/overguild_page` on every run.
   - Extracts current Git branch (`main`), package version (`0.0.0`), latest commit date, and commit hash.
2. **Product State Mirror** ([`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md)):
   - Emits live status table:
     ```markdown
     | COMMUNITY | ✅ OverGuild Page | `0.0.0` | `main` | 2026-06-28 | fix build error |
     ```
3. **Sibling Linking** ([`scripts/clone-products.sh`](file:///Users/phamdat/biz-team/bd-team/scripts/clone-products.sh)):
   - Verifies path existence and reports git status across developer workstations.

---

## 3. Recommended Next Actions for OverGuild Page

1. **WebMCP Quest Tool**: Add `.well-known/webmcp.json` to `public/` in `overguild_page` exposing quest queries (`overguild.quests.list`, `overguild.quest.status`).
2. **Interactive x402 Header Playground**: Add an interactive UI widget leveraging `n-payment`'s x402 client directly in the `http-headers-x402-mpp` page.
3. **Regular Status Polling**: Run `bash scripts/product-status.sh` as part of the standard Monday/Wednesday/Friday daily research routine.
