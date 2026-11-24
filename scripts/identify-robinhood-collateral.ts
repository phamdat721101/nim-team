import { createPublicClient, http, parseAbi } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

const ERC20_ABI = parseAbi([
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)'
]);

async function main() {
  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  const addr = '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34';
  const [name, sym, dec, supply] = await Promise.all([
    client.readContract({ address: addr, abi: ERC20_ABI, functionName: 'name' }).catch(() => 'ERR'),
    client.readContract({ address: addr, abi: ERC20_ABI, functionName: 'symbol' }).catch(() => 'ERR'),
    client.readContract({ address: addr, abi: ERC20_ABI, functionName: 'decimals' }).catch(() => 18),
    client.readContract({ address: addr, abi: ERC20_ABI, functionName: 'totalSupply' }).catch(() => 0n)
  ]);

  console.log(`Collateral Token: ${addr}`);
  console.log(`  Name:        ${name}`);
  console.log(`  Symbol:      ${sym}`);
  console.log(`  Decimals:    ${dec}`);
  console.log(`  TotalSupply: ${supply.toString()}`);

  // Also probe 0x44abc1d6ccff2696d98890b92e2157af242179c2
  const targetAddr = '0x44abc1d6ccff2696d98890b92e2157af242179c2';
  const targetCode = await client.getBytecode({ address: targetAddr });
  console.log(`\nTarget ${targetAddr} Bytecode Size: ${targetCode ? (targetCode.length - 2) / 2 : 0} bytes`);
  const targetName = await client.readContract({ address: targetAddr, abi: ERC20_ABI, functionName: 'name' }).catch(() => 'N/A');
  const targetSymbol = await client.readContract({ address: targetAddr, abi: ERC20_ABI, functionName: 'symbol' }).catch(() => 'N/A');
  console.log(`Target Name: "${targetName}" | Symbol: "${targetSymbol}"`);
}

main().catch(console.error);
