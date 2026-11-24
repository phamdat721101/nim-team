# Tri-Chain Surveillance Matrix & Target Portfolios

## Multi-Chain Exposure & Targets Under Real-Time Radar

The unified sentinel concurrently ingests and evaluates over **$29.8M+ USD in active debt** and **>$422,000+ USD in liquidatable bounties** across Base, Arbitrum, and Sui on every cycle.

### 1. Base Mainnet (Chain ID 8453)
- **Executor Contract:** `0x68c850bb0d8dc5be5584aca725dfaca00d7f384a`
- **Active Markets Monitored:**
  - `yoUSD / USDC` (Borrower `0x108b8534...`): Debt $4,076 USD, HF **`1.00042`** (⚡ **0.0420%** to trigger, Bounty **+$183.45 USD**).
  - `wstETH / WETH` (Borrower `0x10c53e75...`): Debt $38,071 USD, HF **`1.00079`** (⚡ **0.0794%** to trigger, Bounty **+$1,713.00 USD**).
  - `yoUSD / USDC` (Borrower `0x5C2A8098...`): Debt $242,752 USD, HF **`1.00400`** (⚡ **0.3998%** to trigger, Bounty **+$10,924.00 USD**).
  - `weETH / WETH` (Borrower `0x9558B339...`): Debt $45,091 USD, HF **`1.00425`** (⚡ **0.4248%** to trigger, Bounty **+$2,029.00 USD**).
  - Compound v3 Comet USDC: $7.79M USD active debt.
  - Compound v3 Comet WETH: 1,463 WETH active debt.

### 2. Arbitrum One (Chain ID 42161)
- **Executor Contract:** `0xb1aac2079c52fd31e038ec348505a0f55859d60f`
- **Active Markets Monitored:**
  - Morpho `sUSDS / USDT0` (`0xc17A3F83...`): Debt $34,371 USD, HF **`1.00305`** (⚡ **0.3052%** to trigger, Bounty **+$1,547.00 USD**).
  - Morpho `sUSDS / USDT0` (`0x8d54E7F0...`): Debt $85,524 USD, HF **`1.00390`** (⚡ **0.3905%** to trigger, Bounty **+$3,849.00 USD**).
  - Morpho `syrupUSDG / USDG` (`0x5163D210...`): Debt $24,637 USD, HF **`1.00461`** (⚡ **0.4609%** to trigger, Bounty **+$1,109.00 USD**).
  - Morpho `syrupUSDG / USDG` (`0x7ac0dB5d...`): Debt $387,539 USD, HF **`1.00569`** (⚡ **0.5688%** to trigger, Bounty **+$17,439.00 USD**).
  - Aave v3 `Mega-Whale weETH / WETH` (`0x3Ee505bA...`): Debt $16.94M USD, HF **`1.02533`** (⚡ **2.5327%** to trigger, Bounty **+$381,167.00 USD**).
  - Aave v3 `USDC / WETH` (`0x270d1C8C...`): Debt $58,536 USD, HF **`1.18375`** (Bounty **+$1,317.00 USD**).
  - Aave v3 `WETH / USDC` (`0xC358F780...`): Debt $29,117 USD, HF **`1.06666`** (Bounty **+$655.00 USD**).

### 3. Sui Mainnet (`4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Operator Wallet:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`
- **Venues & Pools Monitored:**
  - DeepBook v3 SUI/USDC Pool (`0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`): 0% flashloan fee.
  - DeepBook v3 DEEP/SUI Pool (`0xf94da6881c1c1fcf846990ae099e075c32ab51978d38aa828941fc357286bc41`): 0% flashloan fee.
  - Cetus Aggregator multi-router (Cetus, Bluefin, Turbos, DipCoin, FlowX, Aftermath).
  - Live Spreads tracked: SUI/USDC (-2 to -6 bps), DEEP/SUI (-8 to -9 bps).
