# Design system derivation (source-cited)

## 1. What's actually live today — `packages/frontend`

Source: `packages/frontend/tailwind.config.ts` (read in full) +
`packages/frontend/src/app/globals.css` (read in full). This is the real,
rendered-on-screen design system — every user of OpenX today sees this.

**Colors** (dark-mode only, `darkMode: 'class'`):

| Token | Value | Role |
|---|---|---|
| `background` | `#131314` | page background |
| `surface` | `#201f20` | base card surface |
| `surface-container-low` | `#1c1b1c` | recessed card (this is the exact class every existing `studio/` component uses — `SetupChecklist`, `KPICard`, `TrainingStagePill` all render on `bg-surface-container-low`) |
| `surface-container-high` | `#2a2a2b` | elevated surface |
| `primary` | `#00f0ff` (X-Blue cyan) | primary actions, active states |
| `on-primary` | `#00363a` | text on primary |
| `secondary` | `#13ff43` (Matrix-Green) | success/encrypted/active states |
| `tertiary` | `#d1bcff` | premium/highlight |
| `error` | `#ffb4ab` | error states |
| `on-surface` | `#e5e2e3` | primary text |
| `on-surface-variant` | `#b9cacb` | secondary/muted text |
| `outline` / `outline-variant` | `#849495` / `#3b494b` | borders |

**Typography**: `headline` + `body` both `Geist`, `mono` = `JetBrains Mono`.

**Radii**: `sm: 2px`, `DEFAULT: 4px`, `lg: 8px`, `xl: 12px` — notably
**sharper/less-rounded** than typical SaaS dashboards; components in
practice use `rounded-2xl` inline (Tailwind's built-in scale, not this
config's custom `radii` — meaning the actual rendered cards are already
rounder than the config's own scale suggests, a small internal
inconsistency worth noting but not fixing here, out of scope).

**Named CSS effects** (from `globals.css`, all real, all currently used):
`.encryption-glow` (X-Blue radial gradient + border-glow on hover — *"applied
to interactive surfaces to suggest 'this is cryptographically secured'"*
per the file's own comment), `.glass-panel` (translucent blur, used on the
discovery chat box), `.matrix-chip` (green status pill, "Active,
Encrypted, System Online"), `.agent-card-border` (holographic
cyan→green gradient ring on hover).

**Component vocabulary already in production** (read directly):
`SetupChecklist` (score bar + step list, Toku-inspired per its own header
comment), `KPICard` (label + big value + optional delta arrow),
`TrainingStagePill` (5-stage colored pill with tooltip), plus
`AgentRecentCalls`, `CognitiveLanes`, `WorkflowDagViz`, `AgentCard`,
`WalletConnect`, `TopUpModal`.

## 2. A real finding: `packages/ui`'s design tokens are stale and unused

Source: `packages/ui/src/tokens.ts` (read in full) + `packages/ui/src/index.ts`.

This package's own header comment says: *"Design tokens — single source of
truth for FHE Second Brain v1.0. Values aligned with
`new-ui/fhe_second_brain/DESIGN.md`."* Its color palette is **Indigo
primary (`#c0c1ff`) + Emerald secondary (`#4edea3`)** — completely
different from the live cyan/green system in §1. "FHE Second Brain" is an
earlier product name (per `PROJECT_CONTEXT.md`'s own opening line: *"OpenX
(formerly Fhedin)"* — a naming lineage, though "FHE Second Brain" isn't
literally the same string as "Fhedin," so this may be a third, even
earlier working name, not fully reconciled this session and flagged as
such rather than guessed at).

**Confirmed this package is not wired into what actually renders**:
`packages/frontend`'s `tailwind.config.ts` does not import or extend
`@fhe-ai-context/ui`'s `tailwind-preset.ts` — it declares its own
`theme.extend.colors` from scratch, matching §1's palette, not §2's. This
means `packages/ui`'s `Button`, `Input`, and other primitives (verified
present in `primitives.tsx`) are very likely **dead code from the
consuming app's perspective** — they may still compile and even be
imported somewhere unverified, but the design tokens driving their
Tailwind classes (`bg-primary-container`, `text-on-primary-container`,
etc.) resolve against `packages/ui`'s own preset, which nothing in
`packages/frontend` applies. **Not verified further this session** (would
require grepping every `packages/frontend` file for `@fhe-ai-context/ui`
imports, which is out of scope for a design-derivation file) — stated as a
strong signal, not a proven fact, per this workspace's own investigation
discipline.

