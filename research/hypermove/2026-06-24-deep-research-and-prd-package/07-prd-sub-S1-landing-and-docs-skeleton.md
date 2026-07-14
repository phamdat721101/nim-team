# 07 — Sub-PRD S1: Landing + Docs Skeleton (Jul 1-7)

> **For agentic workers:** Each task has checkbox (`- [ ]`) syntax. Use writing-plans methodology: bite-sized TDD steps, exact file paths, commit between tasks. Match the project's style (Next.js 14 App Router, Tailwind, TypeScript strict, npm workspaces).

**Goal:** Stand up `hypermove.dev` as a static Next.js 14 app on Vercel preview with 5 of 8 routes structurally complete (`/`, `/docs/webmcp`, `/docs/n-payment`, `/docs/quickstart`, `/pricing`), all 35 features placeholdered, no live-agent integration yet. Ship a demoable "you can browse static content" experience by Mon Jul 7 EOD.

**Architecture:** New Next.js 14 app `apps/hypermove-site/` inside the existing `web-mcp` monorepo. Vercel deployment. Tailwind for styling. MDX for `/docs/*` content. Reuse `<RootLayout>`, `<DocsNav>`, `<CodeBlock>`, `<ChainBadge>`, `<ProtocolBadge>` patterns from the WebMCP portal app.

**Tech Stack:** Next.js 14 · App Router · Tailwind · MDX · TypeScript strict · Vercel · imports `@phamnim/web3-webmcp` workspace · imports `n-payment` from npm.

**Pham hours:** ~18h over 7 days = 2.6h/day.

---

## Files in S1

- Create: `apps/hypermove-site/package.json`
- Create: `apps/hypermove-site/next.config.mjs`
- Create: `apps/hypermove-site/tailwind.config.mjs`
- Create: `apps/hypermove-site/postcss.config.mjs`
- Create: `apps/hypermove-site/tsconfig.json`
- Create: `apps/hypermove-site/src/app/layout.tsx`
- Create: `apps/hypermove-site/src/app/page.tsx` (static hero stub)
- Create: `apps/hypermove-site/src/app/globals.css`
- Create: `apps/hypermove-site/src/app/docs/layout.tsx`
- Create: `apps/hypermove-site/src/app/docs/webmcp/page.mdx`
- Create: `apps/hypermove-site/src/app/docs/n-payment/page.mdx`
- Create: `apps/hypermove-site/src/app/docs/quickstart/page.mdx`
- Create: `apps/hypermove-site/src/app/pricing/page.tsx`
- Create: `apps/hypermove-site/src/components/{Hero,DocsNav,CodeBlock,ChainBadge,ProtocolBadge,FooterGoatBadge}.tsx`
- Create: `apps/hypermove-site/src/lib/{chains,protocols,nav-config}.ts`
- Create: `apps/hypermove-site/.well-known/webmcp.json` (skeleton, signed in S2)
- Create: `apps/hypermove-site/README.md`
- Modify: `web-mcp/package.json` (add workspace `apps/hypermove-site`)
- Modify: `web-mcp/run.sh` (add `pnpm --filter hypermove-site dev` to the dev concurrency group)
- Test: `apps/hypermove-site/tests/smoke.test.ts`

---

## Task list (22 bite-sized tasks)

### Task 1: Scaffold the Next.js 14 app

- [ ] **Step 1.1: Write the failing smoke test**

```typescript
// apps/hypermove-site/tests/smoke.test.ts
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('hypermove-site scaffold', () => {
  it('has a Next.js 14 package.json with the right scripts', () => {
    const pkg = JSON.parse(fs.readFileSync(
      path.join(__dirname, '..', 'package.json'), 'utf8'));
    expect(pkg.name).toBe('hypermove-site');
    expect(pkg.scripts.dev).toMatch(/next dev/);
    expect(pkg.dependencies.next).toMatch(/^14/);
  });
});
```

- [ ] **Step 1.2: Run test** — `pnpm --filter hypermove-site test` — Expected FAIL: package.json not found.

- [ ] **Step 1.3: Create the scaffold**

```bash
cd /Users/phamdat/pqd/web-mcp
mkdir -p apps/hypermove-site/src/app && cd apps/hypermove-site
cat > package.json <<'EOF'
{
  "name": "hypermove-site",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3003",
    "build": "next build",
    "start": "next start -p 3003",
    "test": "vitest run --reporter=verbose"
  },
  "dependencies": {
    "next": "^14.2.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "@phamnim/web3-webmcp": "workspace:*",
    "n-payment": "^0.29.1",
    "viem": "^2.21.0"
  },
  "devDependencies": {
    "typescript": "^5.4.5",
    "@types/react": "^18.3.3",
    "@types/node": "^20.14.0",
    "tailwindcss": "^3.4.4",
    "postcss": "^8.4.39",
    "autoprefixer": "^10.4.19",
    "vitest": "^1.6.0",
    "@mdx-js/loader": "^3.0.1",
    "@next/mdx": "^14.2.5"
  }
}
EOF
```

