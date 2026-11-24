# 02-session-key-security-model-and-delegation.md: Session Key Security & Zero-Trust VPS Model

## 1. Threat Modeling in Autonomous DeFi Execution

Automated flashloan bots operate in an inherently adversarial cloud environment. In traditional setups, a Linux trading server (e.g. AWS EC2, Hetzner, or a bare-metal VPS) must hold an active private key to sign transactions with sub-millisecond latency.

### The Fatal Flaw of the Raw Private Key Model

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   THE RAW SERVER KEY VULNERABILITY (PRE-SESSION KEYS)                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   TRADING VPS SERVER                                                                   │
│   ┌─────────────────────────────────────────────────────────────┐                      │
│   │ .env / Process Memory:                                      │                      │
│   │ PRIVATE_KEY=0x4f8b2c9a... (Full Master EOA Control)         │                      │
│   └──────────────────────────────┬──────────────────────────────┘                      │
│                                  │                                                     │
│             ┌────────────────────┼───────────────────┐                                 │
│             ▼                    ▼                   ▼                                 │
│      NPM Supply-Chain      SSH Credential     Zero-Day Memory                          │
│     Malicious Dependency       Theft            Extraction                             │
│             │                    │                   │                                 │
│             └────────────────────┴───────────────────┘                                 │
│                                  │                                                     │
│                                  ▼ ATTACKER COMPROMISE                                 │
│   ┌─────────────────────────────────────────────────────────────┐                      │
│   │ Attacker sends `eth_sendRawTransaction`:                    │                      │
│   │ • Sweeps entire native ETH balance ($10,000+)               │                      │
│   │ • Sweeps all ERC-20 tokens (USDC, WETH, cbBTC)              │                      │
│   │ • Drains deployed proxy contracts via `onlyOwner` backdoor  │                      │
│   └─────────────────────────────────────────────────────────────┘                      │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Between 2022 and 2025, over $120M was stolen from MEV searchers and DeFi bots due to compromised hot keys on cloud servers. To eliminate this existential risk, modern institutional systems require **scoped session keys** where server credentials possess zero capability to extract capital.

---

## 2. The Scoped Session Key Architecture

Under the EIP-7702 + Session Key paradigm, the master EOA private key remains securely air-gapped on a hardware wallet (or cold multisig). The master wallet grants an off-chain cryptographic mandate to an ephemeral key pair generated dynamically on the VPS trading server.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               SCOPED SESSION KEY DELEGATION & VALIDATION PIPELINE                      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ COLD MASTER WALLET (Offline / Hardware Device) ]                                    │
│  • Holds all capital and collateral assets natively                                    │
│  • Generates EIP-712 signature over `SessionKeyPolicy`                                 │
│                                │                                                       │
│                                ▼ Off-Chain Transport (HTTPS / SSH Tunnel)              │
│  [ TRADING VPS SERVER ]                                                                │
│  • Generates ephemeral key: `sessionKey = 0x7e26e7...`                                 │
│  • Stores ONLY `sessionKey` private key in memory                                      │
│  • Constructs execution payload wrapping:                                              │
│      (1) Target liquidation parameters                                                 │
│      (2) SessionKeyPolicy struct                                                       │
│      (3) Cold Master Wallet signature                                                  │
│                                │                                                       │
│                                ▼ Type 0x04 Transaction Broadcast                       │
│  [ BASE MAINNET EVM ENGINE ]                                                           │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ Delegate Contract (`EIP7702BatchFlashExecutor.sol`):                             │  │
│  │                                                                                  │  │
│  │ 1. Cryptographic Authentication:                                                 │  │
│  │    `recover(policyDigest, policySignature) == address(this)`                     │  │
│  │    --> PROOF: The cold wallet explicitly authorized this session key!            │  │
│  │                                                                                  │  │
│  │ 2. Temporal & Financial Guardrails:                                              │  │
│  │    • `require(block.timestamp <= policy.validUntil)`                             │  │
│  │    • `require(block.timestamp >= policy.validAfter)`                             │  │
│  │    • `require(params.flashAmount <= policy.maxFlashAmount)`                       │  │
│  │    • `require(params.builderBidWei <= maxAllowedBid)`                            │  │
│  │                                                                                  │  │
│  │ 3. Invariant Profit Verification:                                                │  │
│  │    • Flashloan executed & repaid                                                 │  │
│  │    • `require(balanceAfter >= balanceBefore + minNetProfit)`                     │  │
│  │    • REVERTS ATOMICALLY if transaction is not strictly accretive!                │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Cryptographic Policy Specification (EIP-712)

