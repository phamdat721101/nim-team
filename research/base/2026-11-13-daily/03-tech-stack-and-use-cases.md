# Base tech stack and use cases

| Layer | Verified current state | Product implication |
|---|---|---|
| Execution | Denim live; native 200 ms canonical blocks and millisecond timestamps [B1](./02-evidence-ledger.md) | Subscribe to canonical heads/logs; backpressure and reorg-safe cursor; measure actual confirmation latency |
| Earn | Base Earn API developer preview; unsigned transaction construction; Upshift early access; other providers coming soon [B3](./02-evidence-ledger.md) | Read-only provider discovery first; signer, simulation, withdrawal semantics, and provider availability before execution |
| Tokenized assets | Public read-only Coinbase tokenized stock reference data; eligibility and price staleness [B4](./02-evidence-ledger.md) | Show source time and market-hours status; never present reference price as executable spread |
| Future transaction abstraction | Everest/EIP-8430 still planning [B5](./02-evidence-ledger.md) | Keep native batching/sponsorship ideas provisional |

**Trending use cases supported by this source set:** fast event observation, agent-facing yield discovery, tokenized equity reference data. A candidate is an agent tool that answers “what is available here now?” with a status enum (`live`, `preview`, `early_access`, `planned`) and evidence timestamp. Transaction building is a later, separately tested increment. No live arbitrage or revenue thesis follows from these docs alone.