- [ ] **Step 1.4: Run test** — `pnpm --filter hypermove-site test` — Expected PASS.

- [ ] **Step 1.5: Commit**

```bash
git add apps/hypermove-site/package.json apps/hypermove-site/tests/smoke.test.ts
git commit -m "feat(hypermove-site): scaffold Next.js 14 app + smoke test"
```

### Task 2: Wire the workspace + Tailwind + TypeScript + MDX

- [ ] **Step 2.1: Add to root workspace** in `web-mcp/package.json` workspaces array: `"apps/hypermove-site"`.

- [ ] **Step 2.2: Create tsconfig, tailwind, postcss configs** matching the WebMCP portal app patterns at `apps/portal/`.

- [ ] **Step 2.3: Install** — `pnpm install` from `web-mcp/` root.

- [ ] **Step 2.4: Boot dev server** — `pnpm --filter hypermove-site dev` — verify `http://localhost:3003` renders default Next.js page.

- [ ] **Step 2.5: Commit** — `git commit -am "feat(hypermove-site): wire tailwind + tsconfig + mdx"`.

### Task 3: Root layout + nav + footer with GOAT badge

- [ ] **Step 3.1: Test FooterGoatBadge renders the funded badge link**

```typescript
// apps/hypermove-site/tests/components/footer-goat-badge.test.tsx
import { render, screen } from '@testing-library/react';
import FooterGoatBadge from '../../src/components/FooterGoatBadge';

it('renders the funded-by-GOAT badge with the canonical link', () => {
  render(<FooterGoatBadge />);
  const link = screen.getByRole('link', { name: /GOAT AI Builder Grants/i });
  expect(link).toHaveAttribute(
    'href',
    'https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents'
  );
});
```

- [ ] **Step 3.2: Implement FooterGoatBadge** at `src/components/FooterGoatBadge.tsx`.

- [ ] **Step 3.3: Implement RootLayout** at `src/app/layout.tsx` with header (logo + nav), main, FooterGoatBadge.

- [ ] **Step 3.4: Verify** in browser at `http://localhost:3003`.

- [ ] **Step 3.5: Commit** — `feat(hypermove-site): root layout + nav + footer with GOAT funded badge`.

### Task 4: Homepage hero (static stub, no live agent yet)

- [ ] **Step 4.1: Test Hero renders the locked headline**

```typescript
it('renders the locked one-line marketing headline', () => {
  render(<Hero />);
  expect(screen.getByText(/agent-callable in 3 lines of HTML/i)).toBeInTheDocument();
  expect(screen.getByText(/Monetize in 5 minutes/i)).toBeInTheDocument();
});
```

- [ ] **Step 4.2: Implement Hero** at `src/components/Hero.tsx` with:
  - `<h1>hypermove.dev</h1>`
  - Headline: *"make any web3 dApp agent-callable in 3 lines of HTML. Monetize in 5 minutes."*
  - Subhead with the n-payment + WebMCP composition story
  - 3 placeholder buttons: `Start free`, `Read docs`, `Book demo` (Cal.com link)
  - A **placeholder** for the live-agent panel that says *"Live demo lands in S2"* — so visitors who hit S1 preview still see structure.

- [ ] **Step 4.3: Commit** — `feat(hypermove-site): static hero + placeholder for live agent panel`.

### Task 5-7: Implement `/docs/webmcp`, `/docs/n-payment`, `/docs/quickstart` via MDX

- [ ] **Step 5.1: Create `next.config.mjs` MDX setup** following `@next/mdx` standard pattern.

