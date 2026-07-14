# HyperMove × Trustless Work — `tw-escrow` /tools skill (first proof) + builder-onboarding collab

**Date**: 2026-07-12 · **Status**: Chaves (Trustless Work) replied to the Jul 12 outreach → building the "first proof" + proposing joint builder-onboarding.
**Thesis**: Trustless Work = the milestone-escrow settlement/verification layer on Stellar. HyperMove = the agent-callable MCP layer. Wrap TW's escrow API as a harness-wrapped HyperMove `/tools` skill → **any Stellar builder's escrow becomes agent-callable, and funds release only when the deliverable is verified** ("pay AI agents only when verified," productized).

> ⚠️ **Endpoint fidelity note**: the escrow *lifecycle* and the *construct-then-sign* architecture are confirmed from Trustless Work docs + dev-skill sources. Exact REST paths + request bodies must be confirmed against `docs.trustlesswork.com` API reference and the `@trustless-work/stellar` SDK before wiring. Paths below are the mapped intent, marked `// confirm`.

---

## Design principle (from Trustless Work's own safety guidance)

TW's API **constructs** an escrow transaction and returns **unsigned XDR**; the app **signs + broadcasts** separately. Release / dispute / mainnet-funding are **high-risk**. So each MCP tool is a 2-phase flow, and HyperMove's harness sits exactly at the risk points:

```
agent calls MCP tool
   → TW API constructs tx (unsigned XDR)          [tw-escrow skill]
   → HyperMove output-enforcer verifies deliverable [harness: only for approve/release]
   → sentinel checks policy caps (asset, amount, rate, mainnet-flag)  [harness]
   → wallet signs + broadcasts to Soroban          [OWS / connected wallet]
   → observability traces the whole lifecycle       [harness]
```

Default network = **testnet**. Default asset = **USDC**. `release`/`dispute`/mainnet-funding require an explicit `highRisk: true` + a passing verify-gate.

---

## `hypermove.json` (skill manifest)

```json
{
  "name": "tw-escrow",
  "displayName": "Trustless Work Escrow",
  "version": "0.1.0",
  "description": "Agent-callable, non-custodial milestone escrow on Stellar (Soroban), powered by Trustless Work. An AI agent can initialize, fund, complete, approve, and release a milestone escrow in USDC — with funds released only after HyperMove's output-enforcer verifies the deliverable.",
  "author": "hypermove",
  "partner": "trustless-work",
  "category": "stellar / escrow / agentic-payments",
  "chains": ["stellar-testnet", "stellar-mainnet"],
  "assets": ["USDC"],
  "harness": {
    "output-enforcer": { "gates": ["tw_approve_milestone", "tw_release_funds"] },
    "sentinel": {
      "policy": {
        "assetAllowlist": ["USDC"],
        "maxReleaseAmount": "1000",
        "rateLimitPerHour": 20,
        "requireHighRiskFlag": ["tw_release_funds", "tw_dispute", "mainnet-fund"]
      }
    },
    "observability": { "traceAll": true },
    "security-guard": { "agentjacking": ["tw_release_funds"] }
  },
  "config": {
    "TW_API_BASE": "https://api.trustlesswork.com",   // confirm
    "TW_AUTH": "bearer (obtained after Stellar wallet connect)",
    "NETWORK": "stellar-testnet",
    "WALLET": "ows | connected"
  },
  "monetization": { "rail": "n-payment", "model": "per-escrow rake (optional)", "default": "off" },
  "tools": [
    "tw_initialize_escrow",
    "tw_fund_escrow",
    "tw_change_milestone_status",
    "tw_approve_milestone",
    "tw_release_funds",
    "tw_dispute",
    "tw_get_escrow"
  ]
}
```

---

## MCP tool schemas (7 tools = the escrow lifecycle)

