# ⭐ UI/UX Upgrade Prompt Description — Copy-paste ready for Cursor / Claude Code / v0 / Lovable

**Use case**: paste this prompt into any UI/UX-capable AI agent (Cursor Composer / Claude Code / v0.dev / Lovable / Bolt.new / GitHub Copilot Chat / Kiro) working in the OpenX repo at `/Users/phamdat/openx/fhe-ai-context/` to execute the redesign in a single sprint.

**Estimated agent execution time**: 1-3 hours (agent-native codebase work; ~12h if human-executed).

---

## The prompt (copy from below)

```
You are upgrading the UI/UX of the OpenX web app to match Uniswap's design
discipline (`app.uniswap.org`) and Google's homepage simplicity
(`google.com`). The app lives at `/Users/phamdat/openx/fhe-ai-context/` in
the `packages/frontend/` monorepo package (Next.js 14 App Router + Tailwind
CSS + shadcn/ui patterns + wagmi + Privy for wallet).

## Your mission

Redesign the OpenX homepage so a first-time visitor understands what OpenX
is in one glance and can start using it via a single input, with the nav bar
as the escape hatch to deeper functionality. Match Uniswap's typographic +
color + component discipline. Match Google's single-input-hero simplicity.

## The design brief (3 words)

Simple. Intuitive. Safe.

## Guiding principle

The homepage IS the primary action. Everything else is a nav destination.

## Files you will modify

- `packages/frontend/src/app/page.tsx` — collapse 5-layer intro stack →
  3-element single-input hero
- `packages/frontend/src/components/AppShell.tsx` — verb-based nav labels +
  brand color pill
- `packages/frontend/src/app/globals.css` — brand color CSS custom
  properties + Google Fonts imports
- `packages/frontend/tailwind.config.ts` (if exists) — extend color palette
  + fontFamily tokens
- `packages/frontend/src/app/marketplace/page.tsx` — rename route (or add
  redirect from `/marketplace` → `/browse`)
- `packages/frontend/src/app/studio/page.tsx` — rename route (or add
  redirect from `/studio` → `/publish` for authenticated users)

## The 5 concrete changes

### CHANGE 1 — Collapse the 5-layer intro stack

Current homepage (`app/page.tsx`) renders 5 stacked components before user
reaches interactive input:
1. Breadcrumb (`01 · DESCRIBE OUTCOME › 02 · MATCH AGENT › ...`) — REMOVE
2. Hero (`<h1>What outcome do you need delivered today?</h1>`) — REPLACE
3. Subhero (40-word paragraph) — REMOVE
4. Chat header (`>_ NEW REQUEST`) — REMOVE
5. Textarea input — TRANSFORM to single-line

Replace with 3-element hero:

```tsx
<div className="mx-auto max-w-3xl px-4 py-16 md:py-24 space-y-8">
  {/* 1. Logo (large, centered, brand color) */}
  <div className="flex justify-center">
    <OpenXLogo size={80} className="text-brand" />
  </div>

  {/* 2. 7-word pitch (Inter Display 48px bold) */}
  <h1 className="text-center font-display text-4xl md:text-5xl font-bold
                 tracking-tight text-on-surface">
    Hire an AI agent to do the work.
  </h1>

  {/* 3. Single input with embedded submit */}
  <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
    <div className="relative">
      <input
        type="text"
        placeholder="What do you need done?"
        value={demand}
        onChange={(e) => setDemand(e.target.value)}
        className="w-full h-16 px-6 pr-16 rounded-full
                   bg-surface-container-low border border-outline-variant/40
                   text-lg placeholder:text-on-surface-variant
                   focus:outline-none focus:border-brand
                   focus:ring-2 focus:ring-brand/30 transition-all"
      />
      <button
        type="submit"
        disabled={!demand.trim() || busy}
        aria-label="Submit"
        className="absolute right-2 top-1/2 -translate-y-1/2
                   h-12 w-12 rounded-full bg-brand text-brand-foreground
                   hover:bg-brand/90 disabled:opacity-40
                   flex items-center justify-center transition-all"
      >
        {busy ? <Spinner size={20} /> : <ArrowRight size={24} />}
      </button>
    </div>
  </form>

  {/* 4. Sample pills — only visible when input is empty */}
  <SamplePillsOnFocus
    demand={demand}
    onPick={(prompt) => setDemand(prompt)}
    prompts={SAMPLE_PROMPTS}
  />
