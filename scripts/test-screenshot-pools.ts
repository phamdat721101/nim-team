import { createPublicClient, http, getAddress, parseAbi, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';
const client = createPublicClient({ chain: arbitrum, transport: http(RPC_URL) });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const CAMELOT_FACTORY = getAddress('0x6EcDa835D0AB79958344949095698d7856F89903');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');

const FACTORY_ABI = parseAbi([
  'function getPool(address tokenA, address tokenB, uint24 fee) external view returns (address pool)'
]);
const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address tokenA, address tokenB) external view returns (address pool)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

const SCREENSHOT_TOKENS = [
  { name: 'PEAR', address: '0x3212dc0F8c834e4DE893532d27CC9B6001684DB0' },
  { name: 'MAGIC', address: '0x539bdE0d7Dbd336b79148AA742883198BBF60342' },
  { name: 'GMX', address: '0xfc5A1A6EB0BA36710E107d180a7109714b001380' },
  { name: 'RAIN', address: '0x25118290e6A5f4139381D072181157035864099d' },
  { name: 'ODYS', address: '0x018D6a98555686bE1CA5b6896ef6c42cf67E2BD1' },
  { name: 'MOR', address: '0x092bAaDB7DEf4C3981454dD9c0A0D7FF07bCFc86' },
  { name: 'WINR', address: '0xd77b108d4f6cefaa0cae9506a934e825becca46e' },
  { name: 'VSN', address: '0x6fBBbD8bFB1cd3986B1D05e7861a0f62F87DB74b' },
  { name: 'Boop', address: '0x13a7dedb7169a17be92b0e3c7c2315b46f4772b3' },
  { name: 'SYK', address: '0xACC51FFDeF63fB0c014c882267C3A17261A5eD50' },
  { name: 'NST', address: '0x88a269df8fe7f53e590c561954c52fccc8ec0cfb' },
  { name: 'ADoge', address: '0x155f0dd04424939368972f4e1838687d6a831151' }
];

async function checkPools() {
  console.log('Inspecting liquidity pools for Screenshot Tokens...');
  for (const t of SCREENSHOT_TOKENS) {
    const addr = getAddress(t.address);
    console.log(`\n--- ${t.name} (${addr}) ---`);
    
    // Check against USDC
    for (const fee of [100, 500, 3000, 10000]) {
      const uPool = await client.readContract({
        address: UNI_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'getPool',
        args: [addr, USDC, fee]
      });
      if (uPool !== '0x0000000000000000000000000000000000000000') {
        console.log(`  Uni v3 [${t.name}/USDC] fee ${fee}: ${uPool}`);
      }
    }

    // Check against WETH (non-USDC cross-pair!)
    for (const fee of [100, 500, 3000, 10000]) {
      const uPool = await client.readContract({
        address: UNI_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'getPool',
        args: [addr, WETH, fee]
      });
      if (uPool !== '0x0000000000000000000000000000000000000000') {
        console.log(`  Uni v3 [${t.name}/WETH] fee ${fee}: ${uPool}`);
      }
    }
  }
}

checkPools().catch(console.error);
