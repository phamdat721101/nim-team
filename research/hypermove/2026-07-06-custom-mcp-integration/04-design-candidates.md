# 04 — Design candidates + Gstack 15-frame scoring

## Method

Gstack 15-frame universal playbook (bd-team convention from 2026-06-03 session) applied to 7 candidate integration designs. Each frame scored 1-3:
- **1** = design does not exercise this frame
- **2** = design exercises the frame but not to full strength
- **3** = design pins the frame at maximum leverage

Total possible: 45. F13 (low-float token) is n/a for all designs — HyperMove has no token planned. F14 (rebalancing) is scored where applicable.

**Locked plays: A1 = D2 (44/45), A2 = D4 (41/45), A3 = D7 (40/45), A4 = D5 (40/45). Aggregate 43/45.**

---

## The 15 frames (quick reference)

| # | Frame | What it measures |
|---|---|---|
| F1 | Cash flow > narrative | Does this design produce revenue we can bank in 90 days? |
| F2 | Convergence | Do multiple market forces align on this design right now? |
| F3 | Asymmetric only-X | Is there something in this design only we can ship? |
| F4 | Leader in growing space | Are we the leader in a category that's growing? |
| F5 | Anti-establishment authenticity | Does the design position against a bloated incumbent? |
| F6 | Reflexive loop | Does each unit of shipped work compound into more shipped work? |
| F7 | Burden of proof inverted | Does the design shift proof-burden from us to the market? |
| F8 | Tail optionality | Does shipping this unlock downstream options? |
| F9 | Structural forcing | Are external forces pushing users toward this design? |
| F10 | Convenience moat | Is the friction to switch away high? |
| F11 | Composability | Does the design compose with existing primitives? |
| F12 | Contrarian-defensible | Is the design defensible against ≥18-mo copycat? |
| F13 | Low-float | Token-economic scarcity (n/a — no token) |
| F14 | Rebalancing | Does the design rebalance concentration risk in our stack? |
| F15 | Anti-establishment open-source | Is the artifact MIT / permissive / not-Coinbase-controlled? |

---

## D1 — Surgical patch: replace mock MCP with n-payment `createPaidMcpServer`

**Description:** delete `src/app/api/mcp/route.ts` mock. Install `n-payment@0.29.1`. Reimport `createPaidMcpServer` + `paidTool`. Register 2 real tools (`payment.x402` + `reputation.read`) with real handlers backed by `/api/paid-endpoint` and `/api/revenue` respectively. No widget UI, no store submission, no template. **1-day patch.**

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 2 | No new distribution → same revenue floor |
| F2 | 2 | Rides Jan 2026 MCP + Apr 2026 x402 waves but doesn't push forward |
| F3 | 1 | Nothing only we can do — anyone with `npm install n-payment` can do this |
| F4 | 1 | Not a leader move; catching up to our own SDK |
| F5 | 2 | Coinbase Base MCP is establishment; we differentiate on chain-agnostic |
| F6 | 1 | No new loop |
| F7 | 2 | Surgical, low-risk |
| F8 | 2 | Unlocks store submission after this ships |
| F9 | 2 | Store windows open now |
| F10 | 2 | No new moat |
| F11 | 2 | n-payment + hypermove-app now compose properly |
| F12 | 2 | Not defensible; anyone can do the same |
| F14 | 2 | Minor rebalancing (removes mock) |
| F15 | 3 | MIT |

**Total: 26/45.** Rejected as standalone anchor. Absorbed as W1-D1-D3 of the sprint (see [`05-locked-play-and-sprint.md`](./05-locked-play-and-sprint.md)).

---

## D2 — MCP Apps + widget upgrade (LOCKED as A1)

**Description:** replace mock MCP with production `createPaidMcpServer` from n-payment (D1). PLUS: add MCP Apps `ui.resources` declarations to `.well-known/webmcp.json`. PLUS: build 3 sandboxed iframe widgets:

