# Arbitrum tech stack and use cases

| Layer | Verified state | Use case and constraint |
|---|---|---|
| Nitro / ArbOS | ArbOS 61 live on One/Nova; public RPC reports recent Nitro build [A1, A4](./02-evidence-ledger.md) | EVM execution and standard confirmed logs; derive fees from RPC near send time |
| Priority delivery | Fast Feed paid/authenticated; 125 ms PGA rounds in 250 ms blocks [A2](./02-evidence-ledger.md) | Early event detection, then canonical confirmation; do not act as if feed is mempool or final state |
| Stylus | New and expired activations paused on One/Nova [A3](./02-evidence-ledger.md) | Existing active contracts and Solidity/EVM remain usable; new Rust/WASM deployments require status recheck |

**Trending use cases supported by these sources:** keeper/event monitoring, confirmation-aware agent tools, and EVM lending position observation. A private latency-sensitive strategy is only a hypothesis until feed credentials, data quality, fee bidding, and post-fee profitability are measured. No observed onchain opportunity is claimed here.
