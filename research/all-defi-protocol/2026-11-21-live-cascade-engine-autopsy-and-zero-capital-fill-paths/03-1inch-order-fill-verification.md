# 03 — How a 1inch order can actually be filled (verified)

**Question:** can we fill 1inch orders with zero capital, and who is allowed to?
**Method:** I read the source of 1inch Limit Order Protocol v4 (`OrderMixin.sol`, `MakerTraitsLib.sol`) and limit-order-settlement (`SimpleSettlement.sol`, `FeeTaker.sol`). I then decoded every `OrderFilled` on LOP v4 `0x111111125421cA6dc452d289314280a0f8842a65` over about 1 h at 04:00Z Nov 21: Base 18,000 blocks, Arbitrum 14,400, Ethereum 300. Scripts and raw data are in `evidence/1inch/`. This extends [02 §4 row 4](02-zero-capital-fill-paths-without-a-public-slot.md), which was unverified.

## 1. Zero capital: confirmed in code

`OrderMixin._fill` runs these steps in order:

1. Validate the extension, then `isAllowedSender(msg.sender)`, expiry and predicate.
2. The maker's `preInteraction` hook, if the order has one.
3. **Maker → taker transfer** of `makingAmount` to `target`.
4. **`ITakerInteraction(interaction).takerInteraction(...)`**: the taker's own callback, which already holds the maker's tokens.
5. **Taker → maker pull** of `takingAmount` from `msg.sender`.
6. `postInteraction`: Fusion fees, whitelist and access-token check.
7. Emit `OrderFilled`.

The filler receives the maker's asset before paying. Inside `takerInteraction` it can swap on a DEX and approve LOP. This is the same shape as UniswapX's `reactorCallback`. No flashloan and no inventory are needed, only gas float.

## 2. Who may fill: three order classes, measured

Decoded fills in the 1 h window (an order counts each time it is filled):

| Class | How it's gated (code) | Base | Arb | Eth |
|---|---|---|---|---|
| **Fusion** (`postInteraction` → `SimpleSettlement 0x2ad5004c…1ef5` / `FeeTaker 0xc0dfdb9e…e05e`) | Whitelist with **time slots**. After the last slot, **any holder of the Resolver Access Token** may fill (`FeeTaker.sol:176`: `if (!isWhitelisted && _ACCESS_TOKEN.balanceOf(taker) == 0) revert`) | 24 | 11 | 47 |
| **Private / RFQ** (`allowedSender` ≠ 0, low 80 bits of makerTraits) | Only that sender. Most common: **CoW settlement `0x9008d19f`** (28 on Base) and an unresolved `…2d60852f9acd2fafca11` | 60 | 0 | 53 |
| **Plain public** (`allowedSender = 0`, no fee extension) | **Nobody.** Fully permissionless | 0 | 0 | 13 (all from one Safe 1.4.1 maker `0xb7131fc8`, ERC-1271 contract orders) |

Undecoded fills (resolvers with custom calldata) are 39/118 on Base, 35/46 on Arbitrum and 35/138 on Ethereum. Shares above are for the decoded set only.

## 3. The Fusion access-token path is the "public slot" UniswapX lacks

The gate is the **Resolver Access Token** (`0xacce5500…c507` and `0xacce5500…cc4a`, the same addresses on all three chains). Verified source: `KycNFT.sol`.
- **Minting** is `onlyOwner`, or done with an owner signature. **Transfers** are `onlyOwner` or need an owner signature. There is one per address (`OnlyOneNFTPerAddress`). It cannot be bought on a market; you get it from 1inch after KYC.

How often fills land *outside* the order's whitelist: I checked whether `tx.to`'s masked address appears in the order's `postInteraction` whitelist bytes.

| | Base | Arb | Eth |
|---|---|---|---|
| Fusion fills by a taker **not** in that order's whitelist | 16 / 23 | 5 / 11 | 36 / 44 |
| Those takers holding the RES NFT | all except one case where `tx.to` is the Uniswap v4 PoolManager (taker is a nested contract; heuristic miss) | all | 20 of 21 distinct takers |
| Distinct NFT-holding takers seen | 4 | 3 | 20+ |

So about 70% of decoded Fusion fills went through the KYC-NFT path, not a whitelist slot. At least 20 independent resolver contracts held the NFT on Ethereum. The NFT is issued widely, and the competition is a speed race among holders after the slots expire.

Caveat: "taker = `tx.to`" is a heuristic. The NFT balances corroborate it, but a fill routed through a nested contract would be misclassified.

## 4. How we would fill, step by step

| Step | What | Status |
|---|---|---|
| 1 | Free **1inch Dev Portal API key**. Both the Fusion active-orders and orderbook endpoints return `401 Unauthorized` without one | needed for discovery; owner signs up |
| 2 | `OneInchTaker` contract: calls `fillOrderArgs` / `fillContractOrderArgs` with `target = self` and `interaction = self + swapData`; implements `takerInteraction` (DEX swap maker→taker asset, approve LOP); keeps the remainder | reuses the UniswapX callback swap logic |
| 3a | **Plain public orders**: no permission; fill today | small (13/h on Eth from one maker, ≥6 rival takers, 0 on Base/Arb) |
| 3b | **Fusion**: apply for the **Resolver Access Token (KYC)**, then fill after the whitelist slots, paying the resolver fee | the scalable path; about 70% of observed Fusion fills used it |
| 3c | Private RFQ orders | out of reach (locked to CoW settlement or specific senders) |

## 5. Verdict

- **Mechanism:** verified. A 1inch fill is zero-capital through `takerInteraction`, exactly like UniswapX.
- **Access:** the difference from UniswapX is real. UniswapX's exclusive RFQ slot needs Uniswap onboarding. 1inch Fusion's post-whitelist window is open to **any KYC'd access-token holder**, and that path carried about 70% of decoded Fusion fills today.
- **Not yet measured:** dollar volume and edge per fill. Measuring them needs the API key, in shadow mode, before building.

## Next steps (owner approval)

1. Owner creates a 1inch Dev Portal key; run a 24 h shadow log of Fusion and public orders: auction price vs live DEX quote at each slot's expiry.
2. If the edge is positive: apply for the Resolver Access Token (KYC, under the owner's identity; a communications/legal decision).
3. Build `OneInchTaker` (`takerInteraction` swap) on a fork; prove it on one plain public Ethereum order first.
