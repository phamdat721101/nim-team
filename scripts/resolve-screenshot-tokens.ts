import { createPublicClient, http, getAddress, parseAbi } from 'viem';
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

// Known addresses on Arbitrum
const CANDIDATES = [
  { name: 'MAGIC', address: '0x539bdE0d7Dbd336b79148AA742883198BBF60342' },
  { name: 'GMX', address: '0xfc5A1A6EB0BA36710E107d180a7109714b001380' },
  { name: 'CHIP', address: '0x05b9745da589e4070a794025d5ce9ff36c342f0d' },
  { name: 'ZRO', address: '0x6985884C43924279770a79d36e343b72c330730F' },
  // Let's also search for PEAR, RAIN, ODYS, VSN, MOR, WINR, Boop, SYK, NST, ADoge
];

console.log('Testing candidates...');
async function run() {
  for (const c of CANDIDATES) {
    const addr = getAddress(c.address);
    // check uni pool against WETH
    for (const fee of [500, 3000, 10000]) {
      const p = await client.readContract({
        address: UNI_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'getPool',
        args: [addr, WETH, fee]
      });
      if (p !== '0x0000000000000000000000000000000000000000') {
        console.log(`Found Uni v3 pool for ${c.name}/WETH fee ${fee}: ${p}`);
      }
    }
    // check uni pool against USDC
    for (const fee of [500, 3000, 10000]) {
      const p = await client.readContract({
        address: UNI_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'getPool',
        args: [addr, USDC, fee]
      });
      if (p !== '0x0000000000000000000000000000000000000000') {
        console.log(`Found Uni v3 pool for ${c.name}/USDC fee ${fee}: ${p}`);
      }
    }
  }
}
run();
