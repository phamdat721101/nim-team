# Uniswap + Google design patterns — reference extraction

## Part 1 — Uniswap design system (per [designprotocol.substack](https://designprotocol.substack.com/p/the-uniswap-design-system-deep-dive))

### The pink problem they solved

> "Pink is a weird choice for a financial product. Traditional finance runs on blue. Trust, stability, reliability. Every bank, every brokerage, every fintech defaults to blue because it's safe. Nobody gets fired for choosing blue. **Uniswap went pink. Magenta specifically. And it worked.**"

**What pink does at Uniswap**:
1. **Instantly recognizable** — in a sea of blue DeFi interfaces, pink stands out in screenshots, tweets, app stores
2. **Signals confidence** — choosing unconventional color says "we're secure enough that we don't need to look like a bank"
3. **Creates continuity** — pink carries across web app + wallet + marketing site + social media + docs
4. **Committed**: unlike most protocols who "chicken out and dilute with safe neutrals," Uniswap keeps pink everywhere and unapologetic

**Applied to OpenX**: pick a distinctive brand color (electric blue, magenta, deep purple, or acid green) and commit unapologetically. Currently OpenX uses a generic `text-primary` accent — this is the "safe blue" trap.

### The unicorn logo at scale

> "The unicorn logo has a problem most crypto logos don't face. **It needs to work at every size.** App icon on a phone. Favicon in a browser tab. Hero image on a landing page. Tiny indicator in a wallet's app browser."

**Uniswap's solution**:
- **Two assets**: full unicorn for larger applications + simplified mark for constrained spaces
- **Geometrically simple**: clean curves, minimal detail, no fine lines that disappear at small sizes
- **Designed for mobile screens first**: not accident — deliberate constraint-driven design

**Applied to OpenX**: current logo is a `<svg>` with 3 paths (24×24 viewBox; per AppShell.tsx). Assess whether it survives at 16px favicon. Consider deploying two versions (icon-only + wordmark).

### Typography discipline

> "Uniswap uses **Basel Grotesk** as their primary typeface. It's a modern sans-serif with subtle personality. Not as cold as Helvetica, not as trendy as whatever geometric font is popular this year."

**Why Basel Grotesk**:
- **Text-heavy interface** — token names, numbers, labels, warnings appear hundreds of times per screen
- **Readable at small sizes** (12px in token list)
- **Holds personality at large sizes** (48px in hero)
- **Workmanlike without being boring; professional without being corporate**

**Monospace discipline** (critical):
> "They pair it with a monospace font for numbers and addresses. This is standard practice but **executed carefully. The monospace only appears where its fixed-width property matters. Amounts, addresses, transaction hashes. Everything else stays in the primary face.**"

**Applied to OpenX**: current OpenX uses `font-mono` for breadcrumbs (">_ NEW REQUEST", "01 · DESCRIBE OUTCOME") — **decoratively, not semantically**. This is exactly what Uniswap warns against. Rule: monospace ONLY when fixed-width property matters (numbers/addresses/hashes/code).

### The swap interface pattern (most-copied UI in DeFi)

> "**Two token selectors stacked vertically. Clear input fields with max buttons. A swap direction toggle in the middle. Price information below. One primary action button at the bottom.**"

**Why vertical stack**:
- **Reflects mental model**: going from one token to another; top to bottom
- **Arrow in middle reinforces direction**
- **Information hierarchy tight**: inputs are largest (primary interaction) → price details secondary → button isolated at bottom (clear next step)

**Applied to OpenX**: current homepage has ONE input (demand chat box). Uniswap-parallel: **input at top → progress arrow/state → results below → primary action to continue**. This is essentially what OpenX already does; just needs the same disciplined vertical rhythm.

### Responsive design

> "Uniswap's interface **adapts to mobile not by shrinking but by reorganizing.** Touch targets stay large. Information density decreases. The core flow remains identical but the execution shifts for the context."

**Applied to OpenX**: current mobile bottom-nav is good pattern. But hero on mobile should NOT shrink text — should reorganize (stack elements vertically, larger input, hide breadcrumb).

### Color system beyond pink

> "Pink is the signature but it's not the whole palette. Uniswap uses a **careful system of grays** for interface elements. Backgrounds, cards, dividers, secondary text. These neutrals are **slightly warm, preventing the clinical feel** that pure grays create."

