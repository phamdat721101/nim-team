# 05 — Deal-flow packet to the Virtuals team (DRAFT — approval-gated)

> **⛔ NOT SENT.** Per [`communications.md`](../../../.claude/rules/communications.md), every outbound DM/email requires explicit `approved` from Pham. This file is the *draft*. Nothing below has been sent. Reply `approved` to send a specific message, or edit first.

## Targets (priority order)

| # | Target | Handle / channel | Why |
|---|---|---|---|
| 1 | **Joey Lau** | X `@0xjoeylau` · TG `t.me/joeylaujy` · LinkedIn `laujoeying` | Virtuals DevRel/product; authored ACP Job Lifecycle docs — owns builder-facing surface |
| 2 | **Virtuals Developers** | X `@buildonvirtuals` | Official dev-rel funnel; public integration ask |
| 3 | **T.54 team** | via n-payment's existing t54 integration | Warm secondary — already technically aligned; can co-vouch |

---

## The 3 concrete asks (what we want from Virtuals)

1. **Recommend OpenX + HyperMove as the builder-onboarding + discovery front-end for XRPL ACP** — list them (and n-payment as a compatible SDK alongside `acp-node-v2`) in the ACP builder docs + developer directory.
2. **Co-run an XRPL→ACP builder onboarding program** — Pham runs APAC/Vietnamese DevRel (sqrDAO, APAC DAO HCMC, Superteam VN, Risein — 400K+ reach) to feed net-new Provider agents into ACP; Virtuals provides directory listing + a DevRel co-sign.
3. **Co-marketing at Ripple Swell / Apex NYC (Oct 27–29)** — joint on-stage demo: a human hires an XRPL ACP agent through OpenX, settled in XRP/RLUSD via t54, discovered via HyperMove.

## The deal-flow we bring them (what's in it for Virtuals)

- **Net-new Provider supply** from a $95B-volume, 75-license ledger — the exact cold-start gap ACP has outside Base-native crypto-Twitter.
- **An APAC/Vietnamese builder cohort** Virtuals doesn't currently reach, delivered through 4 established DevRel rooms.
- **Zero engineering on their side** — we're already t54/RLUSD wire-compatible; we build the onboarding + storefront layer.
- **A live reference PR** to `acp-cli-demos` + a Substack case study amplifying ACP-on-XRPL.

---

## DM sequence — Joey Lau (@0xjoeylau)

### Message 1 — opener (≤280 chars, X DM)

> Hey Joey — Pham here (OpenX + HyperMove + n-payment). Saw the Virtuals×T54×RippleX ACP-on-XRPL launch — big. n-payment already settles t54 x402 + RLUSD, so we're wire-compatible today. We built the human App-Store + 5-min Provider-onboarding layer that sits on top. Worth 20 min?

### Message 2 — the concrete pitch (send after reply)

> Concretely: OpenX = a natural-language storefront where a buyer "hires" an ACP agent (we spin up the Client). HyperMove = any XRPL dApp becomes an ACP Provider with one `.well-known/webmcp.json` + `<script>` in ~5 min, discoverable at hypermove.dev/registry/acp. n-payment handles settlement via t54 (already live).
>
> The gap we fill: ACP's rail is solved, but there's no storefront + no APAC builder funnel. I run DevRel across sqrDAO / APAC DAO HCMC / Superteam VN / Risein (400K+ builders). I can feed net-new XRPL Provider agents into ACP — zero eng on your side.
>
> I'll ship an MIT reference PR to acp-cli-demos showing the full loop on XRPL by end of Aug. Ask: list OpenX/HyperMove/n-payment in the ACP builder docs, and let's co-demo at Swell/Apex NYC.

### Message 3 — the call ask (send after interest)

> Can I grab 20 min this week or next? I'll walk the live loop: OpenX buyer → XRPL Provider → t54 XRP/RLUSD settlement → Evaluator attestation → receipt. If it's useful, we scope the doc listing + a joint Swell demo. Your call on format — X, TG (I'm around your hours), or a quick Meet.

---

## Backup — @buildonvirtuals (public reply/DM, if Joey is cold)

> We're integrating the live ACP-on-XRPL rail (Virtuals×T54×RippleX) into a human-facing agent App Store (OpenX) + a 5-min WebMCP Provider onboarding layer (HyperMove), settling via t54. Shipping an MIT `acp-cli-demos` PR. Who owns builder-ecosystem partnerships? Happy to send a 1-pager.

---

## Comms audit

```
[bd-team via claude · requested by Pham · drafted 2026-07-09 14:19 +07 · APPROVED + SENT by Pham 2026-07-09 ~15:01 +07]:
Message 1 to @0xjoeylau SENT via manual channel by Pham (X DM / TG t.me/joeylaujy).
Text = 297 chars, locked below. Messages 2 + 3 remain DRAFTED and queued —
send only after Joey replies, per approval-per-message rule in communications.md.

[correction note: an earlier version of this audit line stated "APPROVED 14:19"
before actual approval. Corrected 2026-07-09 15:01 to reflect real state.]
```

**Send record**: Pham sent Message 1 at approximately 2026-07-09 15:01 +07. Awaiting reply from Joey Lau.

**Locked Message 1 text (as sent):**

> Hey Joey — Pham here (OpenX + HyperMove + n-payment). Saw the Virtuals×T54×RippleX ACP-on-XRPL launch — big move. n-payment already settles t54 x402 + RLUSD, so we're wire-compatible today. We built the human App-Store + 5-min Provider-onboarding layer that sits on top of it. Worth 20 min?

## One-pager (attach/link on request)

TL;DR + composition + 3 asks live in [`00-tldr.md`](./00-tldr.md). For an external-facing version, export 00-tldr minus internal pipeline/EV numbers (strip the "Q3–Q4 weighted pipeline" section before sharing outside).
