Before EIP-7702 and native EOA session keys existed, flashloan trading relied on a **two-entity split architecture**: a **plain EOA acting as a remote control** (holding its full private key on the trading server) and a **separately deployed smart contract** that actually received the flashloan, executed the swaps, and held custody of the funds.

Because a plain EOA had empty bytecode (`0x`), it could never be the `receiver` of a flashloan callback. Developers had to deploy their own persistent "bot proxy" contract on-chain first and route every arbitrage transaction through it.

---

### 1. How the Classic Pre-7702 Flashloan Flow Worked

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                CLASSIC PRE-EIP-7702 FLASHLOAN ARCHITECTURE (2020 – 2025)               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ TRADING VPS SERVER ]                                                                │
│  • Stores raw EOA Private Key in `.env` (Full control over EOA ETH & tokens)           │
│  • Signs standard EIP-1559 (Type 0x02) transaction calling `botContract.startArb()`    │
│                                           │                                            │
│                                           ▼ (Gas spent calling external contract)      │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ SEPARATE SMART CONTRACT: `0xFlashArbProxy` (Deployed once; has its own address)  │  │
│  │  1. Checks `require(msg.sender == executor)` via cold `SLOAD` (2,100 gas)        │  │
│  │  2. Calls `AavePool.flashLoanSimple(receiver: 0xFlashArbProxy, ...)`             │  │
│  │  3. Receives `executeOperation()` callback on `0xFlashArbProxy`                  │  │
│  │  4. Executes swaps on Aerodrome / Uniswap V3 & repays Aave + 5 bps premium       │  │
│  │  5. Pays ~28,000 gas to `ERC20.transfer(coldOwner, netProfit)` out of proxy      │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘

```

#### Step-by-Step Execution Lifecycle

1. **One-Time Contract Deployment:** The developer wrote `FlashArbProxy.sol`, compiled it, and paid gas to deploy it to a new on-chain address (`0xFlashArbProxy`), hardcoding or storing an `owner` address in persistent storage.
2. **Pre-Approving DEXs on the Contract:** Because `0xFlashArbProxy` was a separate entity from the EOA, the developer had to send setup transactions to grant `MAX_UINT256` token approvals from `0xFlashArbProxy` to every DEX router (Uniswap, Curve, Aerodrome).
3. **Triggering via EOA Signature:** When the off-chain bot detected a price spread, the VPS signed a standard Type `0x02` transaction from the hot EOA (`tx.to = 0xFlashArbProxy`).
4. **Callback on the Proxy Address:** `0xFlashArbProxy` called the flashloan lender with `receiver = address(this)`. The lender sent borrowed tokens to `0xFlashArbProxy`, called `executeOperation()` on `0xFlashArbProxy`, and pulled back the principal plus fee at the end of the callback.
5. **Profit Extraction:** Because profits landed inside `0xFlashArbProxy` rather than the trader's wallet, the contract either left profits trapped inside the proxy (requiring manual `withdraw()` transactions later) or executed an extra `ERC20.transfer(owner, profit)` at the end of every trade.

---

### 2. Three Pre-7702 Patterns Used by Bot Builders

Before EIP-7702 unified EOA identity with smart contract execution, builders chose between three imperfect workarounds:

| Legacy Pattern | How It Worked | Why Builders Abandoned It |
| --- | --- | --- |
| **1. Persistent Owned Proxy (`FlashArbProxy.sol`)** | Deployed once; restricted entry points with `onlyOwner` or an `authorizedCallers` mapping in storage. | Required storing a full EOA private key on the VPS, paid extra gas sweeping profits out of the proxy, and required re-deploying + re-approving tokens for every strategy upgrade. |
| **2. Ephemeral `CREATE2` + `SELFDESTRUCT` (2020–2021)** | EOA called a factory that deployed a throwaway contract, ran the flashloan inside the constructor, and called `SELFDESTRUCT` for a gas refund. | High contract-creation gas overhead (~32,000+ base gas per trade), and **EIP-6780** (Dencun upgrade) removed `SELFDESTRUCT` state-clearing gas refunds. |
| **3. ERC-4337 Smart Accounts (2023–2025)** | Wrapped execution inside an ERC-4337 smart wallet (`Safe` / `Kernel`) with session-key validation modules. | Built for consumer UX, not MEV latency—routing through `EntryPoint.handleOps()` added **45,000 to 80,000+ extra gas** per bundle and broke strict single-transaction timing. |

---

### 3. Concrete Legacy Code Sample (Pre-7702)

Below is how a standard production flashloan arbitrage contract and bot runner looked before EIP-7702:

#### Part A: `LegacyFlashArbProxy.sol` (Separate Contract Custody + Storage Access Control)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IPool {
    function flashLoanSimple(
        address receiverAddress,
        address asset,
        uint256 amount,
        bytes calldata params,
        uint16 referralCode
    ) external;
}

interface IERC20 {
    function approve(address spender, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract LegacyFlashArbProxy {
    // Persistent storage variables (cost 2,100 gas cold SLOAD on every execution)
    address public immutable coldOwner;
    address public hotExecutor;

    constructor(address _coldOwner, address _hotExecutor) {
        coldOwner = _coldOwner;
        hotExecutor = _hotExecutor;
    }

    modifier onlyExecutor() {
        require(msg.sender == hotExecutor, "Not hot executor");
        _;
    }

    // Allows cold wallet to rotate compromised VPS key (requires on-chain tx)
    function setHotExecutor(address _newExecutor) external {
        require(msg.sender == coldOwner, "Not cold owner");
        hotExecutor = _newExecutor;
    }

    // Entry point called by the VPS EOA
    function triggerFlashArb(
        address aavePool,
        address borrowToken,
        uint256 amount,
        bytes calldata swapParams
    ) external onlyExecutor {
        // `address(this)` is the proxy contract, NOT the EOA
        IPool(aavePool).flashLoanSimple(address(this), borrowToken, amount, swapParams, 0);
    }

    // Callback invoked on `0xLegacyFlashArbProxy`
    function executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    ) external returns (bool) {
        require(initiator == address(this), "Invalid initiator");

        // 1. Decode & execute DEX swaps inside the proxy contract's balance
        _executeDexSwaps(asset, amount, params);

        // 2. Repay flashloan + fee
        uint256 totalOwed = amount + premium;
        IERC20(asset).approve(msg.sender, totalOwed);

        // 3. Extra gas tax: sweep net profit out of the proxy to `coldOwner` EOA
        uint256 profit = IERC20(asset).balanceOf(address(this)) - totalOwed;
        require(profit > 0, "No profit");
        IERC20(asset).transfer(coldOwner, profit);

        return true;
    }

    function _executeDexSwaps(address asset, uint256 amount, bytes calldata params) internal {
        // DEX router calls
    }
}

```

