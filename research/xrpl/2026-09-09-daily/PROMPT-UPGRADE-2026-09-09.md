# Prompt Upgrade — v4.49 → v4.50

**Status:** Live for future XRPL research sessions.  
**Change:** add one calibration rule and two canonical surfaces.

## Rule #65 — Standards-to-Activation Evidence Gate

1. A standards pull request, merged specification, server release, or documentation page is a **build-watch** signal, not proof that an amendment is enabled.
2. Before saying an XRPL feature is live, record an independently rendered amendment status or a directly queried ledger result, the check time, and the server/network context.
3. If a metric source is bot-protected or a dynamic status page fails to render, label the metric **unverified**. Do not carry forward an old percentage as current fact.
4. Map unactivated standards only to feature flags, schemas, tests, and developer education. Production settlement may proceed only for already-supported transaction types.

## Surfaces added

- [XRPL Standards pull requests](https://github.com/XRPLF/XRPL-Standards/pulls): review active XLS implementation changes.
- [MCP releases](https://github.com/modelcontextprotocol/modelcontextprotocol/releases): verify agent-tool transport/version compatibility.

## Mandatory query added

For every lending, sponsorship, MPT, or WASM claim: “What primary evidence distinguishes specification activity, server support, validator voting, and mainnet enablement?”

## Why this upgrade

The September 9 sweep found valuable XL-66/XLS-102 development work but no safely rendered live validator tally. This rule preserves the useful build signal while preventing activation overclaim.