**Functional colors** (standard but consistent):
- **Green** for positive
- **Red** for negative
- **Yellow** for warnings

**Restraint is the point**: let pink be distinctive; let everything else be clear.

**Dark mode**: NOT an afterthought. Dark palette maintains same relationships as light. Pink still pops. Hierarchy still reads. **Parallel system, not inversion.**

**Applied to OpenX**: dark mode already default (glass-panel + dark navy background). Good. Signature color needs to POP against this dark background. If choosing magenta: `#FF007A` (Uniswap-pink). If choosing electric blue: `#0EA5E9` (Sky-500). If choosing distinctive: `#B4FF39` (acid green) or `#7B61FF` (violet).

### Component consistency

> "Open the Uniswap web app. Open the Uniswap wallet. Open the landing page. **Buttons look the same. Cards have the same border radius. Spacing follows the same rhythm.**"

**The discipline**:
- **A button is a button is a button.** Not almost the same. Exactly the same.
- **Consistency compounds into trust.**
- **Users don't consciously notice** the same visual pattern means same expected behavior — their brain notices.

**Uniswap maintains a public design system** documenting spacing scales, color tokens, component specs. This isn't just internal tooling — it's a statement.

**Applied to OpenX**: audit `packages/frontend/src/components/` for button-inconsistency. Consolidate to a single `<Button>` component with variants (primary / secondary / tertiary / destructive). Same for `<Card>`, `<Pill>`, `<Input>`.

### Design principle direct quote (Uniswap blog Nov 2023)

> "Swapping is one of the most common onchain actions and **our look should be equally simple, intuitive, and safe. Our new design language marries high-contrast colors with a legible typeface to make your swaps look and feel smoother.**"

**The 3-word design brief**: simple, intuitive, safe.

**Applied to OpenX**: hiring an agent should look and feel simple, intuitive, safe. Same design brief.

## Part 2 — Google 1-form homepage pattern

### The core rule (implicit since 1998)

**The homepage IS the primary action.**

Everything else is either:
- Secondary nav (top-right corner: Gmail, Images, apps menu)
- Auth surface (bottom-left: Sign in)
- Footer (advertising, business, how search works, privacy, terms)

**Above the fold: LITERALLY ONE THING** — the search box.

### What Google shows above the fold

```
                                                Gmail · Images · [apps menu]
                                                                    [Sign in]


                              Google
                    (large centered logo with today's Doodle)


              ┌────────────────────────────────────────────┐
              │  [search icon]                    [mic] [📸]│  ← one massive input
              └────────────────────────────────────────────┘


                    [Google Search]  [I'm Feeling Lucky]  ← 2 buttons


                                                          Advertising · Business
                                                          How Search works
                                                          Privacy · Terms · Settings
```

### Why this works

1. **One thing above the fold** — no visual competition
2. **No hero copy** — the input IS the pitch (why explain what a search box does?)
3. **Massive whitespace** — input surrounded by empty space; no clutter
4. **Tiny secondary nav** — Gmail/Images/apps tucked in corner (~24pt), not competing with the input
5. **Autocomplete on focus** — suggestions appear ONLY when user starts typing (input becomes a dropdown)
6. **One primary action** — "Google Search" button (literally named the action)
7. **Escape hatch** — "I'm Feeling Lucky" for adventurous users OR to bypass explicit navigation

### The "search-first" philosophy

Google's bet: **users know what they want; give them a way to type it.**