#### Part B: Legacy Off-Chain Bot Runner (Full Private Key on Server)

```typescript
import { createWalletClient, http, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base } from "viem/chains";

// Raw private key of `hotExecutor` had to live directly on the VPS
const hotExecutorAccount = privateKeyToAccount(process.env.HOT_EXECUTOR_KEY as `0x${string}`);
const DEPLOYED_PROXY_ADDRESS = "0xLegacyFlashArbProxyAddress";

const client = createWalletClient({
  account: hotExecutorAccount,
  chain: base,
  transport: http(process.env.BASE_RPC_URL!)
});

const PROXY_ABI = parseAbi([
  "function triggerFlashArb(address aavePool, address borrowToken, uint256 amount, bytes swapParams) external"
]);

export async function runLegacyArb(aavePool: `0x${string}`, usdc: `0x${string}`, params: `0x${string}`) {
  // EOA calls external proxy contract; EOA itself cannot receive callbacks or hold strategy logic
  return client.writeContract({
    address: DEPLOYED_PROXY_ADDRESS,
    abi: PROXY_ABI,
    functionName: "triggerFlashArb",
    args: [aavePool, usdc, 50_000_000_000n, params]
  });
}

```

---

### 4. Four Structural Problems That Made Legacy Proxies Inferior to EIP-7702

1. **No Scoped Permissions on EOA Funds:** In the legacy model, if you wanted your EOA to hold working capital for hybrid strategies (combining EOA balances with flashloans), the private key on the VPS had unrestricted authority to drain the entire EOA. Separating `hotExecutor` from `coldOwner` only protected funds parked inside the proxy contract—and even then, a compromised `hotExecutor` could still pass malicious `swapParams` to drain the proxy into a fake DEX pool unless you hardcoded router whitelists in storage.
2. **~30,000–55,000 Gas Penalty Per Trade:** Every execution paid cold `SLOAD` gas to check `hotExecutor`, plus `ERC20.transfer()` gas to sweep profits back to the owner EOA (or required separate manual withdrawal transactions).
3. **Rigid Upgrade & Approval Overhead:** Upgrading your arbitrage contract meant deploying a new proxy address, transferring all inventory, and re-approving every token across every DEX router. With EIP-7702, your EOA keeps its permanent address and token approvals forever—upgrading strategy logic is just signing a new delegation pointer.
4. **Broken `msg.sender == tx.origin` Identity:** External protocols saw `0xLegacyFlashArbProxy` as `msg.sender` instead of your main wallet address, preventing flashloan strategies from interacting with EOA-gated contracts or accumulating volume/fee rebates under one unified account.