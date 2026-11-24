# Live Flashloan MCP smoke test for XRP

On November 21, 2026, the connected public server (`flashloan.public.v3`) ran all four operations relevant to native XRP and XRPL-issued RLUSD. XRPL was listed in `networks` and its tools appeared in `operations`, but `chain_capabilities` omitted an XRPL row. The server reported `execution=false`. The registry version was `584d9139d195d77e6ccec80ff68c2d5feb9b7fa25631f5e677b622d9387871e9`.

## Market and holder checks

| Check | Observed result | MCP request ID |
| --- | --- | --- |
| Capabilities | XRPL endpoint and operation names visible. Per-chain XRPL row absent. | `2f411be1-db9c-44c0-8d86-4ab54fb4a663` |
| Discovery | At validated ledger **108,472,093**, returned two AMM edges and two funded-book edges with 171 and 100 usable offers. The proof expired at **09:11:11 UTC**. | `d23e7d9c-3d83-401c-85ca-9bd10363ece2` |
| Holder report | One-way sale of **1,000 XRP** estimated **883.941211 RLUSD** via AMM and **884.346765 RLUSD** via the funded order book. Each venue was quoted independently. | `5885019d-de28-49c2-acc0-08e6256ce256` |
| Route estimate | With 1,000 XRP in hypothetical funding, the simulator sampled **100 XRP** per route. The two modeled round trips lost **0.207102 XRP** and **0.590618 XRP** before network and issuer transfer costs. | `754f00f0-d271-45e8-badf-2507f5f3c1a0` |
| Modified proof | Changing the ledger index inside the proof payload returned `INVALID_PROOF`. | `a87d7a4f-5788-44e3-aba4-c2a84179d370` |

The market snapshot hash was `045258EF50575E53F65273BA570C74493DE0D11B3B1F745B40DDE12DDB97F4F7`. A separate XRPL `amm_info` request at that hash matched the pool, both reserves and the fee of 315 units per 100,000. The holder tool reported unknown network and issuer costs, unchecked account eligibility and null realized LP fees.

The 30-day stress scenario assumed a 20% XRP price decline, 5% XRP-denominated APY and a 50% stablecoin buffer. Modeled USD returns were −20.00% for holding XRP, −19.68% for XRP plus assumed yield, −10.56% for the 50/50 AMM before fees and −10.00% for the buffer. RLUSD was modeled at USD parity.

## Native simulation and receipt verification

| Check | Observed result | MCP request ID |
| --- | --- | --- |
| Account-funded input | Public-account snapshot at ledger 108,472,068. | `a18725c7-2a45-4741-bfdb-f5d97dee4fa5` |
| Unsigned native payment | One-drop XRP `Payment` returned `NATIVE_DRY_RUN` and `tesSUCCESS` at ledger 108,472,077. The tool reported `snapshot_pinned=false`, `applied=false` and `atomicity_proven=false`. | `35d1eda9-b782-458f-8c77-fe9992a160d8` |
| Historical RLUSD payment | Verified exactly **89.460958635 RLUSD** at ledger 108,471,718. An independent `tx` read confirmed the issuer-qualified `meta.delivered_amount` and `tesSUCCESS`. The fixture is a same-account payment. | `09bc863a-9e95-4e34-b2c1-181bed620c3e` |
| Receipt amount mismatch | Adding one unit at the ninth decimal place returned `RECEIPT_MISMATCH`. | `6dd69acc-d0ca-4ba4-b9c2-fd2241f41c4e` |
| Provider catalog | Returned `route_ready=false`. Relay lacked a listing for the tested XRPL RLUSD route and Squid returned HTTP 400 requiring an integrator ID. | `e7433641-f3ad-48d9-9f01-07f59b00e622` |

The receipt verifier established one historical XRPL payment. The test exercised neither a cross-chain fill nor an atomic borrow, swap and repay. All live calls were read-only or unsigned simulations. [Historical XRPL payment](https://livenet.xrpl.org/transactions/667309149698DB929C5DF37DF27537DE88FEE20E18318A842982405FE93AEAC9)

## Integration findings

- Hypothetical discovery takes XRP in whole-XRP decimal units, while the holder report takes integer drops. The first discovery request supplied `1000000000` as a balance and the worker treated it as one billion XRP, yielding no sampled cycles. The corrected request supplied `1000`, while the holder input remained `1000000000` drops.
- Capability responses can understate available tools. The live XRPL smoke test establishes the observed operations and their scope. A per-chain XRPL capability row and explicit unit descriptions would make both contracts easier to consume.
