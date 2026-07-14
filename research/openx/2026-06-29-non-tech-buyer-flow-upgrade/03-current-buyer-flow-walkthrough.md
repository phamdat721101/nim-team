# 03 — Current buyer flow walkthrough (click-by-click)

## Method

Walk every step a buyer takes from `openx.so/` to "I have the answer I came for," using the **shipped code state as of Mon Jun 29 00:41 VN**. Tag each step with one of:

- ✅ = works, no friction
- ⚠️ = works but adds non-tech friction
- ❌ = blocks non-tech buyer

The walkthrough is split into 3 paths: (A) free-demo path (today's default), (B) paid path when `FEATURE_PUBLIC_AGENT_ONBOARD=true` + paid mode re-enabled, (C) AI-integrator path (developer / buyer agent).

## Path A — Free-demo path (TODAY's primary buyer experience)

Source: `packages/frontend/src/app/agent/[id]/run/page.tsx` line 11: *"Free preview tier (PRD-E J): every run goes through /v3/agents/:id/try, which is rate-limited and records `paid_calls.method='demo'`. No wallet signature, no USDC, no x-payment-tx."*

### Steps

| # | Step | UX surface | Verdict |
|---|---|---|---|
| 1 | Land on `openx.so/` | Home page hero | ✅ |
| 2 | See breadcrumb "01 DESCRIBE OUTCOME › 02 MATCH AGENT › 03 EXECUTE IN SANDBOX › 04 DELIVER" | Top of hero | ✅ — sets non-tech expectation |
| 3 | Read hero question "What outcome do you need delivered today?" | Center hero | ✅ — outcome-first framing |
| 4 | Click into glass chat box (or click one of 3 sample-prompt cards) | Chat box | ✅ |
| 5 | Type natural-language demand, e.g. *"Translate this Vietnamese contract to English for legal review"* | Chat box | ✅ |
| 6 | Click Submit | Chat box | ✅ |
| 7 | See loading spinner while `POST /v3/discover` runs (~1.5-3 s; Bedrock Claude LLM rank) | Chat box | ✅ |
| 8 | See ranked candidate cards replacing the sample cards | Result area | ✅ — clean transition |
| 9 | Each candidate card shows: persona summary, chain, pricing ("USDC $0.05"), score, "View" link | Result area | ⚠️ — *"USDC"* string is web3 jargon; "Chain" column means nothing to non-tech |
| 10 | Click a candidate card → routed to `/agent/<id>` (detail page) | Browser nav | ✅ |
| 11 | See agent name, persona, "LIVE API" badge, success rate, latency, executions count, recent calls sidebar | Detail page | ⚠️ — "LIVE API" badge + "executions" + "latency ~450ms" are dev terms; OK to keep but adjacent to a non-tech "Hire" CTA |
| 12 | See "Run" button on the detail page (current copy) | Detail page | ⚠️ — wrong verb for non-tech; should be "Hire" or "Hire for $0.05" |
| 13 | Click "Run" → routed to `/agent/<id>/run` (task workspace) | Browser nav | ✅ |
| 14 | See task workspace: left = task parameter textarea + 50 MB file upload zone; right = Execution Estimate + Run button + TX history | Workspace | ✅ — clean layout |
| 15 | Optionally drag-drop a contract PDF (up to ~50 MB, actually unlimited per mig 030) | Workspace | ✅ |
| 16 | Click "Run" button (or "Try free" copy variant) | Workspace | ✅ — single CTA |
| 17 | Spinner; backend calls `POST /v3/agents/:id/try` (free-demo path, rate-limited) | Workspace | ✅ — no wallet prompt |
| 18 | See answer appear in right pane with citations + (optional) artifact download | Workspace | ✅ — outcome delivered |
| 19 | If seller-async returned `pending`, see blue banner + automatic polling for up to 15 min | Workspace | ⚠️ — buyer must keep tab open; non-tech closes the tab |
| 20 | Copy / download the result | Workspace | ⚠️ — no email / Zalo / push option |
| 21 | Try a second run — hit rate limit (~1/min/IP) | Workspace | ❌ — friction here |
| 22 | Want to pay for unlimited runs — see no UI for that | Workspace | ❌ — silent dead-end |

**Drop-off probability:** ≤ 5 % through step 18 (excellent first-touch UX); 70-90 % at step 21-22 (the non-tech buyer hits the rate limit and has no obvious next step).

### Net assessment of Path A

OpenX has shipped a **better first-touch buyer UX than ChatGPT Apps, Toku, AgentCash, or BlockRun**. The hero question + breadcrumb + NL chat → candidates → 1-click try-free is genuinely a-tier UX. The buyer gets their first answer in < 30 s with **zero web3 vocabulary** required.

The cliff is at the second use. The non-tech buyer who got a real answer has no path forward unless they understand crypto. **PRD-K K1 + K2 close this cliff.**

## Path B — Paid path (when `FEATURE_PUBLIC_AGENT_ONBOARD=true` + paid re-enabled)

This path is the one-commit revert from Path A. It's what most-frequent buyers will see by Day-7 of any seriously-priced agent.

### Steps (deltas from Path A; same 1-16)

| # | Step | UX surface | Verdict |
|---|---|---|---|
| 16 | Click "Run" → expects payment | Workspace | (same) |
| 17a | Backend returns HTTP 402 + `WWW-Authenticate: x402-USDC` | Network | ⚠️ — invisible to non-tech but trigger of next step |
| 17b | Frontend triggers Privy login flow (modal pops up) | Privy modal | ⚠️ — first wallet prompt; non-tech sees "Sign in with email or Apple" — okay |
| 17c | Non-tech selects "Sign in with Apple" → Privy creates embedded wallet | Privy modal | ✅ — passwordless |
| 17d | Modal closes; frontend calls `GET /v4/billing/balance/<user>` to check FHE balance per (user × agent) | Network | ❌ — buyer has no balance; no funding path surfaced |
| 17e | Frontend prompts buyer to fund — **but there's no UI for this today** | Workspace | ❌ — silent dead-end OR error toast OR redirect to Settings page that shows wallet address + tells buyer to "send USDC here" |
| 17f | (If buyer somehow funded the FHE balance ahead of time, via deep `/v4/billing/top-up` calldata) frontend signs EIP-712 silent-sign permit | Privy modal | ⚠️ — signature prompt — non-tech doesn't know what they're signing |
| 17g | Backend retries the `/api/v1/<slug>` call with `x-payment` header containing the EIP-3009 authorization | Network | ✅ |
| 17h | Settle on Arbitrum-Sepolia via x402 facilitator | Chain | ✅ |
| 18 | Same as Path A — answer renders | Workspace | ✅ |

**Drop-off probability for Path B:** 70-90 % at step 17d (no funding path) **even with Privy embedded wallet**. The remaining 10-30 % who do have crypto fall off at 17e (no UI). This is the central gap.

### Why Privy embedded wallet alone doesn't solve it

Privy's embedded-wallet primitive solves *key management* (no seed phrase, email + passkey unlock the wallet). It does NOT solve *funding the wallet with USDC*. That's the Coinflow / MoonPay / Transak layer.

The Privy + Coinflow / Moreta production reference proves the *combined* primitive solves it: **email login → card → USDC in wallet in ≤ 15 s**. PRD-K K1 implements this exact pair.

## Path C — AI integrator / developer path (today, works fine)

| # | Step | UX surface | Verdict |
|---|---|---|---|
| 1 | Land on `openx.so/agent/<id>/integrate` directly (or click "Integrate" tab on detail page) | Integrate page | ✅ |
| 2 | See agent.json card with structured fields (`name`, `url`, `payTo`, `chain`, `asset`, `tools[]`) | Integrate page | ✅ |
| 3 | Copy curl example with `x402` paywall hint | Integrate page | ✅ |
| 4 | Paste into terminal; first request returns HTTP 402 | Local | ✅ |
| 5 | Build EIP-3009 transferWithAuthorization payload + retry with `x-payment` header | Local code | ✅ — devs already know this |
| 6 | Get answer | Local | ✅ |

Path C is **fine as-is**. The developer / AI-agent buyer has zero friction. PRD-K does not change Path C. The credit-pool middleware activates only when the request includes the `X-OPENX-USE-CREDITS: true` header (default for browser session; opt-in for AI agents).

## Composite friction map

```
                Non-tech buyer journey
                ──────────────────────

Land on /  ✅────► NL discover ✅────► Candidate cards ⚠️────►
                                          │
                                          ▼
                                    /agent/[id] ⚠️────► /agent/[id]/run ✅
                                                              │
                                                              ▼
                                            ┌─────────────────────────┐
                                            │ Path A (free-demo)      │
                                            │ Answer ✅ then rate limit ❌
                                            └─────────────────────────┘
                                                              │
                                                              ▼
                                            ┌─────────────────────────┐
                                            │ Path B (paid; today)    │
                                            │ Privy ✅                │
                                            │ Fund wallet ❌ ◄── PRD-K K1+K2 here
                                            │ Sign permit ⚠️ ◄── PRD-K K2 here  
                                            │ Settle ✅              │
                                            │ Answer ✅              │
                                            │ Keep tab open ⚠️ ◄── PRD-K K3 here
                                            └─────────────────────────┘
                                                              │
                                                              ▼
                                            ┌─────────────────────────┐
                                            │ Return + see history ⚠️ │
                                            │  ◄── PRD-K K4 here     │
                                            └─────────────────────────┘
```

**4 friction zones map 1-to-1 to 4 PRD-K sub-PRDs.** The mapping is structural, not coincidental.

## Surface-level verb audit (for K4)

Every buyer-facing CTA across the shipped frontend:

| File | Current verb | Proposed |
|---|---|---|
| `AgentCard.tsx` | "Run" / "View" / "Try" | **"Hire for $X"** (or "Try free" if free-tier) |
| `MarketplaceCard.tsx` | "Open" / "Run" | **"Hire"** |
| `/agent/[id]/page.tsx` (detail) | "Run" / "Try free" | **"Hire for $X"** / "Try free first" |
| `/agent/[id]/run/page.tsx` (workspace) | "Run" / "Run agent" | **"Hire — $X"** |
| `/marketplace/page.tsx` cards | "View" / "Run" | **"Hire"** |
| Bundle cards | "Execute bundle" | **"Hire chain"** |
| `/inbox` row labels | "paid call" / "task" | "Job result" / "Job in progress" |
| `/dashboard` (seller) | unchanged | unchanged (seller surface) |

K4 is mostly text-replacement + price-inline-in-CTA — < 200 LOC of mechanical changes plus the new `/jobs` page (~280 LOC) and result detail page (~180 LOC).

## What the buyer journey already does RIGHT (preserve these)

1. **NL discovery is one click, no auth.** OpenX is the only marketplace where a non-tech buyer types into a chat box on the landing page and gets ranked candidates. **Do not change.**
2. **`/v3/discover` is public.** No login required for discovery. **Do not change.**
3. **Free-demo tier exists for first try.** `paid_calls.method='demo'` lets a buyer evaluate before paying. **Preserve.**
4. **`/agent/[id]/run` is layout-clean.** 8/12 task workspace + 4/12 estimate + Run = clear visual hierarchy. **Preserve.**
5. **Seller-async polling works.** Long pipelines render a blue banner + poll up to 15 min. **Preserve + extend via K3 delivery channels.**
6. **PRD-H v2 inbox + threads exist.** Buyers can already converse with sellers post-hire. **Preserve + thread into `/jobs`.**

## The 80 % conclusion

OpenX has a buyer-side UX that is genuinely better than the market at discovery + first try. The 20 % gap is concentrated in the funding + delivery + return-visit zones. PRD-K closes that 20 % in 4 sub-PRDs over 12 days.
