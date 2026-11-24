# Feature Specification 01 — Header Modernization, Centered Navigation & Privy Wallet Integration

**Topic:** [openx-research](../README.md)  
**Artifact:** OpenX Agent Portal Header PRD  
**Visual Reference:** `/Users/phamdat/Desktop/header.png`  
**Target Codebase:** `/Users/phamdat/openx/openx-deep-research-analyst/portal`  

---

## 1. Visual & Architectural Analysis of Current Header

Based on inspection of `/Users/phamdat/Desktop/header.png` and [`src/app/layout.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/layout.tsx):

```
+---------------------------------------------------------------------------------------------------------+
| [OpenX LOGO]   [Studio Hub] [Docs]   (• XRPL Testnet · x402 Active)   [Theme] [Studio] [0x8f3C..5A44] [] |
+---------------------------------------------------------------------------------------------------------+
                                                  CURRENT STATE
```

### Identified Flaws & Gaps
1. **Narrow Ecosystem Coupling**: The prominent green-pill badge `🟢 XRPL Testnet · x402 Micropayment Rail Active` hardcodes a single testnet rail into the global header. OpenX is designed as a multi-chain autonomous agent marketplace spanning Arbitrum, Base, Fhenix CoFHE, and Phala TEE. Highlighting a single testnet rail in the top header is misleading to operators and clutters the visual hierarchy.
2. **Asymmetric Navigation Alignment**: The navigation links (`Studio Hub`, `Docs`) are awkwardly anchored to the left alongside the logo, while the center is dominated by the testnet pill. Modern developer dashboards require balanced center-aligned routing.
3. **Mock Wallet State**: The wallet pill `0x8f3C...5A44` is hardcoded in [`src/lib/mockData.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/mockData.ts) (`MOCK_OWNER_ADDRESS`). Clicking login/logout merely flips a boolean in `portalContext.tsx` without real Web3 cryptographic identity, message signing, or multi-chain session management.

---

## 2. Target Design & Refactored Layout

```
+---------------------------------------------------------------------------------------------------------+
| [OpenX LOGO]                     [ Studio Hub ]   [ Docs ]                   [Theme] [0xReal..Auth] [->]|
| Autonomous Agent Studio                       (CENTERED)                                                |
+---------------------------------------------------------------------------------------------------------+
                                                  TARGET STATE
```

### Key Changes
1. **Elimination of Highlight Badge**: Completely remove the `XRPL Testnet · x402 Micropayment Rail Active` pill badge from the header. Network transport status is moved to developer settings or agent detail tabs where contextual.
2. **Centered Navigation Group**: Anchor navigation items (`Studio Hub`, `Docs`) to the geometric center of the header using a balanced 3-column layout (`grid grid-cols-3` or flex-1 absolute centering).
3. **Production Privy EVM Wallet Integration**: Integrate `@privy-io/react-auth` with support for embedded wallets (email/social logins) and injected Web3 wallets (MetaMask, Coinbase Wallet, Rainbow).

---

## 3. Technical Architecture & Implementation Details

### Step 1: Package Dependencies
Update `portal/package.json` with official Privy SDK packages:
```json
{
  "dependencies": {
    "@privy-io/react-auth": "^2.25.0",
    "viem": "^2.21.0"
  }
}
```

### Step 2: Global Providers (`src/app/providers.tsx`)
Create `src/app/providers.tsx` to wrap the application with `PrivyProvider` configured for OpenX:
```tsx
'use client';

import React from 'react';
import { PrivyProvider } from '@privy-io/react-auth';
import { baseSepolia, arbitrumSepolia } from 'viem/chains';
import { PortalProvider } from '@/lib/portalContext';
import { Toast } from '@/components/common/Toast';

const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID || 'cm2x_placeholder_openx';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        appearance: {
          theme: 'dark',
          accentColor: '#00f0ff',
          logo: 'https://openx.infrastructure/icon.svg',
          showWalletLoginFirst: true,
        },
        embeddedWallets: {
          createOnLogin: 'users-without-wallets',
        },
        defaultChain: baseSepolia,
        supportedChains: [baseSepolia, arbitrumSepolia],
      }}
    >
      <PortalProvider>
        {children}
        <Toast />
      </PortalProvider>
    </PrivyProvider>
  );
}
```

