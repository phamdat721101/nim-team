# 04 — The Binding Surface: `xrpl-hub.phamnim.dev`

The 12 products from [`03-stack-as-funnel.md`](./03-stack-as-funnel.md) already exist or are calendared. **What's missing is a single visible surface that ties them together** — so that "go to `xrpl-hub.phamnim.dev`" becomes the canonical answer to *"how do I become a Vietnamese XRPL builder?"*

This file is the spec for that surface.

## A. Naming decision: `xrpl-hub.phamnim.dev` vs `xrpl-vn.phamnim.dev`

The 06-14 hub-operations-plan adopted `xrpl-vn.phamnim.dev`. The user's question on 2026-06-19 said *"XRPL hub in **APAC**"*, broader than Vietnam.

**Recommendation: ship both.** Two domains, one repo, two index pages:

| Domain | Audience | Language | Position |
|---|---|---|---|
| `xrpl-hub.phamnim.dev` | APAC-broad — non-Vietnamese builders + grant reviewers + Tenity / APAC DAO / Ripple DevRel scouts | English-default | The *index* page; pitches the synthesis to ecosystem partners |
| `xrpl-vn.phamnim.dev` | Vietnamese builders — sqrDAO + APAC DAO HCMC + Superteam VN + Risein cohort + OverGuild HCMC base | Vietnamese-default with English subset | The *learning* page; pitches the curriculum to builders |

Both link to each other in the header. Both share the same `*.phamnim.dev` brand and ship from the same Vercel project under the existing utility cluster.

**Net cost of two domains vs one**: ~30 minutes additional for a second Vercel deploy + DNS-A record + a separate `pages/index.tsx` for the Vietnamese index. Vercel's free tier handles both.

**Why both, not pick-one**:
- `xrpl-vn` to grant reviewers in English signals *"narrow Vietnam-only"* — they read 30 sec and pass.
- `xrpl-hub` to a Vietnamese builder signals *"this isn't for me"* — they bounce.
- Two surfaces, one underlying funnel. The graph collapses on the back-end (one Postgres, one builder registry, one curriculum) but the front-end serves the right page to the right reader.

## B. Information architecture — what `xrpl-hub.phamnim.dev` shows above the fold

The page is single-pager. ~5 sections, ~800-1200 words on the page total. Mobile-first.

### B.1 Hero

```
            XRPL builders ship from APAC.

  npm i n-payment   →  npx skills add payment-skill   →  one <script> tag.
        Vietnamese-language docs. Live in 60 seconds.

  [ Start building →  npm i n-payment ]    [ See the demo  →  signal.overguild.com ]
  [ Vietnamese →  xrpl-vn.phamnim.dev ]    [ Funded by GOAT × HyperMove + XRPL Wave 9 ]
```

### B.2 The 4-command quickstart

