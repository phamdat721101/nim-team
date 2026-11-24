# 01 — Operator Wallet and Network Environment Audit

## 1. Network Topology
- **Network Name:** Sui Mainnet
- **Chain Identifier:** `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`
- **RPC Endpoint:** `https://fullnode.mainnet.sui.io:443`
- **Transport:** HTTP/2 & gRPC native JSON-RPC
- **Execution Engine:** Move VM with Object-Centric Directed Acyclic Graph (DAG) consensus (Mysticeti / Bullshark)

## 2. Operator Wallet Identity
- **Source Configuration:** `~/.flashloan-agent/flashloan-skill/.env`
- **Private Key Format:** Bech32 `suiprivkey1...` (Ed25519 elliptic curve signature scheme)
- **Derived Operator Address:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`

### Balances (Sui Mainnet)
| Asset Type | Coin Type Name | Raw Balance | Decimal Normalized | Est. Value (USD) |
| :--- | :--- | :--- | :--- | :--- |
| **SUI** | `0x2::sui::SUI` | `793,826,081 MIST` | **0.7938 SUI** | ~$0.66 USD |
| **XYZ** | `0x66192739...::xyz::XYZ` | `1,050,000,000` | 1,050.00 XYZ | Native Token |
| **Native USDC** | `0xdba34672...::usdc::USDC` | `0` | $0.00 USDC | Flash-Borrowed |

### Gas Economics
- Native Sui PTBs execute at an average cost of **`0.003` to `0.005` SUI** (~$0.0025 to $0.0041 USD).
- The current wallet reserve of `0.7938 SUI` provides sufficient gas for **~160 to 260 atomic PTB executions**.
- No additional gas funding is required to operate the Sui flash execution lane.

## 3. Deployed Move Contracts and Capabilities
- **Terminal Profit Guard Package:** `0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81`
- **Operator Cap Object ID:** `0xff9bd93b0e58bc791764e8e6f285cd79528b28215207a759e83acc014de289fb`
- **Capability Type:** `terminal_profit_guard::OperatorCap`
- **Functionality:** Authenticates authorized PTB executions and enforces strict post-execution minimum net profit assertion (`assert_min_profit_and_transfer_with_pause`).
