/**
 * test-cow-solver-simulation.ts
 *
 * Simulates and audits the technical and economic feasibility of settling
 * a CoW Protocol intent order on Arbitrum One:
 * 1. Verifies Authenticator solver whitelist permissions
 * 2. Compares gross surplus ($0.02) vs L2 gas cost ($0.09)
 * 3. Tests transaction simulation on Arbitrum Nitro to verify revert protection
 */

import {
  createPublicClient,
  http,
  getAddress,
  parseAbi,
  formatUnits
} from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const COW_AUTHENTICATOR = getAddress('0x2c4c28DDBdAc9C5E7055b4C863b72eA0149D8aFE');
const COW_SETTLEMENT = getAddress('0x9008D19f58AAbD9eD0D60971565AA8510560ab41');
const OPERATOR_WALLET = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
const WINNING_BOT_SOLVER = getAddress('0xd31e0ce8154da6b8086d961eb3068ef74c4322b6');

async function main() {
  console.log('========================================================================');
  console.log('   COW PROTOCOL SETTLEMENT & PERMISSION AUDIT ON ARBITRUM ONE          ');
  console.log('========================================================================\n');

  // 1. Check Authenticator Solver Whitelist
  const isOperatorSolver = await client.readContract({
    address: COW_AUTHENTICATOR,
    abi: parseAbi(['function isSolver(address) external view returns (bool)']),
    functionName: 'isSolver',
    args: [OPERATOR_WALLET]
  });

  const isWinnerSolver = await client.readContract({
    address: COW_AUTHENTICATOR,
    abi: parseAbi(['function isSolver(address) external view returns (bool)']),
    functionName: 'isSolver',
    args: [WINNING_BOT_SOLVER]
  });

  console.log('[1] CoW Authenticator Whitelist Status:');
  console.log(`  - Our Operator Wallet (${OPERATOR_WALLET.slice(0, 10)}...):  isSolver = ${isOperatorSolver}`);
  console.log(`  - Winning Bot Solver  (${WINNING_BOT_SOLVER.slice(0, 10)}...):  isSolver = ${isWinnerSolver}`);

  // 2. Unit Economics Audit ($0.02 Surplus vs Gas)
  const gasPriceGwei = 0.022;
  const avgSettlementGas = 1612000n; // From live tx 0x9066df...
  const gasCostEth = Number(formatUnits(avgSettlementGas * BigInt(Math.floor(gasPriceGwei * 1e9)), 18));
  const gasCostUsd = gasCostEth * 2720;
  const grossSurplusUsd = 0.02;
  const netPnL = grossSurplusUsd - gasCostUsd;

  console.log('\n[2] Execution Unit Economics:');
  console.log(`  - Gross CoW Order Surplus:  +$${grossSurplusUsd.toFixed(4)} USD`);
  console.log(`  - Execution Gas Required:   ${avgSettlementGas.toLocaleString()} units (~${gasCostEth.toFixed(6)} ETH)`);
  console.log(`  - Execution Gas Cost:       -$${gasCostUsd.toFixed(4)} USD`);
  console.log(`  - Net PnL on Execution:     ${netPnL >= 0 ? '+' : ''}$${netPnL.toFixed(4)} USD (${netPnL < 0 ? '🚨 GUARANTEED NET LOSS' : 'PROFITABLE'})`);

  // 3. Permission Gate Simulation
  console.log('\n[3] Simulating Direct Settlement Attempt from Operator Wallet...');
  try {
    await client.simulateContract({
      address: COW_SETTLEMENT,
      abi: parseAbi([
        'function settle(address[] tokens, uint256[] clearingPrices, (uint256,uint256,bytes)[] trades, (address,uint256,bytes)[] interactions) external'
      ]),
      functionName: 'settle',
      args: [[], [], [], []],
      account: OPERATOR_WALLET
    });
    console.log('  ⚠️ Unexpected: Simulation passed.');
  } catch (err: any) {
    console.log(`  🛡️ Revert Protection Active! Simulation rejected:`);
    console.log(`     Error message: "${err.shortMessage || err.message}"`);
    console.log(`     => Confirmed: Broadcasting would have burned real ETH without executing!`);
  }

  console.log('\n========================================================================');
  console.log('   AUDIT SUMMARY & CONCLUSION                                          ');
  console.log('========================================================================');
  console.log('1. Direct CoW settlement requires registered solver whitelist on Authenticator.');
  console.log('2. Even if whitelisted, capturing $0.02 gross surplus while spending $0.09 in gas produces a -$0.07 net loss.');
  console.log('3. Permissionless Alpha Strategy: Liquidations (Aave 5% bonus = $15-$4,000) and DEX pool backruns where gross edge > $0.50-$1.00 USD.');
  console.log('========================================================================\n');
}

main().catch(console.error);