The authorization policy is defined as a strongly typed EIP-712 structure:

```solidity
struct SessionKeyPolicy {
    address sessionKey;     // Ephemeral hot key on trading server
    uint48 validUntil;      // Expiration Unix timestamp (e.g. 7 days)
    uint48 validAfter;      // Start Unix timestamp
    uint16 maxSvrBidBps;    // Maximum percentage of trade surplus paid to coinbase
    uint256 maxFlashAmount; // Hard ceiling on flashloan principal (e.g. 1,000,000 USDC)
    uint256 nonce;          // Master revocation nonce
}
```

### Domain Separator Under EIP-7702

Because EIP-7702 sets the code of the EOA directly, the `verifyingContract` in the EIP-712 domain separator is the **trader's EOA itself**:

```solidity
bytes32 domainSeparator = keccak256(
    abi.encode(
        TYPE_HASH,
        keccak256(bytes("EIP7702BatchFlashExecutor")),
        keccak256(bytes("1")),
        block.chainid,
        address(this) // The EOA itself is verifyingContract
    )
);
```

This guarantees that an authorization signed for Account A can **never** be replayed on Account B, even if both accounts use the exact same delegate contract logic.

---

## 4. Formal Proof of Breach Resistance

If an attacker achieves root access to the trading VPS server and extracts the hot private key, the system remains mathematically protected against theft:

| Attack Vector | Attacker Action | Smart Contract Defense & Result |
|---|---|---|
| **Direct Asset Extraction** | Attacker calls `transfer(attacker, balance)` | **FAILED**: The delegate contract has no arbitrary `transfer` or `transferFrom` functions. Any call to non-existent selectors reverts. |
| **Native ETH Drain** | Attacker attempts to withdraw ETH | **FAILED**: No `withdrawETH()` entry point exists. The only ETH egress is `block.coinbase.call{value: builderBidWei}`, which only pays the block producer during valid SVR auctions. |
| **Malicious Trade Routing** | Attacker routes swaps to a fake liquidity pool to drain collateral | **FAILED**: The `onMorphoFlashLoan` callback enforces: `require(balanceAfter >= balanceBefore + minNetProfit)`. If the fake pool siphons funds, the balance check fails and the entire transaction reverts atomically. |
| **Out-of-Bounds Flashloan** | Attacker attempts to borrow $50M to manipulate markets | **FAILED**: Bounded by `policy.maxFlashAmount` (e.g. $1,000,000 USDC). Transactions exceeding this limit revert immediately before dispatching the flashloan. |
| **Stale Key Exploitation** | Attacker attempts to use key after server decommissioning | **FAILED**: Enforced by `policy.validUntil`. The key automatically expires after 7 days without requiring any on-chain revocation transaction. |

---

## 5. Instant Revocation Protocols

While session keys automatically expire upon reaching `validUntil`, an operator can execute immediate emergency revocations through two distinct on-chain mechanisms:

1. **Nonce Invalidation**:
   The master wallet increments its internal session nonce, instantly rendering all active session policies cryptographically invalid without redeploying code.
2. **EIP-7702 Delegation Revocation**:
   The master wallet broadcasts a Type 0x04 transaction setting its delegation address to `address(0)` (`0x0000000000000000000000000000000000000000`). This completely strips bytecode from the EOA, returning it to a standard dormant EOA with zero executable surface.
