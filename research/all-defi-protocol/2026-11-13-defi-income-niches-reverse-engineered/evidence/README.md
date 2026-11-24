# Evidence — DeFi income niches (2026-11-13)

| Path | Contents |
|---|---|
| `bytecode/*.hex` | Runtime bytecode (eth_getCode, latest) of 9 winner contracts plus the Arbitrum proxy and its implementation `0x6e18…9991`. Names match [01](../01-reverse-engineered-winning-bots.md) |
| `bytecode/selectors.json` | Selectors per contract and the names resolved through the OpenChain signature DB (216 unique, 150 named) |
| `scripts/extract_sels.py` | Dispatcher selector extraction plus lookup. Run it from the bytecode folder with `python3 -I` |
| `scripts/preliq.mts` | `PreLiquidate` event scan (Robinhood about 50 min, Arbitrum 1 h; Base RPC failed) |
