import { initBaseOperatorContext, initOperatorContext } from './lib/live-config.js';
import { formatUnits, formatEther, getAddress } from 'viem';

async function main() {
  const [baseCtx, arbCtx] = await Promise.all([
    initBaseOperatorContext(),
    initOperatorContext()
  ]);

  const targetAddr = '0x51c72848c68a965f66fa7a88855f9f7784502a7f' as `0x${string}`;
  const fillerAddr = '0x225a38bc71102999dd13478bfabd7c4d53f2dc17' as `0x${string}`;

  console.log('=== CONTRACT IDENTITY INSPECTION ===');
  const [baseTargetCode, arbTargetCode, baseFillerCode] = await Promise.all([
    baseCtx.publicClient.getBytecode({ address: targetAddr }),
    arbCtx.publicClient.getBytecode({ address: targetAddr }),
    baseCtx.publicClient.getBytecode({ address: fillerAddr })
  ]);

  console.log(`0x51c7... on Base Bytecode length: ${baseTargetCode ? baseTargetCode.length : 0}`);
  console.log(`0x51c7... on Arb  Bytecode length: ${arbTargetCode ? arbTargetCode.length : 0}`);
  console.log(`0x225a... on Base Bytecode length: ${baseFillerCode ? baseFillerCode.length : 0}`);

  // Fetch the transaction calldata for Base tx 0x106d5860...
  const tx = await baseCtx.publicClient.getTransaction({ hash: '0x106d5860c9446c4933cd88fd2e49151ea1fe02a2da7d82707a014ce7264af702' });
  console.log(`Base Tx Calldata length: ${tx.input.length}`);
  console.log(`Method selector called: ${tx.input.slice(0, 10)}`);
}

main().catch(console.error);
