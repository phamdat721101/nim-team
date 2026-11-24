# 01 `overguild_page` Architecture & Tech Stack Deep Dive

This document details the code structure, component tree, design system, API proxying, and technical content directories within `/Users/phamdat/overguild/overguild_page`.

---

## 1. Project Overview & Package Configuration

- **Path**: `/Users/phamdat/overguild/overguild_page`
- **Build Tooling**: Vite 5 + TypeScript 5
- **Frontend Framework**: React 18
- **UI Components & Styling**: Tailwind CSS, `@radix-ui` primitives via shadcn/ui, `lucide-react`, `framer-motion`
- **Testing**: Vitest + Testing Library (`jsdom` environment)
- **Deployment**: Vercel serverless / static hosting (`vercel.json`)

---

## 2. Component Structure & Page Flow

The application is structured as a high-performance single-page landing site in `src/pages/Index.tsx`:

```
                           ┌────────────────────────────┐
                           │      src/pages/Index       │
                           └─────────────┬──────────────┘
                                         │
                 ┌───────────────────────┼───────────────────────┐
                 ▼                       ▼                       ▼
      ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
      │       Navbar       │  │    IntroSection    │  │   JourneySection   │
      │ (Pixel Logo + Nav) │  │  (Hero + Waitlist) │  │  (Quest Timeline)  │
      └────────────────────┘  └────────────────────┘  └────────────────────┘
                 │                       │                       │
                 └───────────────────────┼───────────────────────┘
                                         │
                         ┌───────────────┴───────────────┐
                         ▼                               ▼
              ┌────────────────────┐          ┌────────────────────┐
              │    JoinSection     │          │   FooterSection    │
              │ (CTA & Discord/TG) │          │  (Links & Socials) │
              └────────────────────┘          └────────────────────┘
```

### Key Sub-Components:
- `src/components/WaitlistForm.tsx`: Handles user email/wallet input, validates format, manages submitting state with Framer Motion transitions, and dispatches to `/api/waitlist`.
- `src/components/PixelCard.tsx`: Reusable container with clipped pixel corners and glow hover states.
- `src/components/PixelButton.tsx`: Custom button with retro 8-bit borders and sound/glow feedback.

---

## 3. Retro 8-Bit / RPG Design System

The visual identity is defined in `src/index.css` and `tailwind.config.ts`:

- **Typography**:
  - Primary body / headings: `Space Grotesk`
  - Accent / Pixel labels: `Press Start 2P` (`.font-pixel`)
- **Color Palette (CSS Variables)**:
  - `--primary`: Cyan (`180 100% 50%`)
  - `--secondary`: Gold (`45 100% 55%`)
  - `--accent`: Magenta (`300 80% 60%`)
- **Custom Utility Classes**:
  - `btn-pixel` / `btn-pixel-secondary`: Pixel-stepped button borders.
  - `card-pixel`: Cut-corner RPG container cards.
  - `input-pixel`: Retro input fields with glow focus.
  - `text-glow-cyan`, `text-glow-gold`, `text-glow-magenta`: Neon text drop-shadows.
  - `bg-grid`: Cyberpunk grid background pattern.
  - `scanlines`: CRT scanline overlay applied to page root.

---

## 4. API & Waitlist Proxy Pipeline

The waitlist submission flow is configured for both local development and Vercel production:

1. **Development Environment**:
   - `vite.config.ts` configures a reverse proxy:
     ```typescript
     server: {
       proxy: {
         '/api/waitlist': {
           target: process.env.VITE_WAITLIST_API || 'http://dev.overguild.com',
           changeOrigin: true,
           rewrite: (path) => path.replace(/^\/api\/waitlist/, '/waitlist')
         }
       }
     }
     ```
2. **Production Environment (Vercel)**:
   - `api/waitlist.ts` acts as a Vercel Serverless Function forwarding requests upstream to `http://dev.overguild.com/waitlist` with CORS headers and error handling.

---

## 5. Technical Content Hubs Inventory

The repository hosts 5 standalone technical deep-dive guides:

| Directory | Title / Focus | Associated Visual Asset | Core Primitives Covered |
|---|---|---|---|
| [`cdp-wallets/`](file:///Users/phamdat/overguild/overguild_page/cdp-wallets/) | Coinbase Developer Platform Wallets | `multi-wallet.png` | Server-custodied wallets, MPC, policy engines |
| [`eip-3009/`](file:///Users/phamdat/overguild/overguild_page/eip-3009/) | Gasless Authorizations | `eip-3009.png` | `transferWithAuthorization`, EIP-712 typed data |
| [`http-headers-x402-mpp/`](file:///Users/phamdat/overguild/overguild_page/http-headers-x402-mpp/) | HTTP 402 Micropayment Protocol | `header.png` | `X-Payment`, `X-Quote-Id`, Facilitator verification |
| [`ows-agent-wallet/`](file:///Users/phamdat/overguild/overguild_page/ows-agent-wallet/) | Open Wallet Standard (OWS) | `ows-agent-wallet.png` | Agent key management, multi-chain signing |
| [`solver-crosschain/`](file:///Users/phamdat/overguild/overguild_page/solver-crosschain/) | Cross-Chain Solver Routing | `solver.png` | Intents, settlement guarantees, liquidity relayers |
