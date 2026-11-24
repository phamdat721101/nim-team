# XRP holder drawdown and passive yield research

**Date** 2026-11-21. **Decision** Build and propose an issuer-bound, read-only XRP scenario and liquidity report for wallet developers. Preserve XRP units, USD return, fees and hedge payouts as separate values.

- The daily reference series ended **33.39% lower** over 30 days. A hypothetical 4% XRP-denominated APY would have improved that result to **−33.17%** before fees. Native XRPL AMM fees can accrue during a decline, while the LP position still carries XRP exposure.
- The sampled XRP/RLUSD AMM and funded book supported native route estimates. Both sampled 1,000 XRP round trips lost more than 4 XRP before network and issuer costs.
- Flare staking, lending and term products add XRP-linked yield and additional risk. An XRP put is the distinct option with a payoff that rises as XRP falls below its strike.
- Flashloan MCP supplies evidence for a plan. The proposed skill extension would carry that evidence into a holder report. Local schema validation passed. The full installed runtime was blocked by a missing dependency.
- A later live smoke test verified the hosted holder report, route discovery, unsigned payment simulation and historical RLUSD receipt verification. The public capability matrix still omits an XRPL row.

| File | Contents |
| --- | --- |
| [00-tldr.md](./00-tldr.md) | Findings and decision |
| [01-market-and-strategies.md](./01-market-and-strategies.md) | Native XRPL, FXRP products, exit liquidity and hedge evidence |
| [02-drawdown-model.md](./02-drawdown-model.md) | 30-day replay, stress table and quoted option example |
| [03-mcp-and-contribution-spec.md](./03-mcp-and-contribution-spec.md) | Existing interfaces, product spec and upstream contribution plan |
| [04-evidence-and-handoff.md](./04-evidence-and-handoff.md) | Observations, acquisition limits and provisional learning |
| [05-replay-input.json](./05-replay-input.json) | Portable, unsigned evidence fixture |
| [06-replay.py](./06-replay.py) | Offline reproduction using Python 3.9 or newer |
| [07-live-mcp-smoke-test.md](./07-live-mcp-smoke-test.md) | Hosted XRP tool checks and deployment gaps |

**Cross-references** [November 21 network state](../2026-11-21-daily/README.md) · [Prior RLUSD liquidity](../2026-11-19-rlusd-state-utility-and-liquidity/README.md) · [Contribution landscape](../2026-11-19-github-and-technical-contributions/README.md) · [Finance MCP Flare rates](../../flare/2026-11-10-xrp-rates-via-finance-mcp/README.md).

**Locked sentence.** The first XRPL contribution is a replayable yield and drawdown report that shows native XRP exposure, real exit depth and separately funded protection before a holder commits capital.
