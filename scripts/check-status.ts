import { formatEther, formatUnits } from 'viem';
import { initOperatorContext, checkGasBalance } from './lib/live-config.js';

async function main() {
  const ctx = await initOperatorContext();
  const gas = await checkGasBalance(ctx.publicClient, ctx.account.address);
  console.log('Operator Address:', ctx.account.address);
  console.log('ETH Balance:     ', gas.balanceEth.toFixed(6), 'ETH');
  console.log('Gas Price:       ', gas.gasPriceGwei.toFixed(4), 'Gwei');
  console.log('Treasury Address:', ctx.treasuryAddress);
}

main().catch(console.error);