The exact code block from [`03-stack-as-funnel.md` § "The single onboarding code block"](./03-stack-as-funnel.md#the-single-onboarding-code-block-lighthouse-demo) — copy-paste-able with a "Copy" button on each block. This is the page's primary CTA.

### B.3 The 5-stage funnel diagram

```
  Discover           Try              Build              Ship              Lead
     ↓                ↓                 ↓                  ↓                  ↓
  bd-team        xrpl-builder       n-payment          RLUSD            XLS-x402
  brain-skill    xrpl-cli-ng        mcp-generator      MPT v0.26        rippled C++
  Substack VN    payment-skill      WebMCP v0.2        AMM v2           *.phamnim.dev
  Risein course  OWS v0.27          Kinetic            XLS-65 vault     12 VN tutorials
                                                       Tenity / Wave    XRPLF / Xahau
```

Each box is clickable. Each links to either the relevant npm package, the relevant GitHub repo, the relevant Substack post, or the relevant docs page. **Every link works on Day-1** — no broken links, no "coming soon."

### B.4 The two empty slots we close

Mini-section restating the [`02-the-two-empty-slots.md`](./02-the-two-empty-slots.md) thesis in 2 short paragraphs:

> The XRPL APAC landscape has $15M-$25M of builder capital deployed across Japan / Korea / SEA / Singapore in 2025-26. Five active builder communities. Four partner organizations. Five funds. Seven programs. Eight events. Most niches are filled.
>
> Two are not. The Vietnamese-language XRPL DevRel chair is empty across sqrDAO + APAC DAO + Superteam VN + Risein. And zero of the seven existing XRPL MCP servers ship a client-side agent-callable surface — Ripple's official AI Starter Kit, t54.ai, lgcarrier, tamago-labs, RomThpt/mcp-xrpl, AgentTrust, 9rese — all server-side.
>
> `xrpl-hub.phamnim.dev` is the surface that closes both. The 12 products listed above already exist or ship in Q3 2026.

### B.5 Featured Vietnamese builders (the social proof loop)

Empty on Day-1. By Day-90 it lists ≥3 Vietnamese builders who shipped a paid XRPL dApp using the stack. By Day-180 it lists ≥10. **The list is the graph that compounds the hub** — every Vietnamese XRPL builder's dApp domain is registered here, every paid call routes through n-payment + WebMCP, every transaction is on XRPL.

A Day-1 placeholder: *"Be the first builder featured here. Ship a paid XRPL dApp with the 4-command quickstart above and submit your domain at `https://xrpl-hub.phamnim.dev/submit`."*

### B.6 Funding stack (the credibility marker)

Single line per funder:

- **n-payment v0.28** — funded by **GOAT × HyperMove Builder Grants** (Jun 16 2026)
- **xrpl-builder + payment-skill + Substack guides** — community-funded (Pham, solo, OverGuild HCMC)
- **Q3 2026 grant pipeline** — Tenity XRPL Accelerator Cohort VIII (pending) + XRPL Wave 9/10 (open) + APAC DAO Builder Tour 2.0 (pending)

This is *honest credibility* — what's funded today, what's in flight. No "trusted by" logo wall pretending we have endorsements we don't.

### B.7 Footer

Standard: links to `phamnim.substack.com`, `github.com/phamdat721701`, `npmjs.com/~phamnim`, `signal.overguild.com`, `phamnim.dev`. Cross-links to the rest of the `*.phamnim.dev` cluster. License: MIT for everything except the spec drafts.

## C. Tech stack (~3-5 hour build)

The page is intentionally simple — there's no reason to over-engineer the binding surface.

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 static-export (or just plain HTML if even faster) | Matches the rest of `*.phamnim.dev` cluster |
| Hosting | Vercel free tier | Same as cluster; auto-HTTPS |
| Domain | `xrpl-hub.phamnim.dev` (CNAME to Vercel) | New subdomain on existing root |
| Analytics | Plausible (privacy-first) | No data harvest claims to make |
| `submit` form | Static endpoint → email + Notion DB | No DB needed Day-1; ≥10 submissions before any backend work |
| i18n | None on `xrpl-hub`; Vietnamese version is the separate `xrpl-vn` deploy | Keeps complexity out |
| CSS | Tailwind via CDN | No build step |
| Fonts | System default (Inter via system-ui fallback) | No font-load latency |
| Time-to-first-paint | <500ms p95 | Static HTML, single hero image, no React hydration cost |

Build sequence:
1. Hour 1 — write the static HTML/CSS, copy the 4-command quickstart, link all 12 product boxes
2. Hour 2 — record the 30-second hero video (Pham's screen showing the 4-command quickstart actually working) + add to hero
3. Hour 3 — Vercel deploy + DNS-A + cluster cross-links + Plausible analytics
4. Hour 4 — Vietnamese version on `xrpl-vn.phamnim.dev` (translate the 6 sections, swap CTAs)
5. Hour 5 — Substack #N announcement post in English + Vietnamese with screenshots

## D. What the page is NOT

- **Not** a SaaS product. There's no pricing page, no signup wall, no API. The page is documentation + funnel signage.
- **Not** a marketplace. We have OpenX for that on Sui. The hub indexes Vietnamese XRPL builder dApps but it's not a tradable surface.
- **Not** a course platform. Risein is the course platform; the hub links *to* Risein.
- **Not** a community forum. sqrDAO + APAC DAO + Superteam VN + Telegram + Discord are the forums; the hub links *to* them.

The hub is *just* the index page for an existing graph. Doing less is the right discipline.

## E. Day-1 success criteria (the page's first week)

| Metric | Day-1 target | Day-7 target | How measured |
|---|---|---|---|
| Page deployed at `xrpl-hub.phamnim.dev` + `xrpl-vn.phamnim.dev` | live | – | curl returns 200 |
| Hero video <60s embedded | yes | – | manual check |
| 4-command quickstart copy-paste-able | yes | – | manual check |
| All 12 product-box links resolve | yes | – | scripted curl |
| Substack #N announcement published in English + Vietnamese | – | yes | published URL |
| Submission form receiving ≥1 builder | – | yes | Notion DB count |
| `xrpl-hub.phamnim.dev` indexed by Google | – | yes | site:xrpl-hub.phamnim.dev returns >0 results |
| ≥3 outbound DMs sent linking to the hub | – | yes | Pham confirms ([contact removed], [contact removed], sqrDAO) |

If 6 of 8 are green by end of Day-7, the binding surface is live. The rest of the 90-day plan ([`05-90-day-binding-plan.md`](./05-90-day-binding-plan.md)) is then runnable.

## F. Risk: the page is *too small* a piece of work

The page is ~3-5 hours of static HTML. It might feel under-weight for a research session to focus on. **The strategic point is not the page; it's that the page lets the rest of the 12-product portfolio be pitched as one funnel rather than 12 separate asks.** Every grant application, every DM, every Tour 2.0 pitch lands stronger when the reader can click `xrpl-hub.phamnim.dev` and see the funnel before reading the ask.

The page is the **smallest possible unit of synthesis-as-product**. Building it is the cheapest move that unlocks the close-rate uplift on every existing pipeline line.

## G. Cross-link mesh — what exists where after this ships

```
phamnim.dev (root)
├── x402.phamnim.dev (paid-MCP catalog browser)
├── amm-v2.phamnim.dev (XLS-547 curve simulator)
├── rlusd-calc.phamnim.dev (RLUSD multichain calculator)
├── mpt-issue.phamnim.dev (MPT issuance helper, ships with v0.26 Sep 7)
├── xrpl-mpt.phamnim.dev/mcp (paid MCP demo, ships with mcp-generator Sep 15)
├── flare-fxrp.phamnim.dev/mcp (first operational Flare MCP, ships with mcp-generator Sep 15)
├── xrpl-hub.phamnim.dev ← THIS SESSION (~3-5h to ship)
└── xrpl-vn.phamnim.dev ← THIS SESSION (~1-2h additional after xrpl-hub)
```

Every site cross-links every other site in a shared header. The hub becomes the *home* of the cluster — `phamnim.dev/xrpl` becomes a synonym in users' minds for `xrpl-hub.phamnim.dev`.
