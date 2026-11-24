# 02 — Delta, reverse-engineered

**Method:** fetched `deltaliquidity.app/pools` plus its 40 Next.js chunks with curl (static, no JavaScript executed) and extracted `NEXT_PUBLIC_*` addresses and API paths ([bundle-extract.json](./evidence/bundle-extract.json)). Then dumped each contract's bytecode and decoded its function selectors ([bytecode/](./evidence/bytecode/)). REA's web-bundle tool needs a live Chrome debugging session, so the same analysis was done statically.

## Robinhood deployment (from the app bundle)
| Role | Address |
|---|---|
| Ladder managers v1–v9 | v9 `0x83551a23…1ce4`, v8 `0xbcb96b15…d5fb`, v7 `0x56bf0f5b…836c` … v1 `0x64680254…7fed4` |
| Range-order (limit-order) manager | `0x24f4a033…f7f7` |
| Position builder | `0x6235cf6b…d700` |
| Vault factory / farm factory | `0x68edc494…153c` / `0x2bda3feb…10d1` |
| Zap v3 | `0xc0b8ec75…2294` |
| Oracle v3 (TWAP) | `0xa26cb1b0…d62c` |
| Claimer factory | `0xff233401…134b` |
| PONS locker | `0x736d7669…7f35` |
| Uniswap: v3 factory, positions, v4 PoolManager, PositionManager, StateView | `0x1f7d7550…`, `0x73991a25…`, `0x8366a39c…`, `0x58daec31…`, `0xf3334192…` |
| App API paths | `/api/v1`, `/api/farms/topology`, `/api/rwa-tokens` (works), `/api/swap/{uniswap,0x,1inch}`, `/api/referral` |

## Permissionless functions, and whether they pay the caller
| Function | Public? | Pays the caller? | Evidence |
|---|---|---|---|
| Range-order `settle(orderId, rungs)` | **Yes** (dummy-caller `eth_call` succeeds, ~304–359k gas) | **No**: proceeds go to the order owner (`0xd80b…`), the 1% fee stays in the manager | [`sim135.json`](./evidence/sim135.json) |
| Vault `harvest()` (21 vaults) | **Yes** (status 1 from dummy on all 21) | **No**: 0 transfers to the caller | [`vaults.json`](./evidence/vaults.json) |
| Oracle `update(address)` | Yes (by interface) | No reward function seen | selectors |
| Claimer `claim()` | Yes (by interface) | Routes fees to splitter/locker; no caller reward seen | selectors |
| Ladder batch ops (`collect/close/decrease…Batch`) | Owner or `keeper` role (`setKeeper`) | — | selectors |

**Why it matters:** Delta has no keeper bounty to earn. Its maintenance calls are public goods. A filled limit order that nobody settles can un-fill if price returns. That's a service gap, but not one Delta pays for.