Alternatives Google could have tried (but didn't):
- Category grid ("News · Shopping · Videos · Maps") — Yahoo tried this; lost
- Personalized recommendations feed — Facebook tried this
- Directory tree ("Business > Finance > ...") — DMOZ tried this
- Chat interface — nobody at the time; ChatGPT eventually got here 25 years later

**Google won by trusting users to type.**

### Applied to OpenX

**OpenX's bet**: users know what task they want done; give them a way to describe it.

Alternatives OpenX could have tried (but shouldn't):
- Category grid ("Marketing · Data · Research · Code") — dilutes primary action
- Personalized recommendations feed — requires prior data
- Directory tree ("Agents > Data > CSV enrichment") — enterprise-shop UX; slow
- Chat interface — matches ChatGPT paradigm; **OpenX already has this**

**OpenX's design brief**: same as Google's — trust users to describe their task. Give them a single input. Get out of the way.

### What Google's homepage does NOT do

- ❌ **Breadcrumb explaining "how Google works"** (users don't need to know before they search)
- ❌ **Hero paragraph** explaining what Google is (nobody reads this)
- ❌ **Feature grid** showing all Google products (secondary nav suffices)
- ❌ **Signup / call-to-action pushing users to convert** (users convert by doing)
- ❌ **Testimonials / social proof** on homepage (trust is built through use)
- ❌ **Video demo** of Google searching for something (users learn by doing)

**OpenX's current homepage does all 6 of these anti-patterns** to varying degrees:
- ✅ Breadcrumb (Layer 1)
- ✅ Hero paragraph (Layers 2+3)
- ⚠️ Category grid via marketplace tab (secondary; OK)
- ⚠️ Wallet-connect CTA in nav (small; OK)
- ❌ No testimonials (good)
- ❌ No video demo (good)

Verdict: OpenX current homepage is **2/6 anti-patterns**. Target: **0/6**.

## Part 3 — Google + Uniswap synthesis for OpenX

### The synthesis rule

| Design element | Google 1-form | Uniswap swap | OpenX target |
|---|---|---|---|
| **Above-the-fold** | 1 thing (search box) | 1 thing (swap widget) | **1 thing (demand input)** |
| **Hero copy** | 0 words (logo only) | 0 words | **≤7 words** ("Hire an AI agent to do the work.") |
| **Primary action** | 1 button | 1 button | **1 button (or arrow icon)** |
| **Secondary suggestions** | Autocomplete on focus | Recent tokens on token-select | **3 pill buttons on focus** |
| **Signature color** | Google-red / -yellow / -blue / -green (logo only) | Pink/magenta everywhere | **Pick 1 unconventional color; commit** |
| **Typography** | Product Sans (custom) | Basel Grotesk + monospace only for numbers | **Inter Display + JetBrains Mono only for numbers/addresses/hashes** |
| **Nav position** | Top-right, tiny | Top-left, larger | **Top-center, verb-based labels** |
| **Nav labels** | Nouns (Gmail, Images) — because they're proper product names | Mix (Swap, Positions, Explore, Wallet) | **Verbs where possible (Hire, Browse, Publish)** |
| **Whitespace** | Massive above-the-fold | Moderate; contained widget | **Massive above-the-fold** |
| **Body copy on homepage** | 0 (footer only) | 0 (footer only) | **0-7 words** |

### The visual rhythm

**Google**: page center, logo above, input below, 2 buttons below input. Simple vertical rhythm.
**Uniswap**: page center, swap widget, wallet in top-right corner. Contained horizontal + vertical rhythm.
**OpenX target**: page center, logo above, 7-word pitch below logo, input below pitch, 3 pills below input, results replace pills post-submit. **Same vertical rhythm as Google.**

### Motion / animation

- **Google**: no animations on homepage (just search-suggestion dropdown)
- **Uniswap**: subtle micro-animations (button hover, input focus glow, price update pulse)
- **OpenX target**: Uniswap-level micro-animations only. Focus ring on input. Hover state on pills. Loading spinner on submit. NO parallax, NO scroll-triggered reveals, NO hero video.

### Loading + result states

- **Google**: search input → button click → results page (`/search?q=`)
- **Uniswap**: swap input → connect wallet → sign → transaction → confirmation
- **OpenX target**: demand input → button click → results REPLACE pills below input (stay on `/`). Optionally, `/hire?q=` deep-link for shareable prompts.

### Escape hatches (for users who don't want to describe)

- **Google**: "I'm Feeling Lucky" (bypasses results, goes to top result directly)
- **Uniswap**: token search + recent tokens (bypasses typing full amounts)
- **OpenX target**: `Browse` nav destination (visual grid of top agents) + 3 pill prompts (click-to-fill)

## Locked one-liner

*"Uniswap's design principle: 'simple, intuitive, safe' (Uniswap blog Nov 2023). Google's design principle (implicit since 1998): 'the homepage IS the primary action.' Synthesis for OpenX: one input above-the-fold (Google philosophy) with Uniswap-level typographic discipline (Basel Grotesk / Inter Display + JetBrains Mono only for numbers), signature color commitment (unconventional pink-equivalent), verb-based nav labels (Hire / Browse / Publish / Docs / Settings), massive whitespace, escape hatch to Browse tab. 0/6 anti-patterns (currently 2/6). ~10 hours of frontend work to execute."*
