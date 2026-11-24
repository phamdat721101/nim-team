# Artifact 01: Resolution Telemetry & On-Chain Redemption Transaction

## Executive Summary
This document provides cryptographic proof of the contract resolution on Limitless Exchange and the on-chain CTF payout redemption executed on Base L2.

---

## 1. Oracle Resolution Telemetry

- **Contract Slug:** `eth-up-or-down-15-min-1793983500`
- **Resolution Source:** Chainlink ETH/USD 60-second TWAP Price to Beat
- **Settlement Timestamp:** `2026-11-06T17:00:00.000Z`
- **Market Status:** `RESOLVED`
- **Winning Outcome Index:** `0` (`YES / UP`)
- **Payout Numerator 0 (YES):** `1`
- **Payout Numerator 1 (NO):** `0`
- **Payout Denominator:** `1`

The payout vector $(1, 0)$ proves that every YES outcome token is redeemable for exactly $1.000000$ of collateral USDC, while NO outcome tokens expire worthless ($0.00).

---

## 2. On-Chain Redemption Transaction Details

The outcome tokens held in the operator wallet (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`) were redeemed against the Gnosis Conditional Tokens Framework contract:

| Parameter | Value |
| :--- | :--- |
| **Network** | Base L2 (Chain ID `8453`) |
| **Contract** | `0xC9c98965297Bc527861c898329Ee280632B76e18` (Conditional Tokens) |
| **Transaction Hash** | [`0x2a25e089825e6c62d2387e4fa7392f5a160a6de85e1081cf264e54d3968a3aa7`](https://basescan.org/tx/0x2a25e089825e6c62d2387e4fa7392f5a160a6de85e1081cf264e54d3968a3aa7) |
| **Block Number** | `53971264` |
| **Gas Used** | `45,712` (~$0.0007 Base gas fee) |
| **Tokens Burnt** | `255,869 YES outcome tokens` |
| **Collateral Credited** | `255,869 base units` (**`0.255869 USDC`**) |
