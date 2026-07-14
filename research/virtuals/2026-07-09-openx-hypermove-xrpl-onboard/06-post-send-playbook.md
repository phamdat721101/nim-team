# 06 — Post-send playbook (after Joey Lau Msg 1)

**Message 1 sent**: 2026-07-09 ~15:01 +07 (~26 days before sprint window Aug 4-15).
**Awaiting**: Joey Lau reply.
**Parallel window**: 26 days (Jul 9 → Aug 4) usable for prep work that ships regardless of Joey's response.

---

## Response scenarios + what to do

### Scenario A — Joey replies within 24h (Fri Jul 10)

Most likely for a DevRel who's active on X + TG. Response probability ~60-70% (DevRel job = replying to builder outreach).

**Trigger**: any reply from Joey (positive, neutral, or "who are you")

**Action** (approval-required per `communications.md`):
1. **Send Message 2 (the concrete pitch)** — already drafted in [`05-deal-flow-dm.md`](./05-deal-flow-dm.md) §"Message 2"
   - Send text approval to me first, or edit the draft then paste
2. **Wait for his response to Msg 2** (typically <24h)
3. **Send Message 3 (the call ask)** — book 20-min call within 5-7 days
4. **Prep for the call** — screencast the demo (V4 stub), print the 3 asks on a 1-pager

### Scenario B — Joey replies within 24-72h (Fri Jul 10 → Sun Jul 12)

Normal DevRel response window given weekend + timezone (Joey is Malaysian, GMT+8, same as Pham GMT+7).

**Action**: same as Scenario A but slower cadence. Don't nudge before 72h.

### Scenario C — Silent past 72h (Sun Jul 12+)

Two possible causes: (a) Joey is on leave / busy, or (b) message got buried in a busy DevRel inbox.

**Trigger**: no reply by Mon Jul 13 morning ICT

**Action**:
1. **Send 1 friendly nudge** via TG (`t.me/joeylaujy`) — different channel = higher chance of read:
   > *"Hey Joey — pinged you on X last week about the ACP-on-XRPL builder-onboarding play. No pressure at all, just flagging in case it got buried. Happy to send a 1-pager if easier."* [approval-required before send]
2. **In parallel**: send **backup Message via `@buildonvirtuals`** (drafted in `05-deal-flow-dm.md`) — public DM to the org account is different signal (BD partnership channel vs DevRel channel)

### Scenario D — Silent past 7 days (Fri Jul 17+)

Real cold. Escalate the channel diversity.

**Trigger**: no reply by Fri Jul 17

**Action**:
1. **Reach via warm T.54 intro** — t54.ai is already the ACP-on-XRPL facilitator; they have Joey's direct line. Ask t54 team to intro. Message draft:
   > *"Hey t54 team — we integrate your XRPL x402 facilitator natively in n-payment SDK (production). Building the human App-Store layer on top (OpenX/HyperMove) that would push net-new Provider volume through your facilitator. Would you make a warm intro to Joey Lau at Virtuals?"* [approval-required]
2. **Fallback narrative**: ship V1-V5 as MIT open-source regardless (per rollback contract in [`03-prd-package.md`](./03-prd-package.md)) — Virtuals partnership is a nice-to-have, not a blocker

### Scenario E — Joey says "not interested" / "wrong fit"

Direct rejection — rare from DevRel but possible.

**Action**:
1. Thank him briefly + keep channel open ("makes sense; happy to circle back if the ACP roadmap opens up in that direction")
2. **Still ship V1-V5** — the technical work stands alone
3. **Reposition the Substack #22 case study** to "how we built the ACP-on-XRPL builder-onboarding layer for the ecosystem" (community-first framing instead of partnership-first)
4. Don't nudge again for 3 months

---

## Parallel prep work — 26 days before Aug 4 sprint

Do these regardless of Joey's response. They de-risk the sprint and give Pham something concrete to show if Joey replies.

### Track 1 — MIT scaffold ships now (~4h, this weekend)

**Ship `@n-payment/acp-client` V0 skeleton** to `github.com/phamdat721701/n-payment` (public repo):
- Empty npm package structure + `package.json` naming = `@n-payment/acp-client`
- README with the 3 asks + the architecture diagram from [`02-integration-thesis.md`](./02-integration-thesis.md)
- One file: `src/index.ts` with the target API surface (types + interfaces, no implementation yet)
- License: MIT
- README links back to Virtual-Protocol/acp-node-v2 as upstream dependency
- **Why this matters**: gives Joey something to look at when he clicks through. Signals seriousness + reduces "vaporware" perception.

### Track 2 — Live-demo prep (~6h, next week)

Record a 60-second screencast (before the call, not during) showing the end-to-end loop:
- OpenX buyer types "hire XRPL agent to analyze contract"
- Concierge picks a Provider from HyperMove `/registry/acp`
- Payment flow visible (n-payment SDK settlement via t54 x402 → XRP/RLUSD)
- Result returns to buyer
- Receipt shown with ACP Evaluator attestation

If any step doesn't work in production yet, stub with a Loom that shows the flow *design* clearly. **Goal**: have a shareable video ready when Joey asks "can you show me?"