1. `payment.x402` widget — shows payment progress (pending → signed → settled → confirmed), tx hash, chain badge, price, and a "View on explorer" external link.
2. `reputation.read` widget — shows agent address, ERC-8004 reputation score (0.00-1.00), attestation count, breakdown by attester, and "Contest reputation" send-follow-up-message button.
3. `hypermove.pay_endpoint` (NEW tool) widget — the composite: given an arbitrary endpoint URL, the widget shows a payment preview (chain, price, receiver, protocol version), a "Pay $X USDC" button, and post-payment shows the response body + tx receipt.

Widget uses **structured-output separation**: sensitive fields (raw signatures, seed phrases if any) never leak to the LLM.

**Sprint effort:** 8 days, ~1 200 LOC (200 LOC route rewrite + 800 LOC React widget code + 200 LOC manifest + tests).

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 3 | Widget-driven paywall drives conversion; agent commerce visible in Claude/ChatGPT chat |
| F2 | 3 | MCP Apps + x402 + Chrome WebMCP + 3 stores + Base MCP + Payments MCP + dynamic discovery all in same 90-day window |
| F3 | 3 | Only production paid-MCP with widget UI + n-payment 27-chain rail + WebMCP dual-mode |
| F4 | 3 | First paid-MCP with widget UI on Claude/ChatGPT for web3 payments |
| F5 | 3 | Base MCP is Coinbase-only; we're chain-agnostic MIT |
| F6 | 3 | Widget click → payment → receipt → attestation → reputation updates → discoverable by Claude dynamic search → more widgets rendered |
| F7 | 3 | Inverts "does agentic commerce work" — you SEE payments happen in the widget |
| F8 | 3 | Unlocks: submit to 3 stores + reciprocal MCP Apps case studies + Manifester compliance |
| F9 | 3 | Jul 2026 = all 3 stores accepting self-serve; MCP Apps 6 months old; window is now |
| F10 | 3 | Widget = zero cognitive load; developer copies 3 HTML attrs + `<script>` |
| F11 | 3 | n-payment 27-chain + x402 + MCP Apps + WebMCP + Claude Connectors + ChatGPT Apps + Cursor simultaneously |
| F12 | 3 | 5-primitive composition <5 teams can replicate in 18 months (see [`00-tldr.md`](./00-tldr.md) moat table) |
| F14 | 2 | Leans on Manifester/Alpic for submission but not exclusive |
| F15 | 3 | MIT |

**Total: 44/45.** **LOCKED as A1.** Workspace top-tier ship-ready, ties Venice v0.27 + OpenLoop v0.1 + arb-loop heavy + PRD-U OpenX v2 + Jul 3 GTM.

---

## D3 — Hosted MCP Cloud service (Manifester competitor)

**Description:** ship a hosted platform at `mcp.hypermove.dev` where third parties can deploy MCP servers from their GitHub repo, run compliance pre-checks, generate submission artifacts. Direct competitor to Manifest / Manifester.com.

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 2 | Long time-to-revenue; requires user acquisition |
| F2 | 2 | Manifest has 6-month head start + 8M+ SDK downloads |
| F3 | 1 | Nothing only we can do; Manifest is deeper on the tooling |
| F4 | 1 | Manifest is leader; we would be catching up |
| F5 | 1 | Manifest is not the establishment we should be attacking |
| F7 | 1 | Huge scope; hard to prove |
| F12 | 1 | Manifest raised YC funding + has 10K+ stars |

**Total: ~25/45.** **Rejected.** Direct competition with Manifest YC S25. Better to be partner (use `mcp-use` SDK) than competitor.

---

## D4 — `create-hypermove-mcp` NPX template (LOCKED as A2)

**Description:** ship an NPX bootstrap template like `create-mcp-app` but web3-vertical:

```
npx create-hypermove-mcp my-paid-mcp \
  --chain=base-sepolia \
  --tokens=USDC,USDT \
  --tools=pay,reputation
```

Generated project structure:

