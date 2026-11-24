import { initRobinhoodOperatorContext } from './lib/live-config.js';

async function main() {
  const ctx = await initRobinhoodOperatorContext();
  const address = '0xba1bb00447cd75b941b14aecd09e37f9ab461e38';
  const code = await ctx.publicClient.getBytecode({ address });
  const balance = await ctx.publicClient.getBalance({ address: ctx.account.address });
  console.log('Account:', ctx.account.address);
  console.log('Account Balance:', balance.toString(), 'wei (ETH)');
  console.log('Bytecode at', address, 'exists:', !!code && code.length > 2, 'length:', code?.length);
}

main().catch(console.error);