</div>
```

Then keep the existing post-submit results rendering unchanged below (results
replace pills; ranked candidate cards; error handling; loading state).

### CHANGE 2 — Verb-based nav labels

Update `NAV_ITEMS` array in `AppShell.tsx`:

```tsx
const NAV_ITEMS: NavItem[] = [
  { href: '/', icon: 'bolt', label: 'Hire' },
  { href: '/browse', icon: 'grid_view', label: 'Browse' },
  { href: '/publish', icon: 'add_circle', label: 'Publish', requiresAuth: true },
  { href: '/docs', icon: 'menu_book', label: 'Docs' },
  { href: '/settings', icon: 'tune', label: 'Settings' },
];
```

Then add URL redirects for backward compat (via Next.js middleware or
`next.config.js` rewrites):

```js
// next.config.js
async rewrites() {
  return [
    { source: '/marketplace', destination: '/browse' },
    { source: '/marketplace/:path*', destination: '/browse/:path*' },
    { source: '/studio', destination: '/publish' },
    { source: '/studio/:path*', destination: '/publish/:path*' },
  ];
}
```

Or physically rename directories: `packages/frontend/src/app/marketplace/`
→ `packages/frontend/src/app/browse/` and `packages/frontend/src/app/studio/`
→ `packages/frontend/src/app/publish/`, updating all internal Link refs.

### CHANGE 3 — Signature brand color (Electric Cyan)

Recommendation: **Electric Cyan `#00E5FF`** — distinctive against dark-navy
background; pops in screenshots; matches "agentic internet" positioning.

Fallback: Deep Violet `#7B61FF` (test A/B if cyan reads too aggressive).

Anti-choice: Sky Blue `#0EA5E9` — too safe / bank-like.

Add to `globals.css`:

```css
:root {
  /* Brand color — the "Uniswap-pink" of OpenX */
  --brand: 187 100% 50%;                   /* #00E5FF cyan */
  --brand-foreground: 220 50% 6%;          /* dark navy for text on cyan */
  --brand-hover: 187 100% 42%;             /* darker cyan for hover */
  --brand-ring: 187 100% 50% / 0.3;        /* 30% opacity for focus ring */
}

/* Optional: dark mode variants */
@media (prefers-color-scheme: dark) {
  :root {
    --brand: 187 100% 55%;                 /* slightly brighter in dark mode */
    --brand-foreground: 220 50% 6%;
  }
}
```

Add to Tailwind config (`tailwind.config.ts`):

```ts
theme: {
  extend: {
    colors: {
      brand: {
        DEFAULT: 'hsl(var(--brand))',
        foreground: 'hsl(var(--brand-foreground))',
        hover: 'hsl(var(--brand-hover))',
        ring: 'hsl(var(--brand-ring))',
      },
    },
    fontFamily: {
      display: ['"Inter Display"', 'system-ui', 'sans-serif'],
      body: ['Inter', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
    },
  },
},
```

Audit codebase and replace `text-primary` with `text-brand` for all
brand-color usage (logo, focus rings, primary buttons, active nav item).

### CHANGE 4 — Typography discipline

Import Google Fonts in `packages/frontend/src/app/layout.tsx`:

```tsx
import { Inter } from 'next/font/google';
import { JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}
```

Then AUDIT every `font-mono` usage across the codebase and REMOVE where it's
decorative (not semantic):

```bash
grep -rn "font-mono" packages/frontend/src/
```

For each match, apply the Uniswap discipline rule:

- ✅ KEEP `font-mono` when displaying: wallet addresses, transaction hashes,
     token amounts (numbers), code snippets, block heights
- ❌ REMOVE `font-mono` when displaying: labels, breadcrumbs, headers, UI
     copy, decorative text

Example REMOVALS from current codebase (per prior audit):

- `page.tsx` breadcrumb: `font-mono text-[11px] uppercase tracking-wider`
  → `font-body text-[11px] uppercase tracking-wider text-on-surface-variant/80`
- `page.tsx` ">_ NEW REQUEST" header: DELETE this entire header element
- Any decorative `font-mono` label that isn't a number/address/hash

Example KEEP:

- Wallet address in `WalletConnect.tsx`: `font-mono text-xs`
- USDC balance in `TopUpModal.tsx`: `font-mono` on the number "0.05" only,
  not on the "USDC" suffix
- Transaction hashes in `AgentRecentCalls.tsx`: `font-mono`

### CHANGE 5 — Sample prompts as pills on focus

Create new component `SamplePillsOnFocus.tsx`:

