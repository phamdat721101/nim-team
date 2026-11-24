# Prompt Upgrade — 2026-10-25 (none → v1.00 bootstrap → v1.01)

## Why a bootstrap

`research/aave/` had 3 deep-dive sessions (all 2026-10-23) but **no `00-daily-research-prompt.md`**, unlike sibling topics (`arbitrum`, `base`, `pendle`, `veda`, `xrpl`, `clearpool-cicada`). The daily-research request referenced "the prompt in the aave folder," so v1.00 was derived from:
- the Arbitrum v1.03 prompt structure (context → invariant rules → preflight → surfaces → report format → F2 score),
- this topic's working hypotheses in [`../README.md`](../README.md), and
- the Oct 23 sessions' verified facts (MCP "prepare, don't sign"; V3 vs V4 liquidity model; the 5 bps flashloan premium).

v1.00 carried Rules #01 (V3/V4 scope) and #02 (prepare-don't-sign). Today's AutoResearch then justified two more rules, making **v1.01** the shipped version in [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md).

## New rules in v1.01

### Rule #03 (Core-vs-Periphery Incident Classification): NEW
**Trigger case:** Oct 1, 2026 FlashLoopAdapter exploit. Headlines said "Aave v3 exploit," but the bug was a third-party module that accepted a forged Safe (`isModuleEnabled` always true) plus caller-chosen router/calldata. Aave core was unaffected. Without the rule, a briefing could either (a) overstate core risk or (b) dismiss a bug class our own flashloan executors share. This session applied the rule: rollover-skill `PortableMultiSplitFlashExecutor` passed. Three other executors remain unchecked.

### Rule #04 (Governance-Stage Evidence Tier): NEW
**Trigger case:** In this session's search window, SPCXc (ARFC, LlamaRisk-reviewed), USAT on Avalanche (Direct-to-AIP, no risk params yet), Babylon BTC Spoke (hardening), and the Custodied Collateral hub (ARFC) all read as "Aave adds X" in aggregator headlines. Only the changelog or an executed AIP counts as live.

### Rule #01 refinement: `notServed` flag
The live `get_chains` response distinguishes served chains from registered ones (`"notServed": true`). Treat the latter as **registered, not live**. The trigger is OP Mainnet appearing in the V4 list as notServed today.

## New canonical surfaces (vs. v1.00)
- `aave.com/docs/resources/changelog`, the live-evidence anchor (Rule #04)
- Aave Labs monthly "AL Development Update" thread on governance.aave.com (the Sept 2026 edition carried most of today's primary facts)
- `mcp.aave.com` `tools/list` + `get_chains` as a **daily live probe**: tool count and V4 chain set
- MetaMask Agent Wallet docs, the first wallet-side integrator of the Aave MCP
- Security feeds filtered for "Aave" (Rule #03)

## New metrics
- `mcp.aave.com` tool count: baseline **53** (2026-10-25)
- V3 chains / V4 served / V4 notServed: baseline **21 / 4 / 1 (OP Mainnet)**
- V4 Equities Hub deposits: baseline ~$10.1M (secondary)
- sGHO Aave Savings Rate: baseline 4.50% APR

## Live probe recipe (for the next session)
```bash
H='-H Content-Type:application/json'; A='Accept: application/json, text/event-stream'
curl -s -D h.txt $H -H "$A" https://mcp.aave.com -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"bd-team","version":"0.1"}}}' >/dev/null
SID=$(grep -i '^mcp-session-id:' h.txt | awk '{print $2}' | tr -d '\r')   # NOTE: anchor with ^ — the CORS expose-headers line also contains "Mcp-Session-Id"
curl -s $H -H "$A" -H "mcp-session-id: $SID" https://mcp.aave.com -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
curl -s $H -H "$A" -H "mcp-session-id: $SID" https://mcp.aave.com -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_chains","arguments":{}}}'
```

## Adoption plan
- Next Aave daily (Mon-Wed-Fri cadence, or the next Sun catch-up) runs v1.01 as written.
- Rule #03's open item (3 unchecked executors) carries forward until closed.
- Rule #01's OP Mainnet `notServed` watch escalates to 🟡 Important the session it flips to served.
