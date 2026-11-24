# Partnership offer — working together to scale XRPL APAC

This is the concrete version of "let's work together" — the Gstack review flagged that
vague asks ("let's chat", "would love to collaborate") are the weakest kind of DM close.
This file defines what the offer actually is, so any DM in `01-dm-templates.md` that
leads to a real conversation has something specific to propose.

## What Nim brings (verified, not claimed)

| Asset | What it is | Verification |
|---|---|---|
| HyperMove MCP workspace | 38-tool registry, dedicated provider adapters for XRPL/Flare/GOAT, model-agnostic tool-call interface | Confirmed via source grep on `hypermove-app/src/lib/mcp/tools.ts` and `providers/` this session |
| OpenX one-call onboarding | `POST /v3/concierge/onboard` — natural-language description → live, paid, discoverable agent listing | Confirmed via source read on `v3-concierge.ts` this session |
| n-payment / xrpl-builder / payment-skill | Open-source, MIT-licensed developer tooling, real npm download activity | ~765/week per prior workspace session (2026-06-11 XRPL developer ecosystem pipeline) |
| 3 published tutorials (Learn → Build → Earn curriculum) | Jun 21 "Paid HTTP for Agents", Jul 1 "OpenX ships one-prompt onboarding", Jul 5 "From publish an agent to train an agent team" | Already verified live on phamnim.substack.com (per Jul 8 session) |
| Real bug-fix discipline | Found and fixed a genuine production bug in HyperMove's own Dream Cycle pipeline via live testing + direct source read, within 24h | Verified via git commit `f1202e4` and its own code comments citing the exact bug report |

## What Nim is asking for

Not money, not adoption of a full platform migration. Three specific, low-friction asks, scaled to whoever responds:

1. **Technical review** — 30 minutes with whoever is technically credible in the community (nabe3 in Japan, Tequ, an equivalent Korean XRPL builder) to sanity-check whether HyperMove's tool surface and OpenX's onboarding flow actually solve a real problem their builders have. This is a feedback ask, not a sales ask.
2. **Distribution** — if the review goes well, ask to be included as one option (not the only option) in whatever builder curriculum, grant program, or hackathon onboarding material already exists (Web3 Salon $200K grant in Japan, XRP Seoul / Korea Financial Innovation Program in Korea).
3. **Co-building the APAC bridge** — the real "let's work together" ask: propose a joint Japan+Korea (and eventually broader APAC) builder cohort where HyperMove + OpenX + n-payment are the reference stack, with credit given to whichever local community/individual reviews and endorses it. This is explicitly framed as scaling *their* community's reach into agentic-payment tooling, using Nim's stack as the substrate — not Nim building a competing community.

## What Nim explicitly does not ask for in the first conversation

- No request for grant money in the first DM (per the deal-flow discipline already established in this workspace — asking for a pilot or funding before warmth is established is a known failure mode).
- No claim of exclusivity — Nim's stack should be positioned as *one* recommended option, not a replacement for whatever local tooling already exists.
- No assumption that Korea and Japan should be treated identically — Japan's institutional entry point (SBI Ripple Asia, AWAJ, Web3 Salon grant) is more developed than anything currently mapped in Korea; the Korea ask is deliberately more exploratory and less presumptive.

## The structural reason this offer is credible right now

Per the Gstack review's F2 (convergence) and F9 (structural forcing) frames: Ripple itself, independently of anything Nim has done, has spent the last 8 weeks officially endorsing exactly this category — the XRPL AI Starter Kit (agentic payments as a first-class developer vertical), joining the x402 Foundation under Linux Foundation, and framing the Lending Protocol as protocol-layer credit infrastructure rather than an app. Nim isn't asking a Japanese or Korean community to bet on a speculative category; the category is already being validated by Ripple's own moves. The ask is simply: since this is happening, would it help to have a reference implementation already built and running.

## Day-1 actions before any DM in `01-dm-templates.md` is sent

1. **Run a targeted contact-verification pass for Korea** — the Japan package (Jul 8) verified specific named individuals via live profile checks before drafting DMs; this session's Korea DMs (K1, K2) are addressed to roles because no equivalent verification pass has been run yet. This should happen before K1/K2 are sent, not after.
2. **Refresh, don't duplicate, the Japan package** — J1 and J2 above are refreshes citing this week's new signals; the other 5 contacts from the Jul 8 package (Hinza Asif, Kitao, Web3 Salon team, XRPL Japan Association/Mai) are still in their existing follow-up cadence per that session's 30-day rollout plan and should not be re-contacted redundantly.
3. **Get explicit `approved` per DM** before any send, per this workspace's communications convention — no DM in this session's file is pre-authorized.

## Locked sentence

*"The offer is not 'adopt my platform' — it's 'I've already built and verified the tooling your builders need (a model-agnostic MCP workspace + a one-call agent marketplace), Ripple has independently validated the category over the last 8 weeks, and I want to put both in service of your community's builder pipeline, with credit and co-ownership of the outcome going to whoever reviews and endorses it locally.' Japan already has a warm-outreach package in motion since Jul 8; Korea gets its first outreach this session, deliberately less presumptive given the lack of prior contact-verification work."*
