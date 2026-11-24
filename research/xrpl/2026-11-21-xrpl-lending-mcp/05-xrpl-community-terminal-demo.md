# Flashloan MCP on XRPL — terminal walkthrough

[Watch the 76-second MP4](./06-xrpl-flashloan-mcp-demo.mp4) · [Download the terminal replay](./07-xrpl-flashloan-mcp-demo.cast)

This silent walkthrough uses on-screen text to show how an XRPL holder asks for two exit estimates and how a developer verifies an RLUSD receipt. The terminal sequence replays responses captured from the public MCP on **November 21, 2026 at 15:38 UTC**. The prompts and setup commands are instructions for the viewer. The replay sends no requests.

## 1. Connect the public MCP

Run this once in Codex CLI. If `flashloan` already points at the public endpoint, open Codex and paste the prompt.

```sh
codex mcp add flashloan --url https://mcp.overguild.com
codex
```

Other MCP clients can use Streamable HTTP at the same URL. The public MCP needs no wallet or MCP token for these two flows. [Public client setup and Node example](../2026-11-10-builder-tools-and-publication-guide/01-builder-guide.md#3-connect-to-the-public-mcp-without-a-wallet).

If the agent reports that a tool is unavailable, check `codex mcp list` and start a fresh session after connecting the server.

## 2. Paste the holder prompt

```text
Use the public Flashloan MCP to compare exiting 1,000 XRP into RLUSD on XRPL mainnet.
Show the separate AMM and funded order-book estimates.
Model 30 days: XRP -20%, assumed XRP APY 5%, and a portfolio starting with 50% RLUSD.
Include the ledger, proof expiry and unknown costs.
Use hypothetical funding. Keep the session read-only.
```

| Order | MCP operation | What to look for |
| --- | --- | --- |
| 1 | `flashloan_capabilities` | Reports `execution=false`. XRPL is listed under `networks`. Inspect the tool list when `chain_capabilities` omits XRPL. |
| 2 | `xrpl_discover_arbitrage_routes` | Reads XRPL mainnet using native XRP and issuer-qualified RLUSD. Use `"1000"` as the hypothetical XRP balance. The demo also supplied a hypothetical `"2000"` RLUSD balance. |
| 3 | `xrpl_get_holder_report_v1` | Passes the complete fresh `xrpl_routes` envelope unchanged. Use `xrp_amount_drops: "1000000000"` to quote 1,000 XRP. |

The capture returned `ESTIMATE_ONLY` at validated ledger **108,478,068**. The proof had an expiry of **15:48:36 UTC**. The venues were priced independently.

| Output for 1,000 XRP | Recorded value |
| --- | ---: |
| AMM exit | 919.197594 RLUSD |
| Funded order-book exit | 920.842013 RLUSD |
| 30-day hold scenario | −20.00% |
| 30-day XRP hold with assumed yield | −19.68% |
| 30-day 50/50 AMM scenario before fees | −10.56% |
| 30-day portfolio with 50% RLUSD at start | −10.00% |

The report leaves network fees, issuer transfer costs and wallet eligibility unknown. The 5% APY is a scenario assumption. Use a new discovery call for a current estimate.

## 3. Paste the historical receipt prompt

```text
Use public Flashloan MCP flashloan_rlusd_devtools_v1 with action verify_xrpl_payment.
Use this historical XRPL mainnet fixture.
tx_hash: 667309149698DB929C5DF37DF27537DE88FEE20E18318A842982405FE93AEAC9
payer: rDa1rMpo4VeWZJwZqVP7792aByrrqkxSFN
recipient: rDa1rMpo4VeWZJwZqVP7792aByrrqkxSFN
amount: 89.460958635
The fixture has no destination tag. Report validated ledger, exact issuer-qualified
delivered amount and scope. Repeat with expected amount 89.460958636 and show the
mismatch. Keep the session read-only.
```

The first call verified **89.460958635 RLUSD** at validated ledger **108,471,718**, with scope `xrpl_payment_only`. The second returned `RECEIPT_MISMATCH`. This is a historical same-account `Payment`. A real merchant or lender binds the expected payment terms to its own invoice. A native `LoanPay` has a separate authenticated Finance workflow. [Historical transaction](https://livenet.xrpl.org/transactions/667309149698DB929C5DF37DF27537DE88FEE20E18318A842982405FE93AEAC9) · [Lending retest](./04-hosted-agent-retest.md#lending-readiness).

## Share or replay

Suggested caption

> How to use Flashloan MCP on XRPL. Paste a prompt, compare XRP/RLUSD exit estimates from two venues, and verify what a historical RLUSD payment actually delivered. Read-only terminal replay of live responses captured November 21, 2026.

```sh
asciinema play 07-xrpl-flashloan-mcp-demo.cast
```

| Time | On screen |
| --- | --- |
| 0:00–0:10 | Connect the MCP in Codex CLI |
| 0:10–0:25 | Paste the holder prompt |
| 0:25–0:38 | Follow capabilities, discovery and holder report calls |
| 0:38–0:52 | Read estimates, scenario outputs and unknown costs |
| 0:52–1:06 | Verify the historical RLUSD payment and test a mismatch |
| 1:06–1:16 | See where public tools and the lending workflow fit |

## Capture evidence

The Streamable HTTP adapter called the public endpoint directly. A separate `xrplcluster.com` read of `amm_info` matched the AMM's reserves and fee at validated ledger `108478068`, hash `8908069F5F864A0A5DB94F170F00A0461F28DF62C02CB63B4D2387E1FBE8E20B`. A separate `tx` read matched `tesSUCCESS` and the exact issuer-qualified `delivered_amount`. All five tool calls were read-only.

| Operation | MCP request ID |
| --- | --- |
| Capabilities | `a31503b0-ec0c-4167-b442-c8d9f9229ef3` |
| Market discovery | `9d1a2dc1-f0b8-42fc-a52f-e818b3c72725` |
| Holder report | `f4dab8f9-8a32-4602-8329-fc1afb50c426` |
| Receipt match | `c3cad343-40db-44f1-aba4-e73dce4196d3` |
| Receipt mismatch | `8a8ee287-2994-4cc7-80a6-e504811bcfcb` |