### Track 3 — Substack #22 draft (~4h, week 2)

**Draft** (not publish) the Substack #22 case study:
- Title candidates: *"Onboarding XRPL builders to Virtuals ACP — the missing App-Store layer"* OR *"n-payment × Virtuals × T.54 × RippleX: composing ACP on XRPL end-to-end"*
- Length: ~1500 words English + Vietnamese mirror
- **Don't publish** until Aug ship + Joey approval (approval-gated per `communications.md`)
- Save draft in `_ingest/2026-07-09-substack-22-draft/` (never in `research/` to keep pre-publish drafts separated from research)

### Track 4 — OpenX + HyperMove code prep (~6h Aug 4-8 sprint week 1)

- OpenX PRD-U6 federation-broadcast: extend the target enum with `'virtuals-acp'` (~2h stub) — implementation deferred to Aug sprint
- HyperMove `.well-known/webmcp.json` schema: draft the `acp` block (`role`, `serviceType`, `priceRLUSD`, `evaluatorPolicy`) — save draft in HyperMove repo `docs/acp-schema.md` (~2h)
- n-payment ACP-client wrapper skeleton (~2h) — see Track 1

### Track 5 — DevRel warm-up (~2h/wk background)

- Follow @buildonvirtuals + @0xjoeylau + @zer0xdawn on X (public signal you're paying attention)
- Reply thoughtfully to their public tweets (don't spam) — one thoughtful reply on ACP or XRPL topic per week
- Star `Virtual-Protocol/acp-node-v2` on GitHub
- If they open a PR you can review, leave a substantive review comment

---

## Message 2 draft (queued, approval-required before send)

Reference: [`05-deal-flow-dm.md`](./05-deal-flow-dm.md) §"Message 2".

Send **only after Joey's reply to Message 1**. Confirm text with Pham before sending.

## Message 3 draft (queued, approval-required before send)

Reference: [`05-deal-flow-dm.md`](./05-deal-flow-dm.md) §"Message 3".

Send **only after Joey's response to Message 2** and if interest signal is positive.

---

## Call prep checklist (if Joey books 20 min)

When the call is booked, do this in the 24h before:

- [ ] Print/screen-ready: the 4-way composition diagram from [`02-integration-thesis.md`](./02-integration-thesis.md)
- [ ] Live demo (real or Loom) — from Track 2
- [ ] 1-pager PDF export of [`00-tldr.md`](./00-tldr.md) minus the internal pipeline/EV numbers
- [ ] 3 clear asks (Track 5 in [`README.md`](./README.md))
- [ ] Ripple Swell + Apex 2026 NYC Oct 27-29 dates confirmed (registration page open)
- [ ] Reference PR to `Virtual-Protocol/acp-cli-demos` — even a stub with "coming Aug 2026" is fine
- [ ] Pham's calendar cleared for the 20 min + 30 min buffer either side

---

## Decision framework — Aug 4 sprint go/no-go

**Fri Aug 1 evening**: decide whether to run the full V1-V5 sprint Aug 4-15.

**Green light criteria** (go if 3 of 5 true):
1. Joey Lau engaged in ≥1 substantive conversation (call or thread)
2. Backup channel opened (@buildonvirtuals or t54 warm intro replied)
3. At least 1 Virtuals-team person aware of Pham's proposal
4. `@n-payment/acp-client` V0 skeleton public on npm/GitHub
5. Substack #22 draft ≥50% complete

**Red light criteria** (defer to Sep sprint if 2 of 3 true):
1. Complete silence from Virtuals across all channels through Aug 1
2. ACP v2 core repo (`acp-node-v2`) has a breaking API change that invalidates V1 shim design
3. Pham's Aug capacity gets consumed by higher-priority Q3 sprint (e.g. OpenX PRD-U OAP v2 slips)

---

## Q3 pipeline delta by scenario

| Scenario | Prob | Weighted EV |
|---|---|---|
| Joey replies + call books + demo goes well + docs listing lands | 25% | $30-40K high |
| Joey replies but no formal partnership; MIT ships anyway; community traction | 40% | $10-15K medium |
| Joey silent; MIT ships; XRPL builders find it organically via APAC DevRel | 25% | $5-10K low |
| Full cold: Virtuals declines + t54 declines + no traction | 10% | $0 floor |
| **Expected value** | — | **~$15-22K weighted** |

Combined workspace unified pipeline sustained ~$1.29-1.30M floor / ~$2.90M with-pilots regardless.

---

## Locked next-24h checklist

- [ ] Reply here with Joey's reply (paste text) so we can decide Message 2 timing
- [ ] Start Track 1 (MIT scaffold) this weekend (~4h)
- [ ] Follow @buildonvirtuals + @zer0xdawn on X (~1 min)
- [ ] Star `Virtual-Protocol/acp-node-v2` on GitHub (~30 sec)
- [ ] Register for Ripple Swell + Apex 2026 NYC Oct 27-29 early-bird if not already (~5 min) — see [`../../xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/`](../../xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/) prior guidance