```jsonc
// 1. INITIALIZE — deploy a single- or multi-release milestone escrow
{
  "name": "tw_initialize_escrow",
  "description": "Deploy a milestone escrow. Returns unsigned XDR + escrow contract id.",
  "inputSchema": {
    "type": "object",
    "required": ["type", "asset", "roles", "milestones"],
    "properties": {
      "type": { "enum": ["single-release", "multi-release"] },
      "asset": { "const": "USDC" },
      "roles": {
        "type": "object",
        "description": "approver, serviceProvider (receiver), releaseSigner, disputeResolver, platform",
        "required": ["approver", "serviceProvider", "releaseSigner"]
      },
      "milestones": { "type": "array", "items": { "type": "object",
        "properties": { "description": {"type":"string"}, "amount": {"type":"string"} } } },
      "platformFee": { "type": "string", "default": "0" }
    }
  }
  // maps → POST /deployer/{single|multi}-release   // confirm
  // returns { unsignedXDR, contractId } → wallet signs + broadcasts
}

// 2. FUND — deposit USDC into the escrow
{ "name": "tw_fund_escrow",
  "inputSchema": { "required": ["contractId","amount"],
    "properties": { "contractId": {"type":"string"}, "amount": {"type":"string"} } }
  // maps → POST /escrow/{type}/fund-escrow  // confirm ; trustline auto-check
}

// 3. CHANGE MILESTONE STATUS — service provider / agent marks a milestone delivered
{ "name": "tw_change_milestone_status",
  "inputSchema": { "required": ["contractId","milestoneIndex","status"],
    "properties": { "milestoneIndex":{"type":"integer"}, "status":{"enum":["completed","pending"]},
      "evidence": {"type":"string","description":"deliverable ref/url — fed to output-enforcer"} } }
  // maps → POST /escrow/{type}/change-milestone-status  // confirm
}

// 4. APPROVE MILESTONE — HARNESS-GATED. output-enforcer must verify `evidence` before approval is allowed.
{ "name": "tw_approve_milestone",
  "inputSchema": { "required": ["contractId","milestoneIndex"],
    "properties": { "milestoneIndex":{"type":"integer"} } }
  // HARNESS: output-enforcer runs verify-gate on the milestone deliverable → PASS required
  // maps → POST /escrow/{type}/approve-milestone (change-milestone-approved-flag)  // confirm
}

// 5. RELEASE — HIGH-RISK, HARNESS-GATED. Distributes escrow earnings to receiver.
{ "name": "tw_release_funds",
  "inputSchema": { "required": ["contractId","highRisk"],
    "properties": { "highRisk": {"const": true}, "milestoneIndex":{"type":"integer"} } }
  // HARNESS: output-enforcer PASS + sentinel maxReleaseAmount + security-guard agentjacking check
  // maps → POST /escrow/{type}/distribute-escrow-earnings  // confirm
}

// 6. DISPUTE — raise or resolve a dispute (high-risk)
{ "name": "tw_dispute",
  "inputSchema": { "required": ["contractId","action","highRisk"],
    "properties": { "action": {"enum":["raise","resolve"]}, "highRisk":{"const":true},
      "resolution": {"type":"object"} } }
  // maps → POST /escrow/{type}/change-dispute-flag | /resolve-dispute  // confirm
}

// 7. GET ESCROW — read-only, free (no wallet signature)
{ "name": "tw_get_escrow",
  "inputSchema": { "required": ["contractId"], "properties": { "contractId":{"type":"string"} } }
  // maps → GET /helper/get-escrow-by-contract-id  // confirm
}
```

---

## The one line that makes it *their* win

`tw_release_funds` cannot fire until HyperMove's **output-enforcer** verifies the milestone deliverable. That turns Trustless Work's existing escrow into **"pay AI agents only when the work is verified"** — the VeriTask / agentic-escrow direction from their Boundless hackathon — as reusable, one-install infrastructure any Stellar builder gets for free by adding the skill.

---

## Scope discipline (first proof, not a production integration)