**Decision**: this sub-project's design system derives from **§1 (the live
system)**, not §2 (the stale package). If a future session confirms
`packages/ui` truly has zero live consumers, that's a separate, valid
cleanup PRD (delete or fully adopt it) — explicitly out of scope here.

## 3. The new sub-project's design system — derived, not copied

**Design principle**: visually legible as "part of the OpenX family," but
with enough differentiation that a user never confuses "I'm in the
marketplace" with "I'm in agent management" — mirroring how many
multi-surface products (e.g., Stripe Dashboard vs. Stripe Docs, or
GitHub.com vs. GitHub Actions' own visual density) share a palette but
differ in density/layout register.

| Token | Marketplace app (unchanged) | Agent Portal sub-project (new) | Rationale |
|---|---|---|---|
| `background` | `#131314` | `#131314` (**same**) | Shared root background — this is the strongest "same family" signal, kept identical |
| `primary` | `#00f0ff` | `#00f0ff` (**same**) | Primary action color stays identical — a seller shouldn't have to relearn "what color means 'go'" |
| `secondary` | `#13ff43` | `#13ff43` (**same**) | Same reasoning |
| `surface-container-low` | `#1c1b1c` | `#1c1b1c` (**same**) | Card surfaces stay identical so ported components (`SetupChecklist` etc.) work with zero visual seams |
| Density | Standard marketing/marketplace spacing (generous, browsing-optimized) | **Tighter, data-dense** — smaller padding scale, more rows-per-screen, table-first layouts for Skills/Wallet-ledger | Agent management is an operator tool used repeatedly by the same person, not a browse-and-discover surface — density should match that job, the same way an admin panel is denser than a landing page |
| New accent | — | **A 5th token, `agent-accent: #7c5cff` (violet)**, used *only* for the sub-project's own nav/header chrome | The one deliberate departure — gives the sub-project a header/nav treatment distinct enough that a screenshot alone tells you which surface you're in, without touching the shared action-color vocabulary (primary/secondary stay untouched so a ported `SetupChecklist` or `KPICard` never needs re-theming) |
| Typography | Geist headline/body, JetBrains Mono | **Same** — no typography change, this is a management tool not a brand exercise |
| `.encryption-glow` / `.matrix-chip` / `.agent-card-border` effects | Used throughout | **Reused as-is on Wallet/Skills cards** — these effects already communicate exactly the right things ("this is cryptographically secured," "this is active/encrypted") for wallet balances and skill status, no new effect vocabulary needed |

**What is genuinely new**: only the `agent-accent` violet token (nav
chrome) and the density scale (spacing values, not colors). Everything
else — palette, radii, typography, named effects, component vocabulary —
is **inherited unchanged** from §1. This is a deliberate minimal-delta
choice: the user asked for "new UI/UX... based on UI/UX of current OpenX,"
which this reads as "derive from, differentiate just enough to be
legible as its own product," not "invent an unrelated visual language."

## 4. Tailwind config for the sub-project (concrete, ready to use)

```ts
// openx-agent-portal/tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Inherited verbatim from packages/frontend/tailwind.config.ts (§1) —
        // do not drift these; a ported component depends on them matching.
        background: '#131314',
        surface: '#201f20',
        'surface-container-low': '#1c1b1c',
        'surface-container-high': '#2a2a2b',
        primary: '#00f0ff',
        'on-primary': '#00363a',
        secondary: '#13ff43',
        tertiary: '#d1bcff',
        error: '#ffb4ab',
        'on-surface': '#e5e2e3',
        'on-surface-variant': '#b9cacb',
        outline: '#849495',
        'outline-variant': '#3b494b',
        // NEW — sub-project-only, nav/header chrome exclusively.
        'agent-accent': '#7c5cff',
        'on-agent-accent': '#f4f0ff',
      },
      fontFamily: {
        headline: ['Geist', 'system-ui', 'sans-serif'],
        body: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { sm: '2px', DEFAULT: '4px', lg: '8px', xl: '12px' },
      // NEW — density scale for the operator-tool register (§3).
      spacing: {
        'row-dense': '0.5rem',   // vs marketplace's default ~1rem card padding
        'table-cell': '0.375rem',
      },
    },
  },
  plugins: [],
};

export default config;
```

`globals.css` for the sub-project imports the marketplace app's 4 named
effects verbatim (`.encryption-glow`, `.glass-panel`, `.matrix-chip`,
`.agent-card-border`) — copy-paste those exact 4 blocks, add zero new
effects for v1.