- [ ] **Step 5.2: Implement `/docs/layout.tsx`** with a left-rail `<DocsNav>` and content area. Adopt the WebMCP `apps/portal/src/app/page.tsx` style as the visual reference (it's the most polished surface in the monorepo today).

- [ ] **Step 5.3: Author `src/app/docs/webmcp/page.mdx`** — paste the 20-primitive table from [`02-hypermove-solution-deep-dive.md`](./02-hypermove-solution-deep-dive.md) §3.1 + the declarative + imperative recipes from §7.1 and §7.2. ~300 lines of MDX.

- [ ] **Step 5.4: Author `src/app/docs/n-payment/page.mdx`** — `fetchWithPayment()` quickstart + 14-protocol matrix + 27-chain selector + the `paidTool + createPaidMcpServer` recipe from §7.4 + policy engine demo. ~350 lines of MDX.

- [ ] **Step 5.5: Author `src/app/docs/quickstart/page.mdx`** — 5-step combined recipe matching the brief's §5.4 (Q-01 through Q-05). ~250 lines of MDX.

- [ ] **Step 5.6: Verify** all 3 routes render at `localhost:3003/docs/webmcp` etc.

- [ ] **Step 5.7: Commit** — `feat(hypermove-site): /docs/webmcp + /docs/n-payment + /docs/quickstart MDX content`.

### Task 8: `/pricing` page

- [ ] **Step 8.1: Test pricing page renders 3 tiers**

```typescript
it('renders Free, Pro, and Mode B Hosted tiers', () => {
  // ...assertions on the three tier cards
});
```

- [ ] **Step 8.2: Implement `src/app/pricing/page.tsx`** matching §5.8 of yesterday's brief (3-column pricing card + USDC-only + cancel-anytime explainer + no-Stripe disclaimer).

- [ ] **Step 8.3: Commit** — `feat(hypermove-site): /pricing page with 3 tiers`.

### Task 9: `.well-known/webmcp.json` skeleton

- [ ] **Step 9.1: Author** `apps/hypermove-site/public/.well-known/webmcp.json` (Next.js serves `public/.well-known/`) with the structure:

```json
{
  "version": "0.3",
  "name": "hypermove.dev",
  "description": "The HyperMove consolidation surface — funded under GOAT AI Builder Grants.",
  "tools": [],
  "signature": null,
  "_note": "Tools and signature land in S2/S3."
}
```

- [ ] **Step 9.2: Verify** `curl localhost:3003/.well-known/webmcp.json` returns JSON.

- [ ] **Step 9.3: Commit** — `feat(hypermove-site): .well-known/webmcp.json skeleton`.

### Task 10: Stub routes for `/portal`, `/dashboard`, `/registry` (so nav doesn't 404)

- [ ] **Step 10.1: Create** `src/app/portal/page.tsx`, `src/app/dashboard/page.tsx`, `src/app/registry/page.tsx` — each is a 50-LOC "Coming in Sprint N" placeholder with breadcrumb + next-sprint note + Cal.com booking link.

- [ ] **Step 10.2: Commit** — `feat(hypermove-site): stub /portal /dashboard /registry routes`.

### Task 11: Wire `run.sh` to include hypermove-site

- [ ] **Step 11.1: Modify** `web-mcp/run.sh` — add `pnpm --filter hypermove-site dev` to the dev concurrency group so `./run.sh start` boots all 6 services (postgres + api + mcp-host + portal + hypermove-site + caddy).

- [ ] **Step 11.2: Verify** end-to-end: `./run.sh start` → 6 ports listening → all 8 routes return 200 status.

- [ ] **Step 11.3: Commit** — `feat(run.sh): boot hypermove-site alongside the v0.3 stack`.

### Task 12: Vercel preview deploy

- [ ] **Step 12.1: Create** `apps/hypermove-site/vercel.json` (build, output, env passthrough).

- [ ] **Step 12.2: Connect** the new Vercel project to the `web-mcp` GitHub repo + scope to `apps/hypermove-site`.

- [ ] **Step 12.3: Verify** the preview URL renders 5 routes correctly.

- [ ] **Step 12.4: Lock** the preview URL in the team Notion.

### Task 13: Smoke-test full S1 milestone

- [ ] **Step 13.1: Run** `pnpm --filter hypermove-site test` — all tests pass.

- [ ] **Step 13.2: Run** `pnpm --filter hypermove-site build` — clean Next.js production build.

- [ ] **Step 13.3: Manual click-through** — visit all 8 routes (5 real + 3 stubs) on preview URL; verify no 404, no JS console errors, no hydration mismatch.

- [ ] **Step 13.4: Tag** `git tag s1-shipped` and push. End of Sprint 1.

---

## Acceptance criteria (S1 ship-gate)

- ✓ All 5 real routes return 200 on Vercel preview.
- ✓ All 3 stub routes return 200 with a "Coming in Sprint N" placeholder.
- ✓ Footer renders the funded-by-GOAT badge linked to the canonical announcement article.
- ✓ `.well-known/webmcp.json` returns valid JSON.
- ✓ MDX docs render with code blocks, copy buttons, syntax highlighting.
- ✓ Smoke test suite passes (`pnpm --filter hypermove-site test`).
- ✓ `./run.sh start` boots all 6 services in <10s.
- ✓ Pham time logged: ≤18h.

End of S1 sub-PRD.
