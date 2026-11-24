# XRPL lending services in Flashloan MCP

2026-11-21. The connected public Flashloan MCP provides XRPL market evidence, unsigned payment previews and RLUSD receipt verification. The local HyperMove checkout also has feature-gated, authenticated `LoanPay` preview and receipt tools, verified with fixtures. The sampled mainnet node reported the lending amendments disabled. Earlier devnet RPC reads returned an enabled protocol and a linked Vault, LoanBroker and Loan at one validated ledger.

- Use the public market and receipt tools for mainnet treasury workflows. The next lending milestone is an authenticated devnet deployment test through tool discovery, unsigned preview and receipt verification.
- Use the current n-payment vault decoder as a reference for exact accounting. A linked devnet position had 10,000 issued USD in total vault assets and 10,000 outstanding principal, while available cash was omitted under the ledger format's zero-default convention.
- Prioritize a repayment copilot that reads the due installment, simulates one unsigned `LoanPay`, and reconciles actual payment only from a validated receipt. The late-payment and regular-payment probes produced different outcomes for the same loan.

| File | Contents |
| --- | --- |
| [00-tldr.md](./00-tldr.md) | Product decision and engineering sequence |
| [01-live-evidence.md](./01-live-evidence.md) | Hosted surface, amendment checks, pinned credit objects, and dry-run results |
| [02-implementation-and-agent-workflows.md](./02-implementation-and-agent-workflows.md) | Tool contracts, agent actions, and release tests |
| [03-live-evidence.json](./03-live-evidence.json) | Compact replay inputs, selected live responses, and raw capture fingerprints |
| [04-hosted-agent-retest.md](./04-hosted-agent-retest.md) | Latest hosted tool results, local Finance test results and end-user workflow boundaries |
| [05-xrpl-community-terminal-demo.md](./05-xrpl-community-terminal-demo.md) | Community walkthrough, copyable prompts, output and video |

Cross-references [Hosted XRP smoke test](../2026-11-21-xrp-drawdown-and-passive-yield/07-live-mcp-smoke-test.md) · [Earlier vault statement proposal](../2026-11-13-daily-lending-contributions/08-vault-statement-spec.md) · [Lending lifecycle](../2026-11-08-custody-lending-and-oracles/03-native-lending-lifecycle.md).

**Locked sentence.** Extend the existing Flashloan MCP Finance surface with verified native credit reads, unsigned repayment previews, and validated receipt verification that existing XRPL agents can call.
