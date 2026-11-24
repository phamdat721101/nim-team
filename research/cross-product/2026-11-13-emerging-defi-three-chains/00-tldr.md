# Answer: which newer protocols merit attention?

**Checked:** 2026-11-13, approximately 13:00 UTC. **Method:** filter [DefiLlama protocol directory](https://api.llama.fi/protocols) for entries listed since 2026-08-01 on Base, Arbitrum or Robinhood Chain; inspect protocol-owned sites/docs. This is a bounded candidate scan, not a full census. The directory's chain TVL values are estimates and can move quickly.

| Priority | Candidate | Chain signal | Why it is different | Decision |
|---|---|---|---|---|
| 1 | [Fables](https://www.fables.fi/docs) | Robinhood, official site and directory | Uniswap v4 hook DEX with fees varying by stock trading session or crypto volatility; LP fees versus staked token emissions | Prototype read-only pool/hook/fee monitor |
| 2 | [Nami](https://docs.nami.fi/introduction/the-nami-ecosystem) | Base + Robinhood in directory; Base shown in app | V4 CLAMM, cross-chain aggregation, voting and a proposed/self-described credit layer | Verify deployed contracts and feature-by-feature status before integration |
| 3 | [Bitty Vaults](https://bitty.io/) | Base + Arbitrum + Robinhood in directory, but tiny chain TVL | Restricted smart vault; manager/AI can trade and earn within allowlist but cannot withdraw | Read-only policy/permission research; verify each chain's vault address |
| 4 | [PendleLoop](https://app.pendle.finance/trade/loop/) | Directory lists all three; Base has meaningful local share, Robinhood zero in sample | Loops a supplied asset/PT against borrowed debt to amplify yield; high sensitivity to borrow rate and liquidation risk | Base monitoring only until exact per-market chain and liquidity verified |
| 5 | [DAMM Capital](https://dammcap.finance/) | Arbitrum in directory | Risk curator and tokenized fund operator rather than a new lender | Explore research/curation partnership; verify vault mandates and contracts |

**Lower priority:** [Delta Liquidity](../../robinhood/2026-11-13-delta-liquidity-lp-manager-niches/) is a real but quiet Robinhood LP manager; its measured route exposed a pair tax. [Arcus](https://arcus.xyz/) has Robinhood stock trading, but its [Nov 9 incident report](https://arcus.xyz/blog/arcus-incident-report-november-9-2026) describes an accounting bug and $2.23m withdrawn; onboarding needs independent post-fix review. [Camelot V4](https://camelot.exchange/) appears in the directory, while the accessible official app did not identify V4 contracts in this scan.

**Excluded from live shortlist:** [Pangolins](https://pangolins.io/) says “Public preview / not live” despite a Base TVL directory entry; [Nova](https://docs.nova.markets/) describes Hyperliquid market formation rather than an Arbitrum-native venue despite its Arbitrum directory label. Treat both as source conflicts needing resolution, not launch evidence.
