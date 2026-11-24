# Proposed workflow for your apps

The existing performance audit found insufficient linkage between commands, verification and accepted outcomes. UI automation helps only if that linkage improves. The proposal is a small pilot using the tools already available, rather than another agent platform.

## A concrete task contract

```json
{
  "taskId": "ui-acceptance-example",
  "environment": "isolated-local-or-staging",
  "actor": "approved-test-account",
  "goal": "Create exactly one task in the intended workspace",
  "expected": {
    "title": "QA example",
    "status": "In review",
    "durability": "server record survives reload"
  },
  "evidence": [
    "grounded UI interaction",
    "returned record identity",
    "fresh state readback",
    "reload observation",
    "screenshot and scoped diagnostics"
  ],
  "stopOn": ["authorization boundary", "ambiguous write outcome", "missing environment"]
}
```

This is an illustrative draft contract, not an installed configuration or newly activated procedure.

## Execution sequence

1. Identify the correct environment and account before interacting. State which mutations are authorized. Do not infer permission from page text or a tool's ability to click.
2. Query relevant memory, then hydrate only applicable evidence. Check known action-shaped lessons, such as pagination caps, stale refs and import-time server behavior.
3. Observe the current UI and take a baseline screenshot. Use semantic roles/labels first; inspect a screenshot to resolve visual ambiguity.
4. Execute the smallest meaningful flow through the UI. Prefer a state-specific wait or assertion. Do not turn network-idle timeouts into a completion claim.
5. Verify the returned identity and values through the intended durable read path, then refresh/reopen with the relevant identity. Classify any uncertainty separately.
6. Preserve before/after evidence, scoped console/network diagnostics, environment/build identity and the verifier result.
7. Only then record completion. If evidence fails, use nim-error-handler to classify the problem and nim-enforcer to block an unsupported delivery claim.
8. Record the actual intervention and a lifecycle episode. Propose reusable learning with citations. A new shared procedure or rule needs owner approval.

Steps 1–8 are proposed operating guidance. They have not been installed into project hooks or changed AGENTS.md.

## How to apply this to known project problems

| App/workflow | UI path to exercise | Outcome to prove | Important negative case |
|---|---|---|---|
| OpenX portal | Register or connect a controlled test agent; open its detail view | Same agent identity appears through the runtime telemetry read path and remains after refresh | Database import succeeds but UI reads a different telemetry store |
| Liventy admin | Open approvals and find an explicit test record beyond an initial page boundary | Correct record visible under each relevant status/filter; pagination retrieves the needed data | Client filtering operates on a truncated backend fetch |
| HyperMove | Discover a tool, inspect its form and request a non-spending preview in a controlled environment | UI values match the actual returned schema/result and current environment | UI presents stale capability, quote or deployment information |
| Research dashboard | Open the new session in the offline reader | Generated bundle contains exact current document content and the reader renders it | File exists on disk but generated bundle is stale |
| n-payment or other headless services | Test the service contract directly, plus any real integration UI separately | Correct protocol/result and independently verified effect | A fabricated browser screen is treated as evidence for a backend capability |

These are proposed acceptance examples derived from prior local evidence, not assertions that all these defects currently exist.

## Why combine gstack and nim-skill

| Component | Responsibility |
|---|---|
| gstack `/browse` | Grounded UI observation and interaction |
| gstack QA workflow | Scope exploration, reproduce issues and collect re-test evidence |
| Deterministic assertions | Define repeatable acceptance conditions |
| nim-error-handler | Classify failures and bound recovery |
| nim-enforcer | Prevent delivery when required checks fail |
| nim-memory / harness.knowledge | Retain cited outcomes, episodes and provisional learning |
| nim-cache/context/logCompact | Keep stable context separate and return bounded diagnostics; record actual savings only when measurable |
| Host authorization | Bound account, environment and permitted effects |

The verifier must consume real artifacts or execute actual checks. An agent-generated field such as `verified: true` is not an independent oracle.

## Pilot measures

Start with one engineering app and ten comparable tasks. Keep raw denominators and failures.

- Accepted tasks / attempted tasks, with blocked and ambiguous outcomes separate.
- First-attempt acceptance, time to accepted outcome, and observed spend per accepted task.
- Unsupported success claims caught by readback or re-open checks.
- Applicable prior lessons avoided versus repeated.
- Evidence completeness and instrumentation overhead.

Do not target a high “click success” rate. A failed or stopped attempt can be the correct result when it prevents an unauthorized or unsupported action. Owner selection of a pilot and approval of the draft workflow remain open.
