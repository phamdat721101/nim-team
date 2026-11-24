# 00 TL;DR — OverGuild Page Workspace Integration

**Goal**: Connect `/Users/phamdat/overguild/overguild_page` to `bd-team` to establish real-time tracking, technical visibility, and cross-product synergy across the ecosystem.

---

## 1. What is `overguild_page`?

- **Path**: `/Users/phamdat/overguild/overguild_page`
- **Role**: `COMMUNITY` / `PORTAL` — Web3 quest board & builder community portal for OverGuild HCMC.
- **Tech Stack**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Vitest.
- **Design Aesthetic**: Retro 8-bit / RPG pixel design system with Press Start 2P accents, neon glow cyan/gold/magenta shadows, and CRT scanlines.
- **Live State**: Clean git working tree on `main`, last commit `d73125f fix build error`.

---

## 2. Technical Asset Breakdown

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                            overguild_page Asset Inventory                                │
├──────────────────────────┬────────────────────────────┬──────────────────────────────────┤
│ 1. Core Landing Page     │ 2. Backend & Waitlist      │ 3. Technical Content Hubs        │
│  • Navbar                │  • /api/waitlist proxy     │  • cdp-wallets/                  │
│  • IntroSection          │  • Vercel serverless func  │  • eip-3009/                     │
│  • JourneySection        │  • Target: dev.overguild   │  • http-headers-x402-mpp/        │
│  • JoinSection + Footer  │    .com/waitlist           │  • ows-agent-wallet/             │
│  • Retro Design System   │  • WaitlistForm component  │  • solver-crosschain/            │
└──────────────────────────┴────────────────────────────┴──────────────────────────────────┘
```

---

## 3. How It Is Now Tracked in `bd-team`

1. **Automated Tracking**:
   - Registered in [`scripts/product-status.sh`](file:///Users/phamdat/biz-team/bd-team/scripts/product-status.sh) and [`scripts/clone-products.sh`](file:///Users/phamdat/biz-team/bd-team/scripts/clone-products.sh) as Product #12.
   - Reflected live in [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md):
     ```markdown
     | Role | Product | Version | Branch | Last commit date | Last commit subject |
     |---|---|---|---|---|---|
     | COMMUNITY | ✅ OverGuild Page | `0.0.0` | `main` | 2026-06-28 | fix build error |
     ```
2. **Cross-Product Synergies**:
   - **`n-payment`**: Shares EIP-3009, x402 headers, and CDP wallet integration patterns.
   - **`HyperMove`**: Exposes WebMCP tools for quest interaction.
   - **`OpenX`**: Community builder onboarding and showcase.
   - **`Kinetic`**: Lighthouse prediction market reference at `signal.overguild.com`.