- **Testnet only.** 7 tools against `demo.trustlesswork.com` / testnet API. No mainnet funding in the proof.
- **Construct-then-sign preserved** — never bypass TW's unsigned-XDR → wallet-signs flow.
- **No new smart contract** — TW's Soroban escrow is the settlement layer; HyperMove only exposes + harnesses it.
- Confirm all `// confirm` endpoint paths against the API reference + `@trustless-work/stellar` SDK before wiring.
- Ships behind `FEATURE_HYPERMOVE_TOOLS` flag in `/tools`.

---

## Collab-framed reply DM *(approval-gated — for Pham to send to Chaves)*

> Love it, Chaves — and yes, very open to collaborating on onboarding Stellar builders together.
>
> Here's the first proof: a **`tw-escrow` skill for HyperMove `/tools`** that wraps your escrow API as 7 agent-callable MCP tools (initialize → fund → milestone → approve → release → dispute → read), preserving your construct-then-sign flow. The kicker: **`release` only fires after HyperMove's output-enforcer verifies the deliverable** — so "pay AI agents only when verified" becomes one install for any of your builders.
>
> Two ways to make this a real builder-onboarding push together:
> 1. **Co-list** the Trustless Work escrow skill in HyperMove `/tools` (and it already sits in SDF's Stellar Skills directory) → your 50+ ecosystem teams + the Boundless hackathon cohort get an agent-callable escrow in 5 min.
> 2. **Joint builder session / mini-hackathon track**: "agentic escrow on Stellar" — TW escrow + HyperMove MCP + verify-harness, one template repo.
>
> I'll wire the skill against your testnet — can you point me to the current API base + `@trustless-work/stellar` SDK version so I match V1 (or should I target V2)? Happy to demo live this week — link to poke at incoming.

---

## Open questions for the call (dependencies)

1. **V1 vs V2** — target the current API or wait for V2's "configurable payment infrastructure"?
2. **API base + auth** — confirm base URL + bearer flow (post wallet-connect) + testnet endpoints.
3. **Co-distribution** — HyperMove `/tools` + SDF Stellar Skills; joint or separate listing?
4. **First cohort** — Boundless 31-project hackathon builders, the 50+ ecosystem teams, or LatAm marketplace builders (ArcusX/Brújula/Mercato)?
5. **Builder-onboarding format** — co-listing only, or a joint template repo + session?

---

## Communications log

| When | Channel | Direction | Status | Content |
|---|---|---|---|---|
| 2026-07-12 | X @TrustlessWork / TG (Chaves) | outbound (reply to Chaves) | **APPROVED — send-ready** (paste into the thread Chaves replied on) | Collab reply below |

**Send-ready DM (approved 2026-07-12):**

> Love it, Chaves — and yes, very open to collaborating on onboarding Stellar builders together.
>
> Here's the first proof: a `tw-escrow` skill for HyperMove /tools that wraps your escrow API as 7 agent-callable MCP tools (initialize → fund → milestone → approve → release → dispute → read), preserving your construct-then-sign flow. The kicker: release only fires after HyperMove's output-enforcer verifies the deliverable — so "pay AI agents only when verified" becomes one install for any of your builders.
>
> Two ways to make this a real builder-onboarding push together:
> 1. Co-list the Trustless Work escrow skill in HyperMove /tools (it already sits in SDF's Stellar Skills directory too) → your 50+ ecosystem teams + the Boundless hackathon cohort get agent-callable escrow in ~5 min.
> 2. A joint builder session / mini-hackathon track — "agentic escrow on Stellar": TW escrow + HyperMove MCP + verify-harness, one template repo.
>
> I'll wire the skill against your testnet — can you point me to the current API base + @trustless-work/stellar SDK version so I match V1 (or should I target V2)? Happy to demo live this week; link to poke at incoming.

**Follow-up cadence:**
- Day 0 (Jul 12): send reply above (same thread).
- On reply → capture API base + V1/V2 answer → scaffold `tw-escrow` into `hypermove-app/src/lib/skills/tw-escrow` against testnet → send live link.
- Day +3 no reply → send the live testnet link unprompted (proof re-opens the thread).
- Track co-list decision (HyperMove /tools + SDF Stellar Skills) + first builder cohort choice.
