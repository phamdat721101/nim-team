# Limitless Protocol Contracts & Allowance Audit

## 1. Verified Protocol Contracts on Base (Chain ID 8453)

Analysis of `@limitless-exchange/sdk` and on-chain bytecode inspection verified the core protocol smart contracts on Base:

```mermaid
flowchart LR
    A["Operator Wallet<br/>0xc75aAeBD..."] -->|USDC Approval| B["CTF Exchange V3<br/>0x05c748E2...<br/>(Bytecode: 34,358 bytes)"]
    B <-->|Mints / Trades| C["Gnosis CTF Contract<br/>0xC9c98965...<br/>(ERC-1155 Binary Positions)"]
    B <-->|Deducts Fee| D["Fee Module (Collateral)<br/>0x7B6ffe5b..."]
    B <-->|Collateral Custody| E["Circle Native USDC<br/>0x833589fC..."]
```

```
+-------------------------------------------------------------------------------------------------+
|                                 LIMITLESS BASE PROTOCOL CONTRACTS                               |
+---------------------------------+----------------------------------------------+----------------+
| Contract Role                   | On-Chain Address                             | Standard       |
+---------------------------------+----------------------------------------------+----------------+
| CTF Exchange (Spender / Relayer)| 0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5  | Custom V3 CLOB |
| Conditional Tokens (CTF)        | 0xC9c98965297Bc527861c898329Ee280632B76e18  | ERC-1155       |
| Fee Module (Collateral Venue)   | 0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565  | Fee Collector  |
| Collateral Token (Native USDC)  | 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913  | ERC-20 (6 dec) |
+---------------------------------+----------------------------------------------+----------------+
```

---

## 2. On-Chain Allowance Audit

Before any off-chain order matched by the Limitless matching engine can settle on-chain, `CTFExchange.sol` must have authorization to transfer USDC from the operator wallet via `transferFrom()`.

```typescript
// On-chain allowance query via ethers.Contract
const currentAllowance = await usdcContract.allowance(
  '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a', // Operator
  '0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5'  // CTF Exchange
);
// Returns: 0n (0.00 USDC)
```

**Status:** The current allowance is **0.00 USDC**. This blocks any trade from executing until an approval transaction is submitted to the Base network.

---

## 3. Unsigned Approval Transaction Envelope

In accordance with the Prepare-Don't-Sign rule, the exact unsigned EIP-1559 transaction envelope was constructed to authorize **10.00 USDC** (`10,000,000` raw units) to cover the current $0.50 trade and future compounding steps:

```json
{
  "chainId": 8453,
  "to": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  "from": "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a",
  "data": "0x095ea7b300000000000000000000000005c748e2f4dcde0ec9fa8ddc40de6b867f923fa50000000000000000000000000000000000000000000000000000000000989680",
  "value": "0x0",
  "maxFeePerGas": "11000000",
  "maxPriorityFeePerGas": "1000000",
  "estimatedGas": "45000",
  "estimatedGasCostUsd": "$0.0008"
}
```

### Calldata Breakdown:
- `0x095ea7b3`: Method ID for `approve(address,uint256)`
- `00000000000000000000000005c748e2f4dcde0ec9fa8ddc40de6b867f923fa5`: Spender address (`CTF Exchange`)
- `0000000000000000000000000000000000000000000000000000000000989680`: Amount `10,000,000` ($10.00 USDC)