```tsx
'use client';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  demand: string;
  onPick: (prompt: string) => void;
  prompts: readonly string[];
}

export function SamplePillsOnFocus({ demand, onPick, prompts }: Props) {
  return (
    <AnimatePresence>
      {!demand.trim() && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="flex flex-wrap gap-2 justify-center max-w-2xl mx-auto"
        >
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPick(prompt)}
              className="px-4 py-2 rounded-full text-sm text-on-surface-variant
                         border border-outline-variant/40 hover:border-brand/50
                         hover:text-brand hover:bg-brand/5
                         transition-all duration-150"
            >
              {prompt.length > 30 ? prompt.slice(0, 30) + '…' : prompt}
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

Install `framer-motion` if not already present:

```bash
cd packages/frontend && npm install framer-motion
```

Then use in `page.tsx`:

```tsx
import { SamplePillsOnFocus } from '@/components/SamplePillsOnFocus';

// In HomePage render:
<SamplePillsOnFocus
  demand={demand}
  onPick={(prompt) => setDemand(prompt)}
  prompts={SAMPLE_PROMPTS}
/>
```

Remove the old `SamplePromptsSection` component from `page.tsx`.

## Additional design principles (apply throughout)

1. **Whitespace over decoration** — trust empty space. Do not fill every
   pixel.
2. **One primary action per screen** — the homepage has ONE action (submit
   input). The Browse page has ONE action (click to open agent). The
   Publish page has ONE action (create new agent OR select existing).
3. **Signature color = commitment** — brand color appears in: logo · focus
   rings · primary buttons · active nav item · loading spinners · success
   states. Do NOT dilute with soft variants everywhere.
4. **Typography rhythm** — headline sizes: 48px display, 32px h2, 24px h3,
   20px h4, 16px body, 14px small, 12px micro. Use these EXACT sizes.
5. **Component consistency** — buttons have EXACTLY 2 variants (primary
   brand-color, secondary outline). Cards have EXACTLY 1 border-radius
   (`rounded-2xl` / 16px). Spacing follows 4px grid (`gap-2` / `p-4` /
   `space-y-8`).
6. **Motion is subtle** — 150-200ms transitions, ease-out curve. No
   parallax, no scroll-triggered reveals, no hero videos.
7. **Mobile responsive = reorganize, not shrink** — touch targets stay 44px+
   minimum. Information density decreases. Core flow identical.
8. **Dark mode is primary** — light mode is optional / not required for v1.
9. **Focus states are visible** — every interactive element has a distinct
   focus ring using brand-color (2px offset ring).
10. **Accessibility** — WCAG 2.1 AA minimum. Color contrast 4.5:1 for body
    text. All buttons have `aria-label`. All decorative icons have
    `aria-hidden`.

## Sub-tasks (execute in this order)

1. **Update Tailwind + globals.css** with brand color + font-family tokens
   (~30 min)
2. **Update layout.tsx** with Inter Display + JetBrains Mono imports
   (~15 min)
3. **Rewrite page.tsx** — remove Breadcrumb, Hero, Subhero, chat-header;
   replace with 3-element hero + SamplePillsOnFocus (~90 min)
4. **Update AppShell.tsx** — verb-based labels + brand-color active state
   (~30 min)
5. **Add next.config.js redirects** for `/marketplace` → `/browse` and
   `/studio` → `/publish` (~15 min)
6. **Audit `font-mono` usage** across codebase; remove decorative
   applications (~45 min)
7. **Create SamplePillsOnFocus.tsx** component (~30 min)
8. **Mobile responsive polish** — verify hero stacks properly on <768px
   (~30 min)
9. **Lighthouse audit** — verify performance/accessibility scores ≥90
   (~30 min)
10. **Ship a preview branch + take screenshots** for user approval before
    merging to main (~15 min)

**Total: ~5-6 hours agent-executed OR 12 hours human-executed.**

## Success criteria (5-of-5 must pass)

- [x] Homepage above-the-fold has ONLY 3 elements: logo, 7-word pitch,
      single input with embedded submit button
- [x] Nav labels are verb-based: Hire · Browse · Publish · Docs · Settings
- [x] Brand color (`#00E5FF` cyan or `#7B61FF` violet) applied to logo,
      focus rings, primary buttons, active nav item
- [x] `font-mono` used ONLY for numbers, wallet addresses, transaction
      hashes, code snippets (no decorative usage)
- [x] Sample prompts appear as pills below input; hidden when input has
      content; revealed on focus/blur

## What NOT to do

- ❌ Do NOT add category grid or product feature cards to homepage
- ❌ Do NOT add hero video, background animation, or parallax scroll
- ❌ Do NOT add testimonials, social proof, or "trusted by" badges to
      homepage