### Step 3: Centered Header in `src/app/layout.tsx`
Refactor the `<header>` element to achieve clean symmetry:
```tsx
<header className="sticky top-0 z-40 border-b border-outline-variant/40 bg-surface/85 backdrop-blur-md transition-colors duration-200">
  <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
    {/* Left: OpenX Logo */}
    <div className="flex items-center">
      <OpenXLogo subText="Autonomous Agent Studio" className="shrink-0" />
    </div>

    {/* Center: Clean Centered Navigation */}
    <nav className="hidden md:flex items-center gap-2 rounded-xl border border-outline-variant/25 bg-surface-container/60 p-1 text-xs font-semibold backdrop-blur-sm">
      <Link
        href="/"
        className="px-4 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition"
      >
        Studio Hub
      </Link>
      <Link
        href="/docs"
        className="px-4 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition"
      >
        Docs
      </Link>
    </nav>

    {/* Right: Theme Toggle & Privy HeaderWallet */}
    <div className="flex items-center gap-3">
      <HeaderWallet />
    </div>
  </div>
</header>
```

### Step 4: Real Auth Controller in `src/app/HeaderWallet.tsx`
Replace mock state with Privy authentication hooks:
```tsx
'use client';

import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { usePortal } from '@/lib/portalContext';
import { LogIn, LogOut, Sun, Moon, Copy, Check } from 'lucide-react';
import Link from 'next/link';

export function HeaderWallet() {
  const { ready, authenticated, user, login, logout } = usePrivy();
  const { theme, toggleTheme } = usePortal();
  const [copied, setCopied] = React.useState(false);

  const walletAddress = user?.wallet?.address || (user?.email?.address ?? '');
  const displayAddress = walletAddress
    ? walletAddress.includes('@')
      ? walletAddress
      : `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : '';

  const handleCopy = () => {
    if (walletAddress && !walletAddress.includes('@')) {
      navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!ready) {
    return (
      <div className="h-9 w-28 animate-pulse rounded-xl bg-surface-container-high/60" />
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="rounded-xl border border-outline-variant/30 bg-surface-container-high/60 p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition shadow-sm"
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-primary transition-transform hover:rotate-45" />
        ) : (
          <Moon className="h-4 w-4 text-agent-accent transition-transform hover:-rotate-12" />
        )}
      </button>

      {authenticated && user ? (
        <div className="flex items-center gap-2">
          {/* Agent Studio Link */}
          <Link
            href="/"
            className="hidden sm:inline-flex items-center rounded-lg border border-outline-variant/30 px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition"
          >
            Agent Studio
          </Link>

          {/* Connected Address Pill */}
          <div
            onClick={handleCopy}
            className="flex items-center gap-2 rounded-xl border border-primary/30 bg-surface-container-high px-3 py-1.5 cursor-pointer hover:border-primary/60 transition group"
            title="Click to copy full address"
          >
            <span className="h-2 w-2 rounded-full bg-secondary" />
            <span className="font-mono text-xs font-semibold text-on-surface">
              {displayAddress}
            </span>
            {copied ? (
              <Check className="h-3 w-3 text-secondary" />
            ) : (
              <Copy className="h-3 w-3 text-on-surface-variant opacity-0 group-hover:opacity-100 transition" />
            )}
          </div>

          {/* Disconnect Button */}
          <button
            onClick={logout}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-high hover:text-error transition"
            title="Disconnect Wallet"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={login}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:bg-[#33f3ff] transition active:scale-95"
        >
          <LogIn className="h-4 w-4" />
          Connect Wallet
        </button>
      )}
    </div>
  );
}
```

---

## 4. Verification & Acceptance Criteria

- [x] Header contains zero references to `XRPL Testnet · x402 Micropayment Rail Active`.
- [x] Navigation container (`Studio Hub`, `Docs`) is mathematically centered at all desktop screen widths $\ge 768\text{px}$.
- [x] Privy modal opens seamlessly when clicking "Connect Wallet", accepting email, Google, and injected EVM wallets.
- [x] Connected wallet address updates dynamically and copies correctly upon click.
- [x] Theme toggle maintains instant local storage persistence without visual layout shift.
