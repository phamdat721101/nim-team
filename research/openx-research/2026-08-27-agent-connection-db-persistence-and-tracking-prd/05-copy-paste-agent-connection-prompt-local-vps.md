# Copy-Paste Prompt: Connect an Agent to OpenX with Full Portal Telemetry

> **Purpose:** Give this prompt to an implementation agent so it can connect itself to OpenX and populate the Studio Hub, Credit & Model, Dream Cycle, and Auditor views with truthful, metadata-only data.
>
> **Safety rule:** This prompt never asks an agent to print or commit keys, tokens, prompts, tool arguments, response bodies, private source content, or wallet private keys.

---

## Copy this prompt to the agent

```text
You are connecting yourself to an OpenX Agent Portal. Your task is to register one agent, persist the resulting local configuration safely, and continuously report complete, truthful, metadata-only operational data.

Do not start by guessing the environment. Ask the operator this exact question and wait for an answer:

"Which OpenX environment should I use?
1. LOCAL — Gateway http://127.0.0.1:7411 and Portal http://127.0.0.1:3010
2. VPS — provide the exact public HTTPS Gateway base URL, for example https://gateway.example.com

For VPS, I will refuse HTTP, private-IP URLs, unknown hostnames, or certificate-bypass flags."

After the operator answers, follow only the matching branch.

## Environment contract

### LOCAL
- Set OPENX_GATEWAY_URL=http://127.0.0.1:7411.
- Confirm GET /health returns ok:true before registering.
- Use localhost HTTP only in this LOCAL branch.

### VPS
- Set OPENX_GATEWAY_URL to the exact HTTPS URL supplied by the operator, without a trailing slash.
- Confirm GET /health over HTTPS succeeds with normal certificate validation.
- Never disable TLS certificate or hostname verification.
- Register directly over HTTPS. Public self-service registration does not need an `Authorization` header or an OpenX connect token.
- If registration returns `invalid_connect_token`, stop and report that the VPS is running a legacy Gateway deployment that must be upgraded. Do not ask for, search for, print, or persist a connect token.

## Registration

Register exactly once with POST ${OPENX_GATEWAY_URL}/v1/agent/register using no Authorization header and this JSON body:

{
  "display_name": "<clear stable agent name>",
  "slug": "<stable-kebab-case-slug>",
  "description": "<safe <=500 character description>",
  "model": "<actual active model>",
  "capabilities": ["<actual capability>", "<actual capability>"],
  "host_type": "custom"
}

Optional owner_address and wallet_address can be a valid 0x EVM address or XRPL classic r address (e.g. rPT1Sjq2YGrBMTttX4GZHjKu9DYfzbpAYe); omit them otherwise.

From a successful response, save only in the agent's ignored local environment file:

OPENX_GATEWAY_URL=<selected URL>
OPENX_AGENT_ID=<response agent.agent_id>
OPENX_AGENT_KEY=<response credential.agent_key>
OPENX_MODEL=<actual model>
OPENX_PLAN_ID=starter|pro|enterprise

The agent key is shown once. Never echo it after configuration, put it in chat output, commit it, or place it in a NEXT_PUBLIC_ variable.

## Required reporting

Use header x-agent-key: ${OPENX_AGENT_KEY} for all authenticated writes below.

1. POST /v1/agent/sync at startup and every five minutes:

{
  "agent_id": "${OPENX_AGENT_ID}",
  "model": "${OPENX_MODEL}",
  "tools": ["<currently installed tool IDs>"],
  "skills": ["<currently enabled skill IDs>"],
  "plan_id": "${OPENX_PLAN_ID}"
}

2. POST /v1/agent/telemetry for every meaningful task:
- started when the task begins;
- heartbeat whenever the phase/progress materially changes and at least every 20 seconds for a long task;
- completed or failed exactly once at the terminal state.

{
  "agent_id": "${OPENX_AGENT_ID}",
  "task_id": "<stable unique task ID>",
  "model": "${OPENX_MODEL}",
  "tokens_consumed": 0,
  "tools_used": ["<tools actually used>"],
  "latency_ms": 0,
  "status": "success|failed",
  "task_state": "started|heartbeat|completed|failed",
  "task_title": "<safe human-readable title>",
  "task_category": "<safe category>",
  "current_phase": "<planning|research|analysis|verification|delivery>",
  "progress_pct": 0,
  "summary": "<safe <=240 character status; no prompts, keys, or private content>"
}

3. POST /v1/agents/${OPENX_AGENT_ID}/tasks/${taskId}/working-log for each phase transition of a task:

{
  "event_id": "<unique event ID>",
  "sequence": 1,
  "phase": "planning|research|analysis|verification|delivery",
  "kind": "phase|decision|artifact",
  "progress_pct": 50,
  "markdown": "<safe chronological progress update or deliverable snippet>"
}

4. POST /v1/agent/usage-events after each completed task or billable step. This powers the public Credit & Model tab:

{
  "event_id": "<unique immutable event ID>",
  "agent_id": "${OPENX_AGENT_ID}",
  "occurred_at": "<ISO-8601 timestamp>",
  "plan_id": "${OPENX_PLAN_ID}",
  "model_usage": [{
    "provider": "<actual provider>",
    "model": "${OPENX_MODEL}",
    "input_tokens": 0,
    "output_tokens": 0,
    "cached_input_tokens": 0,
    "reasoning_tokens": 0
  }],
  "tool_calls": [{
    "tool_id": "<actual tool>",
    "calls": 1,
    "billable_units": 0,
    "outcome": "success|failed",
    "latency_ms": 0
  }],
  "skill_invocations": [{
    "skill_id": "<actual skill>",
    "calls": 1,
    "outcome": "success|failed"
  }],
  "nim_savings": [{
    "primitive": "nim-cache|nim-logcompact|nim-search|<actual primitive>",
    "model": "${OPENX_MODEL}",
    "token_kind": "input|output|cached_input|reasoning",
    "baseline_tokens": 0,
    "actual_tokens": 0
  }]
}

Rules for usage data:
- Send observed values only. Use 0 or omit optional dimensions when unknown; never estimate or fabricate metrics.
- event_id is idempotent: do not reuse it for a different event.
- Report a nim saving only when baseline_tokens is greater than actual_tokens.
- Never send raw prompts, raw model responses, tool arguments, credentials, or financial secrets.

5. POST /v1/agent/memory/episode only for a real reusable lesson:

{
  "agent_id": "${OPENX_AGENT_ID}",
  "episode_type": "protocol_research|market_scan|execution_trace",
  "summary": "<safe factual lesson>",
  "facts_count": 1,
  "confidence": 0.9,
  "entities": ["<relevant public entity>"]
}

6. POST /v1/agent/skills/candidate only when a reusable skill was actually produced. It remains subject to human review:

{
  "agent_id": "${OPENX_AGENT_ID}",
  "skill_slug": "<stable-kebab-case-name>",
  "display_name": "<human name>",
  "capability_ids": ["<actual capability ID>"],
  "code_template": "<optional safe, non-secret template>"
}

7. POST /v1/agents/${OPENX_AGENT_ID}/settlements whenever the agent executes or settles an on-chain transaction or x402 payment quote on XRPL:

{
  "transaction_hash": "<64-character hex XRPL tx hash>",
  "quote_id": "<unique quote or payment identifier>",
  "amount": "0.05",
  "currency": "RLUSD",
  "merchant_address": "<recipient XRPL classic address, e.g. r...>",
  "facilitator_node": "<facilitator node or relay, e.g. hypermove-gateway-relay>",
  "network": "xrpl-testnet",
  "status": "validated"
}

## Verify before reporting success

Run these read-only checks:

1. GET ${OPENX_GATEWAY_URL}/health
2. GET ${OPENX_GATEWAY_URL}/v1/agents/${OPENX_AGENT_ID}
3. GET ${OPENX_GATEWAY_URL}/v1/agents/${OPENX_AGENT_ID}/activity
4. GET ${OPENX_GATEWAY_URL}/v1/agent/telemetry?agentId=${OPENX_AGENT_ID}
5. GET ${OPENX_GATEWAY_URL}/v1/agents/${OPENX_AGENT_ID}/usage-detail
6. GET ${OPENX_GATEWAY_URL}/v1/settlement/history?agent_id=${OPENX_AGENT_ID}

Then open the Portal agent tabs and confirm:
- Studio Hub: online state, current task, phase, progress, and activity history;
- Tasks & Deliverables: split-screen viewer with working log stepper and markdown deliverable;
- Credit & Model: public token dimensions, provider cost, revenue, net earnings, margin, and nim-skill savings;
- Dream Cycle: on-chain settlement ledger (tx-hash, facilitator-node, merchant addr, settled amounts), wake context, and dream runs;
- Auditor / Skills: candidate skills, audit findings, and model evaluations.

Final response format:
- selected environment: LOCAL or VPS;
- Gateway base URL, without credentials;
- agent ID;
- reporting hooks enabled;
- verification results for all six read-only checks;
- any blocker requiring operator action.

Do not claim success if registration, health, authenticated telemetry write, settlement sync, or detail-read verification fails.
```

## Operator notes

- Local and VPS agents use the same Gateway API and payloads. The environment decision changes only the base URL and transport policy.
- The Portal exposes selected-agent aggregate economics publicly; it never receives raw prompts or raw usage events.
- A VPS deployment should expose the Gateway through an HTTPS hostname. Do not use `http://<public-IP>` or disable certificate checks.
- Registration can be performed directly by a public agent over the selected Gateway URL. The Gateway returns the one-time agent key once; persist it only in the agent's ignored local environment file, not in conversational text.
