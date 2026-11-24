import { createPublicClient, http, formatUnits, parseAbi } from 'viem';
import { ROBINHOOD_CONFIG, ROBINHOOD_TOKENS } from './lib/robinhood-scanner.js';

async function main() {
  console.log('Inspecting live HIMS token and PoolManager on Robinhood Chain (4663)...');

  const client = createPublicClient({
    transport: http(ROBINHOOD_CONFIG.rpcUrl)
  });

  const blockNumber = await client.getBlockNumber();
  console.log(`Current Block Number: ${blockNumber}`);

  const ERC20_ABI = parseAbi([
    'function balanceOf(address account) view returns (uint256)',
    'function decimals() view returns (uint8)',
    'function symbol() view returns (string)',
    'function totalSupply() view returns (uint256)'
  ]);

  // Check code at contracts
  const [pmCode, execCode, himsCode, usdgCode] = await Promise.all([
    client.getCode({ address: ROBINHOOD_CONFIG.v4PoolManager }),
    client.getCode({ address: ROBINHOOD_CONFIG.portableExecutor }),
    client.getCode({ address: ROBINHOOD_TOKENS.HIMS }),
    client.getCode({ address: ROBINHOOD_CONFIG.usdg })
  ]);

  console.log(`- PoolManager code size: ${pmCode ? pmCode.length : 0} bytes`);
  console.log(`- PortableExecutor code: ${execCode ? execCode.length : 0} bytes`);
  console.log(`- HIMS Token code size:  ${himsCode ? himsCode.length : 0} bytes`);
  console.log(`- USDG Token code size:  ${usdgCode ? usdgCode.length : 0} bytes`);

  // Check balances
  const [himsBal, himsDec, usdgBal, usdgDec] = await Promise.all([
    client.readContract({
      address: ROBINHOOD_TOKENS.HIMS,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [ROBINHOOD_CONFIG.v4PoolManager]
    }).catch(e => { console.log('himsBal err:', e.message); return 0n; }),
    client.readContract({
      address: ROBINHOOD_TOKENS.HIMS,
      abi: ERC20_ABI,
      functionName: 'decimals'
    }).catch(e => 18),
    client.readContract({
      address: ROBINHOOD_CONFIG.usdg,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [ROBINHOOD_CONFIG.v4PoolManager]
    }).catch(e => { console.log('usdgBal err:', e.message); return 0n; }),
    client.readContract({
      address: ROBINHOOD_CONFIG.usdg,
      abi: ERC20_ABI,
      functionName: 'decimals'
    }).catch(e => 6)
  ]);

  console.log(`\nReserves in Uniswap v4 PoolManager:`);
  console.log(`- HIMS: ${formatUnits(himsBal, himsDec)} (Raw: ${himsBal})`);
  console.log(`- USDG: ${formatUnits(usdgBal, usdgDec)} (Raw: ${usdgBal})`);
}

main().catch(console.error);
