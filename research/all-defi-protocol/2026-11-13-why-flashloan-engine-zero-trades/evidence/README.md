# Evidence — why zero trades (2026-11-13)

| File | Contents |
|---|---|
| `morpho-positions-below.json` | Morpho API: positions with HF < 1 on Base/Arbitrum/Robinhood (506; mostly $0-collateral broken markets) |
| `morpho-positions-watched.json` | Morpho API: HF 1.00–1.08 band incl. Robinhood (4,886 at query time; the daemon's own Base+Arbitrum universe was 4,737) |
| `lastsend.mts` | Binary search of the operator's last-send block via archive `eth_getTransactionCount` |
| `lasttx.mts` | Decodes the last Base operator tx (a contract deployment) |
