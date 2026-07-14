# 04 — Agentic AI on XRPL

## XRPL AI Starter Kit (launched June 10, 2026)

**Phase 1 components:**
1. **XRPL Docs MCP Server** — AI agents can query XRPL documentation via MCP
2. **XRPL Agent Wallet Skill** — create wallets, check balances, manage keys
3. **XRPL Payment Skill** — send XRP + RLUSD payments autonomously
4. **2 new xrpl.org docs pages** — `/docs/agents/agentic-transactions` section now LIVE
5. **x402 protocol support** — HTTP-native payment standard for machine-to-machine

**x402 on XRPL**: Built through a contribution from t54. XRPL is now a supported chain in the x402 protocol. AI agents can pay for API calls, model inference, and compute using XRP or RLUSD from Day 1.

**XRPL advantages for agentic payments:**
- 3–5 second finality
- Predictable, sub-cent fees
- Built-in escrow, multi-signing, trust lines (spending controls for agents)
- Native cross-currency payment (auto-convert at protocol level)

## t54.ai — the direct partnership target

| | |
|---|---|
| **Funding** | $5M seed (Feb 2026) |
| **Strategic investor** | Ripple |
| **Other investors** | Anagram + PL Capital + Franklin Templeton |
| **Products** | RLUSD Skills · RLUSD CLI · XRPL x402 Facilitator |
| **Live endpoint** | `xrpl-x402.t54.ai` (verifies + settles presigned payment txs) |
| **Thesis** | Agent Commerce — AI agents accept tasks, execute, receive payment on-chain |
| **Docs** | `docs.t54.ai/docs/xrpl/overview` |

**Why t54 is our #1 target:**
- They built the XRPL x402 Facilitator — the infrastructure our adapter already talks to
- They need **SDK distribution** (their tools are infra, not end-user SDKs)
- We need **facilitator integration** (our adapter sends payments; their facilitator verifies them)
- Complementary, not competitive: t54 = facilitator layer; n-payment = consumer SDK layer
- Same investor graph intersection (Franklin Templeton backs both t54 and XRPZ ETF)

## Mastercard Agent Pay for Machines (AP4M)

| | |
|---|---|
| **Launched** | June 10, 2026 |
| **Partners** | 30+ companies (Ripple named as launch partner) |
| **XRPL role** | Settlement option for autonomous agent-to-agent payments |
| **RLUSD role** | Settlement asset for micro-payments (fractions of a cent) |
| **Thesis** | "Autonomous transactions that require speed, controls, permissioning, and reliable settlement" |

**Market validation**: Mastercard endorsing agent-to-agent payments on XRPL validates our entire product thesis at the largest scale possible. Every n-payment `fetchWithPayment()` call on XRPL is now operating in a Mastercard-endorsed vertical.

## Competitive landscape (agentic SDKs on XRPL)

| SDK / Tool | x402 | RLUSD | AMM | Vault | Treasury | MCP | Status |
|---|---|---|---|---|---|---|---|
| **n-payment (us)** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (23 tools) | Production |
| **XRPL AI Starter Kit** | ✅ | ✅ | ✗ | ✗ | ✗ | ✅ (1 server) | Phase 1 |
| **t54 RLUSD Skills** | ✅ | ✅ | ✗ | ✗ | ✗ | ✗ | Production |
| **Coinbase x402** | ✅ | USDC only | ✗ | ✗ | ✗ | ✗ | Base only |

**We are the ONLY third-party SDK with production XRPL x402 + RLUSD + AMM + Vault + Treasury support.**

## Action items from this analysis

1. **DM t54.ai** — propose n-payment as compatible SDK distribution partner for XRPL x402 Facilitator
2. **Register n-payment as XRPL x402 facilitator** — or at minimum, document compatibility
3. **Submit PR to XRPL AI Starter Kit** — add n-payment as "compatible SDK" in their documentation
4. **Apply to XRPL Commons Fall 2026 Residency** — deadline approaching
5. **Reference AP4M in Wave 9 grant application** — validates market at Mastercard scale