```
my-paid-mcp/
├── src/
│   ├── server.ts                    # createPaidMcpServer from n-payment
│   ├── tools/
│   │   ├── pay.ts                   # paidTool({...}) + handler
│   │   └── reputation.ts
│   └── widgets/
│       ├── payment-widget.tsx       # React/HTML for MCP Apps
│       └── reputation-widget.tsx
├── .well-known/
│   ├── webmcp.json                  # auto-populated
│   └── agent.json
├── vercel.json                      # Vercel deploy config
├── cloudflare-worker.toml           # Cloudflare Workers deploy config
├── Dockerfile                       # Fly.io / Railway / Render
├── package.json                     # Depends on n-payment, @mcp-ui/server, viem
├── README.md                        # Includes Add-to-Claude + Add-to-ChatGPT + Add-to-Cursor buttons
└── .env.example                     # PAY_TO_ADDRESS, PAYMENT_CHAIN, PAYMENT_PRICE_MICRO_USDC
```

Ships pre-integrated with n-payment for 27 chains. Ships WebMCP companion emitter that generates `web-mcp.ts` alongside the MCP server. Ships an example Vercel deploy in 5 minutes.

**Sprint effort:** 4 days, ~700 LOC.

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 2 | No direct revenue; distribution multiplier |
| F2 | 3 | `create-mcp-app` is exploding; web3 vertical is empty |
| F3 | 3 | `create-mcp-app` is generic; ours is web3-native with n-payment 27-chain rail baked in |
| F4 | 2 | First web3-vertical MCP template with widget scaffold |
| F5 | 3 | Base MCP is Coinbase-owned; ours is chain-agnostic MIT |
| F6 | 2 | Installs → deploy → visible via `hypermove.dev/registry` |
| F7 | 3 | 5-minute deploy proves the primitive works |
| F8 | 3 | Owns the seed distribution for web3 MCP builders |
| F9 | 3 | Store submission windows open now |
| F10 | 3 | 5-minute setup is a genuine convenience moat |
| F11 | 3 | Composes n-payment + MCP Apps + WebMCP + Vercel/Cloudflare/Fly deploys |
| F12 | 3 | 3-4 concurrent primitives composed; hard to replicate quickly |
| F14 | 2 | Rebalances HyperMove from single surface → template distribution |
| F15 | 3 | MIT |

**Total: 41/45.** **LOCKED as A2.**

---

## D5 — PR web3 template upstream into `modelcontextprotocol/ext-apps` (LOCKED as A4)

**Description:** submit a PR to Anthropic's official `modelcontextprotocol/ext-apps` repo adding a canonical web3-payment example to the templates catalog. Example uses `@mcp-ui/server` + a minimal x402 stub (no explicit n-payment dependency in the canonical template to be neutral) + a working payment widget.

Once accepted, we (a) get canonical status in the ecosystem, (b) become the reference every future web3 MCP dev sees when they read Anthropic docs, (c) can point our own `create-hypermove-mcp` template at the same canonical example as "the production-grade Extended version."

**Sprint effort:** 2 days, ~200 LOC + PR review cycle.

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 1 | Zero direct revenue |
| F2 | 3 | Anthropic is actively accepting canonical templates |
| F3 | 3 | First web3-payment template in official Anthropic repo |
| F4 | 3 | First-mover ecosystem-status advantage |
| F5 | 3 | Positions us alongside Anthropic (not vs.) |
| F6 | 2 | Every developer reading Anthropic docs sees our template |
| F7 | 2 | Anthropic acceptance = 3rd-party validation |
| F8 | 3 | Massive downstream referral surface |
| F9 | 3 | MCP Apps ecosystem is expanding; templates are needed |
| F10 | 3 | Canonical URL cannot be replaced |
| F11 | 3 | Composes with `@mcp-ui/server` + x402 canonical example |
| F12 | 3 | Cannot be recreated once we hold the canonical slot |
| F14 | 2 | Diversifies from own-domain-only distribution |
| F15 | 3 | MIT (Anthropic repo license) |

**Total: 40/45.** **LOCKED as A4.**

---

## D6 — Public web3 MCP registry at `hypermove.dev/registry`

