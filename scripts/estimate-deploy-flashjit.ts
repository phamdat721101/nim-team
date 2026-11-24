import { createPublicClient, http, formatEther } from 'viem';
import { arbitrum, base } from 'viem/chains';
import * as fs from 'node:fs';
import * as path from 'node:path';

async function estimate() {
  const artPath = path.resolve(process.cwd(), '../contracts/out/FlashJITRelayer7702.sol/FlashJITRelayer7702.json');
  const artifact = JSON.parse(fs.readFileSync(artPath, 'utf8'));
  const bytecode = artifact.bytecode.object as `0x${string}`;

  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

  const [arbGas, baseGas] = await Promise.all([
    arbClient.estimateGas({ data: bytecode, account: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a' }),
    baseClient.estimateGas({ data: bytecode, account: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a' })
  ]);

  const [arbGasPrice, baseGasPrice] = await Promise.all([
    arbClient.getGasPrice(),
    baseClient.getGasPrice()
  ]);

  const arbCostWei = arbGas * arbGasPrice;
  const baseCostWei = baseGas * baseGasPrice;

  console.log(`[ARBITRUM ESTIMATION] Gas Units: ${arbGas} | Gas Price: ${Number(arbGasPrice)/1e9} Gwei | Est Cost: ${formatEther(arbCostWei)} ETH (~$${(Number(formatEther(arbCostWei))*3150).toFixed(4)} USD)`);
  console.log(`[BASE ESTIMATION]     Gas Units: ${baseGas} | Gas Price: ${Number(baseGasPrice)/1e9} Gwei | Est Cost: ${formatEther(baseCostWei)} ETH (~$${(Number(formatEther(baseCostWei))*3150).toFixed(4)} USD)`);
}

estimate().catch(console.error);