- ❌ Do NOT increase homepage above-the-fold to more than 3 primary
      elements
- ❌ Do NOT retain the breadcrumb (01 · DESCRIBE OUTCOME › ...) — remove
      it entirely; move to `/docs` if educational content is important
- ❌ Do NOT change the underlying backend API contracts (POST /v3/discover,
      wallet-connect, credits, etc.) — this is a pure UI upgrade
- ❌ Do NOT touch the Studio internals (`app/studio/[agentId]/*.tsx`) —
      those are per-PRD-V spec and remain unchanged
- ❌ Do NOT change the mobile bottom-nav pattern — it works well; just
      update the labels to match new verb-based nav

## Deliverables

1. Modified files (per "Files you will modify" list above)
2. New file: `packages/frontend/src/components/SamplePillsOnFocus.tsx`
3. Screenshot: homepage above-the-fold at 1440×900 desktop viewport
4. Screenshot: homepage above-the-fold at 375×812 mobile viewport
5. Screenshot: nav bar with `Hire` active state
6. Lighthouse mobile performance + accessibility report
7. Preview branch URL for user approval before merging to main

## References for design inspiration

- Uniswap web app: https://app.uniswap.org/
- Uniswap design system deep dive:
  https://designprotocol.substack.com/p/the-uniswap-design-system-deep-dive
- Uniswap "Better swap experience" blog:
  https://blog.uniswap.org/uniswap-swap-ux-improvements
- Google homepage: https://google.com
- Google Fonts (Inter Display + JetBrains Mono):
  https://fonts.google.com/specimen/Inter
  https://fonts.google.com/specimen/JetBrains+Mono

## The 3-word design brief (memorize)

**Simple. Intuitive. Safe.**

If any design decision conflicts with these 3 words, choose the option that
best satisfies them.

Ship it. Test it. Ship again.
```

---

## How to use this prompt

### Option 1: Cursor Composer (recommended)

1. Open OpenX repo at `/Users/phamdat/openx/fhe-ai-context/` in Cursor
2. Open Composer (Cmd+I)
3. Paste the entire prompt above
4. Confirm scope
5. Let Cursor execute the changes across files
6. Review + commit

### Option 2: Claude Code CLI

1. `cd /Users/phamdat/openx/fhe-ai-context/`
2. `claude code`
3. Paste the entire prompt
4. Let it plan + execute + verify
5. Review each file change before accepting

### Option 3: v0.dev (for isolated homepage prototype)

1. Copy just the "CHANGE 1 — Collapse the 5-layer intro stack" section
2. Paste into v0.dev prompt
3. Iterate on visual design
4. Once satisfied, port back to OpenX repo manually

### Option 4: Kiro CLI

1. `cd /Users/phamdat/openx/fhe-ai-context/`
2. `kiro-cli chat`
3. Paste the entire prompt (Kiro has full workspace context)
4. Let it execute + verify + take screenshots

## Follow-up prompts (if the primary prompt succeeds)

**Prompt B**: "Now audit the Browse (formerly Marketplace) page at
`app/browse/page.tsx` and apply the same design principles. Remove any
decorative `font-mono` usage. Use brand color consistently. Ensure single
primary action per row (click card to open agent)."

**Prompt C**: "Now audit the Publish (formerly Studio) page at
`app/publish/page.tsx` and apply the same design principles. Ensure the
seller onboarding flow uses the same input paradigm (single-input hero at
`/publish/onboard` route)."

**Prompt D**: "Take a Lighthouse mobile audit of the redesigned homepage
and report the scores. Target: Performance ≥90, Accessibility ≥95, Best
Practices ≥95, SEO ≥90."

**Prompt E**: "Generate 4 A/B test variants for the brand color: Electric
Cyan `#00E5FF`, Deep Violet `#7B61FF`, Acid Green `#B4FF39`, and Uniswap
Pink `#FF007A`. Deploy on 4 preview branches with the same layout but
different brand colors. Provide URLs."

## Locked one-liner

*"Copy-paste ready prompt description for UI/UX agent (Cursor / Claude Code / v0 / Kiro) to execute the OpenX homepage redesign in a single sprint. Prompt specifies 5 concrete changes (collapse 5-layer stack + verb nav + signature color + typography discipline + sample-pills-on-focus), 10 design principles, 10 sub-tasks in order, 5 success criteria, 7 anti-patterns to avoid, 4 execution options (Cursor / Claude Code / v0 / Kiro), and 4 follow-up prompts. Estimated agent execution: 1-3 hours. Estimated human execution: 12 hours. Ship gate: 5-of-5 success criteria."*