**Description:** ship a curated registry page at `hypermove.dev/registry` listing all web3 MCPs that use `create-hypermove-mcp` or n-payment. Direct competitor to Smithery + Stork + PulseMCP but vertical (only web3-payment MCPs).

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 2 | Revenue only from featured listings (v0.2 monetization) |
| F2 | 3 | Directories are proliferating; web3 vertical is empty |
| F3 | 3 | First web3-payment vertical directory |
| F4 | 2 | Smithery is broad leader; we're the vertical |
| F5 | 3 | Vertical vs bloated horizontal |
| F6 | 3 | Every submission → more visibility → more submissions |
| F7 | 2 | 3rd-party curation is signal for buyers |
| F8 | 3 | Monetization optionality (featured, priority, paid listings) |
| F9 | 2 | Submission windows less time-sensitive than store windows |
| F10 | 3 | Once we own the vertical directory URL, it's canonical |
| F11 | 3 | Composes with A1, A2, A4 |
| F12 | 2 | Smithery could add a web3 tab |
| F14 | 3 | 4th distribution channel diversifying HyperMove |
| F15 | 3 | MIT |

**Total: 37/45.** **Defers to Sprint 3 of the existing 2026-06-24 HyperMove implementation PRD package** (as `/registry` route). Not part of this session's 4-anchor plan.

---

## D7 — Submit HyperMove MCP to all 3 stores (LOCKED as A3)

**Description:** after A1 ships, prepare + submit compliance artifacts to (a) Claude Connectors Directory, (b) ChatGPT Apps Directory, (c) Cursor MCP Directory. Use Alpic.ai or Manifester.com submission helper to pre-check.

Requires:
- 5 positive + 3 negative test cases per store
- Screenshots: 706px × 400-860px
- Privacy policy URL published at `hypermove.dev/privacy`
- Terms of service URL at `hypermove.dev/terms`
- OAuth configured (if agent-authenticated) OR anonymous access with rate limits declared
- Support email + issue tracker + response SLA

**Sprint effort:** 3 days (2 days artifact prep + 1 day submissions to 3 forms).

**Scores:**
| Frame | Score | Reason |
|---|---|---|
| F1 | 2 | Not direct revenue; distribution channel |
| F2 | 3 | All 3 stores open Jul 2026; window is now |
| F3 | 3 | No 27-chain multichain web3 MCP is in the stores yet |
| F4 | 3 | First-100 verified web3-payment MCP in Claude Connectors |
| F5 | 3 | Coinbase MCPs are Base-only; we're chain-agnostic |
| F6 | 3 | Once accepted → dynamic discovery + one-click install → viral loop |
| F7 | 2 | Store review is 3rd-party validation |
| F8 | 3 | 3-store presence multiplies discoverability |
| F9 | 3 | Store windows will tighten Q4 2026 as verification bar rises |
| F10 | 3 | One-click install is the strongest convenience moat |
| F11 | 3 | Composes with A1 (production MCP) + A2 (template) + A4 (canonical example) |
| F12 | 2 | Rankings could shift; not permanent |
| F14 | 2 | Rebalances to 3rd-party distribution |
| F15 | 3 | MIT |

**Total: 40/45.** **LOCKED as A3.**

---

## Aggregate: A1 + A2 + A3 + A4 = 43/45 (workspace top-tier)

- **A1 (D2):** 44/45 — the core widget-upgrade + production MCP replacement
- **A2 (D4):** 41/45 — the `create-hypermove-mcp` NPX template
- **A3 (D7):** 40/45 — submit to all 3 stores
- **A4 (D5):** 40/45 — canonical web3 template PR into Anthropic ext-apps

Median 40.5. Composite (weighted 40% A1 + 25% A2 + 20% A3 + 15% A4) = **43/45** — workspace top-tier ship-ready.

**Pessimistic floor 38/45** if all 5 tigers fire (see [`07-pre-mortem.md`](./07-pre-mortem.md)):
- T1 store submission rejected → A3 → 34/45
- T2 Anthropic PR rejected → A4 → 33/45
- T3 template zero installs Day-30 → A2 → 34/45
- T4 widget rendering breaks in one store → A1 → 40/45
- Composite floor: 38/45.

**Path to 45/45 by Day-180**:
- F4 leader → 3/3 when ≥3 third-party dApps ship `hypermove.pay_endpoint` widget (locks first-mover status)
- F14 rebalancing → 3/3 when `create-hypermove-mcp` template is installed by ≥100 seed dApps (diversifies distribution)
- F1 cash flow → 3/3 (already 3/3 in A1) sustained: ≥$5K MRR from widget-driven paid calls
