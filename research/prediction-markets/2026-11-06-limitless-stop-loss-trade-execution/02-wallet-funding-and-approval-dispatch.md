# Wallet Funding & On-Chain Approval Dispatch

## 1. Updated Account Balances on Base L2

A real-time query to Base RPC (`https://mainnet.base.org`) confirmed that the operator wallet has received additional capital:

```
+-------------------------------------------------------------------------------------------------+
|                                 OPERATOR WALLET RE-AUDIT (BASE L2)                              |
+-----------------------+----------------------------------------------+--------------------------+
| Parameter             | Value                                        | Assessment               |
+-----------------------+----------------------------------------------+--------------------------+
| Public Address        | 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a   | Verified EOA             |
| Native ETH            | 0.002295186208702288 ETH (~$6.00 USD)        | Sufficient for >2,500 txs|
| Circle Native USDC    | 5.255059 USDC (5,255,059 raw units, 6 dec)   | Surplus of +$4.755 USDC  |
| Target Trade Stake    | 0.500000 USDC                                | 1,051% Funded            |
| Stop-Loss Max Loss    | 0.250000 USDC                                | 4.75% of Current Bankroll|
+-----------------------+----------------------------------------------+--------------------------+
```

With **$5.255 USDC** in balance, a loss of **$0.25** represents less than **$4.75\%$** of current account equity, providing strong bankroll protection.

---

## 2. Automated Approval Dispatch Mechanism

To eliminate manual contract interaction, [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs) incorporates an automated on-chain approval dispatcher:

```javascript
// Excerpt from scripts/limitless-trader-daemon.mjs
async function checkAndApproveUsdc(usdcContract, requiredAmountRaw) {
  const currentAllowance = await usdcContract.allowance(wallet.address, CTF_EXCHANGE_ADDR);
  console.log(`[ALLOWANCE] Current: ${ethers.formatUnits(currentAllowance, 6)} USDC`);

  if (currentAllowance < requiredAmountRaw) {
    console.log(`[APPROVAL NEEDED] Broadcasting approve(CTF_EXCHANGE, 10.0 USDC) on Base L2...`);
    // Pre-approve 10.00 USDC to cover future trades
    const approveTx = await usdcContract.approve(CTF_EXCHANGE_ADDR, 10000000n);
    console.log(`[APPROVAL TX SUBMITTED] Hash: ${approveTx.hash}`);
    const receipt = await approveTx.wait();
    console.log(`[APPROVAL CONFIRMED] Block: ${receipt.blockNumber} | Gas Used: ${receipt.gasUsed.toString()}`);
    return true;
  }
  return false;
}
```

### How to Broadcast On-Chain Approval:
Execute the daemon with the `--approve` flag:
```bash
node scripts/limitless-trader-daemon.mjs --approve
```
This sends an EIP-1559 transaction on Base L2 authorizing **10.00 USDC** to `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5` for **$0.0008 in gas**.
