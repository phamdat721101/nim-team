# Remediation Plan & Delivery Contract

**Session**: `2026-09-02-dream-cycle-openx-portal-live-feedback`  
**Focus**: Concrete engineering patches for HyperMove MCP and nim-deliver contract verification  

---

## 1. Concrete Engineering Remediation Plan for HyperMove

### Patch A: Structured Output Enforcement in `services/llm/server.ts`
- **Current**: Plain prompt request vulnerable to markdown wrapping and unparseable JSON.
- **Fix**: Configure strict JSON schema mode on model invocations:
  ```json
  {
    "type": "object",
    "properties": {
      "rules": { "type": "array", "items": { "type": "string" } },
      "preferences": { "type": "array", "items": { "type": "string" } },
      "error_patterns": { "type": "array", "items": { "type": "string" } },
      "facts": { "type": "array", "items": { "type": "string" } }
    },
    "required": ["rules", "preferences", "error_patterns", "facts"]
  }
  ```

### Patch B: Robust Extraction Self-Heal in `extract.ts`
- **Current**: Any `extraction_failure_reason` discards all insights and sets `genuine: false`.
- **Fix**: Wrap raw LLM output in a regex JSON block stripper or `jsonrepair` before giving up:
  ```ts
  function tryRepairJson(raw: string): Partial<ExtractedInsights> | null {
    try {
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
    } catch {}
    return null;
  }
  ```

### Patch C: Delegation Tokens in `ownership.ts`
- **Current**: Single `owner_user_id` per `agent_id`.
- **Fix**: Allow agent owners to register authorized delegate tokens or authorize portal gateways via signed claims:
  ```sql
  CREATE TABLE IF NOT EXISTS mcp_agent_delegates (
    agent_id TEXT NOT NULL REFERENCES mcp_agent_ownership(agent_id),
    delegate_user_id TEXT NOT NULL,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (agent_id, delegate_user_id)
  );
  ```

---

## 2. Nim-Deliver Environment & Proof Contract

Contract stored in `.nim/deliver/hypermove-dream-openx-portal-contract.json`:

```json
{
  "secrets": [
    { "key": "XRPL_SEED", "binding": "device-local n-payment XRPL signer seed in ~/.n-payment/xrpl-seed.txt" },
    { "key": "HYPERMOVE_MCP_TOKEN", "binding": "RFC-8628 bearer token persisted in .nim/hypermove-auth.json" }
  ],
  "tls": [
    { "host": "s.altnet.rippletest.net", "ssl": true, "verification": "provider-endpoint" },
    { "host": "hypermove.duckdns.org", "ssl": true, "verification": "provider-endpoint" },
    { "host": "54.251.86.169.nip.io", "ssl": true, "verification": "provider-endpoint" }
  ],
  "evidence": [
    {
      "type": "xrpl_payment_tx",
      "hash": "473E56EC1C4F0B85E742E2B46AA9C30CB713B16CD03806264E0887AB4E99FC69",
      "result": "tesSUCCESS",
      "amount": "0.05 RLUSD"
    },
    {
      "type": "mcp_settle_receipt",
      "session_id": "b182d55e-9f0a-4342-b9c9-d343b2d3865e",
      "status": "settled"
    },
    {
      "type": "openx_vps_reconcile",
      "status": "completed",
      "upstream_status": "completed"
    }
  ]
}
```
