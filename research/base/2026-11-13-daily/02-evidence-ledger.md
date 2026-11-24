# Base evidence ledger

| ID | Source and observation | Status | Limit |
|---|---|---|---|
| B1 | [Denim overview](https://docs.base.org/upgrades/denim/overview): Sepolia live Oct 21, mainnet live Nov 5, native 200 ms blocks, BaseTime and millisecond timestamps | Official documentation, checked 2026-11-13 | Design target, not guaranteed end-to-end settlement time |
| B2 | `https://mainnet.base.org` read-only `eth_chainId`, `eth_blockNumber`, `eth_getBlockByNumber`: chain 8453, head 56,913,888 at 12:32:33 UTC; base fee 5,000,000 wei; 50 blocks/10 s | Live RPC sample | One endpoint/window; fee changes; no transaction sent |
| B3 | [Base Earn overview](https://docs.base.org/sdks/base-earn/overview): developer preview; Upshift early access; Morpho Earn/Borrow and Aave v4 coming soon | Official documentation | API documentation does not prove public availability or market liquidity |
| B4 | [Tokenized Stocks overview](https://docs.base.org/sdks/tokenized-stocks/overview): public read-only API, eligibility outside US, `balanceOfUI`, stale reference prices outside hours | Official documentation | No executable quote, position, or custody evidence |
| B5 | [Everest overview](https://docs.base.org/upgrades/everest/overview): EIP-8430 features; Sepolia/mainnet planning TBD | Official roadmap | Do not mark live |
| B6 | [Product mirror](../../../_brain/product-state.md): eight present, five missing of 13 listed products | Local workspace snapshot | Presence does not establish Base integration |

**Inference, provisional:** A capability registry can reduce incorrect user claims across Earn and tokenized stocks. The source set supports a prototype, not adoption or monetization.
