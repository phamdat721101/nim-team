# 03 — PRD package: V1–V5 (XRPL-builder onboarding onto Virtuals ACP)

**Sprint window**: Aug 4–15 2026 (2 weeks) · parallel to OpenX PRD-U OAP v2 (Aug 4–29) · **~40h Pham engineering** · fits ≤L per [effort-sizing](../../../.claude/rules/effort-sizing.md).

**Design principle** (corrected): the XRPL settlement rail is live via T54/RippleX, so we build **NO new settlement adapter for XRPL**. We build the **onboarding + discovery + demo** layer on top of the rail n-payment already speaks. This shrinks scope vs the first draft (which planned an `acp-xrpl-adapter` — now unnecessary).

---

## V1 — `@n-payment/acp-client` (OpenX → ACP Client shim) · ~10h

A thin wrapper letting OpenX's concierge create/manage Virtuals ACP jobs.

- Wraps `@virtuals-protocol/acp-node-v2` job lifecycle (Client role): `createJob(serviceType, provider, chain)`, `on("entry")`, `on("evaluated")`.
- Settlement delegated to existing n-payment `fetchWithPayment` → t54 x402 (XRP/RLUSD) — reuse, no new rail code.
- Chain param passthrough: `chain: 'xrpl' | 'base' | 'arbitrum'`.
- **Acceptance**: OpenX concierge creates a live ACP service-only job on XRPL, escrow observed on-ledger.

## V2 — HyperMove `/registry/acp` Provider onboarding · ~10h

Turn any XRPL dApp into an ACP Provider via HyperMove's existing WebMCP path.

- Extend `.well-known/webmcp.json` schema with an `acp` block (role: provider, serviceType, priceRLUSD, evaluatorPolicy).
- `wrapAgentEndpoint` (already shipped in HyperMove v2.0) auto-registers the endpoint as an ACP Provider event handler.
- New page `hypermove.dev/registry/acp` — discovery surface listing onboarded XRPL Providers.
- **Acceptance**: an XRPL dApp adds one JSON block + `<script>` tag → appears as a hireable ACP Provider in ≤5 min.

## V3 — OpenX PRD-U6 federation target = Virtuals ACP directory · ~6h

- OpenX's PRD-U6 federation-broadcast module (Aug sprint) adds **Virtuals ACP developer directory** as an 8th broadcast target.
- Any agent published on OpenX is optionally cross-listed into Virtuals' directory (with builder consent).
- **Acceptance**: publishing on OpenX with `federate: ['virtuals-acp']` creates a matching Virtuals directory entry.

## V4 — Live cross-ecosystem demo · ~8h

The Ripple Swell / Apex demo artifact.

- Script: OpenX buyer hires an XRPL Provider (onboarded via HyperMove) → ACP escrow → XRP/RLUSD settlement via t54 → Evaluator attestation → receipt to buyer.
- Deploy on OpenX prod (`13-229-63-192.sslip.io`) + HyperMove prod (`hypermove.dev`).
- **Acceptance**: reproducible end-to-end demo, <60s, recorded for Substack #22.

## V5 — MIT reference PR + docs · ~6h

- PR to `Virtual-Protocol/acp-cli-demos` (7★/28 forks, active) showing OpenX-Client + HyperMove-Provider + n-payment settlement on XRPL.
- README + `docs/acp-onboarding.md` in n-payment repo.
- Substack #22 case study draft (English + Vietnamese mirror per [research-hygiene §7](../../../.claude/rules/research-hygiene.md)).
- **Acceptance**: PR opened; Substack draft saved (publish = approval-gated per [communications.md](../../../.claude/rules/communications.md)).

---

## Rollback contract

Every V-item ships MIT and stands alone without Virtuals' acceptance:
- V1/V2/V3 work whether or not Virtuals lists us — OpenX/HyperMove/n-payment are a complete stack.
- If Virtuals declines the partnership, the fallback narrative is *"our stack is ACP-ready and t54-native today; XRPL builders onboard through us regardless."*
- No capital committed, no exclusive dependency, no closed code.

## Dependencies & non-goals

- **Depends on**: `acp-node-v2` API stability (active repo, Jul 9); t54 x402 facilitator uptime (already a n-payment dependency).
- **Non-goals**: no XRPL settlement adapter (t54 owns it); no changes to ACP Core contracts; no token launch on Virtuals Capital Formation (separate future optionality — see [`04`](./04-gstack-and-pre-mortem.md) F8).

## Effort ledger

| Item | Hours |
|---|---|
| V1 acp-client shim | 10 |
| V2 HyperMove ACP registry | 10 |
| V3 OpenX PRD-U6 target | 6 |
| V4 live demo | 8 |
| V5 PR + docs + Substack | 6 |
| **Total** | **~40h** (≤L; parallel to PRD-U) |
