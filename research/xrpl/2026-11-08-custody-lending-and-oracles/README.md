# Session — XRPL custody, lending and oracle lifecycle

**Date:** 2026-11-08 (Sunday)  
**Topic:** [XRPL](../README.md)  
**Owner:** BD research workspace  
**Methodology:** bounded mechanism passes, fresh mainnet reads, provider-source review, gstack headless and nim evidence/memory verification.

## Takeaways

1. Native price oracles and permissioning were enabled; native vault/lending amendments were disabled in the fresh mainnet capture.
2. Custody authorization, token-issuer powers, borrower obligations and underlying legal claims are different authorities.
3. Current V1_1 design specifies closed-ended lending and cash-basis accounting; the native credit primitive has no automated collateral liquidation.
4. One actual Oracle object and pinned-ledger aggregation demonstrate that trim_threshold does not enforce absolute freshness.
5. Doppler, Xaman/Flare and XRPL EVM illustrate different external execution or custody models rather than proving native lending activation.
6. A later [Laguna account follow-up](08-laguna-identity-and-credit-model.md) resolves @uselaguna as the announced stablecoin fixed-income/credit product; licensing, custody, oracle and native-lending implementation remain unverified.

## Files

| # | File | Covers |
|---|---|---|
| 0 | [00-tldr.md](00-tldr.md) | Custody, lending, and oracles on XRPL |
| 1 | [01-current-state-and-boundaries.md](01-current-state-and-boundaries.md) | Current state and execution boundaries |
| 2 | [02-custody-and-authority.md](02-custody-and-authority.md) | Custody: keys, permissions, balances, and legal claims |
| 3 | [03-native-lending-lifecycle.md](03-native-lending-lifecycle.md) | Native lending: the complete documented lifecycle |
| 4 | [04-oracles-and-live-freshness-example.md](04-oracles-and-live-freshness-example.md) | Native oracles: publication, aggregation and a live failure case |
| 5 | [05-how-the-three-layers-connect.md](05-how-the-three-layers-connect.md) | One complete lifecycle connecting custody, lending and external information |
| 6 | [06-ecosystem-examples-and-risk-map.md](06-ecosystem-examples-and-risk-map.md) | Current ecosystem examples and risk map |
| 7 | [07-sources-method-and-open-questions.md](07-sources-method-and-open-questions.md) | Sources, method and open questions |
| 8 | [08-laguna-identity-and-credit-model.md](08-laguna-identity-and-credit-model.md) | Identified account, dated announcements and implementation boundaries |
| 9 | [feature-snapshot.json](feature-snapshot.json) | Timestamped mainnet feature state |
| 10 | [oracle-freshness-observation.json](oracle-freshness-observation.json) | Decoded historical oracle and freshness counterexample |

Read TLDR → custody/lending/oracles → connected lifecycle → source limitations.

## Source archive

[Immutable source manifest](../../../_ingest/xrpl/2026-11-08-custody-lending-oracles/manifest.json). Sources were acquired headlessly; no transaction was signed or submitted.

## Cross-references

- [Native lending contribution work](../2026-11-07-lending-contribution-pattern/README.md): earlier object/default-field and feature-gating analysis.
- [Chainlink and oracle evolution](../../oracle-protocols/2026-11-07-chainlink-and-oracle-evolution/README.md): broader comparison of oracle and institutional workflow models.

## Open follow-ups

Verify native publisher service commitments, resolve documentation ambiguities against pinned source, and track actual lending activation. For the now-identified Laguna account, verify the legal entity, product terms and actual custody/oracle/lending implementation.

**Locked sentence:** XRPL can enforce authorized state changes, but custody, credit and oracle integrations still need separate evidence for who controls assets, who owes repayment, which facts are trustworthy and fresh, and where execution occurs.
