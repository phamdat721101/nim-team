import { createPublicClient, http, getAddress, parseAbi, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const CAMELOT_FACTORY = getAddress('0x6EcDa835D0AB79958344949095698d7856F89903');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');

const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);
const CAMELOT_FACTORY_ABI = parseAbi(['function poolByPair(address, address) external view returns (address)']);

const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

const ERC20_ABI = parseAbi([
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const USDT = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');

const FRESH_EQUITIES = [
  { name: 'bNVDA (Backed NVIDIA Corp)', addr: getAddress('0xA34C5e0AbE843E10461E2C9586Ea03E55Dbcc495') },
  { name: 'bCSPX (Backed S&P 500 ETF)', addr: getAddress('0x1e2c4fb7ede391d116e6b41cd0608260e8801d59') },
  { name: 'bIB01 (Backed Treasury 0-1y)', addr: getAddress('0xca30c93b02514f86d5c86a6e375e3a330b435fb5') },
  { name: 'bCOIN (Backed Coinbase)', addr: getAddress('0xbbcb0356bb9e6b3faa5cbf9e5f36185d53403ac9') }
];

async function main() {
  console.log('Probing fresh Backed Finance tokenized stocks on Arbitrum One...');

  for (const eq of FRESH_EQUITIES) {
    try {
      const [sym, name, dec] = await Promise.all([
        client.readContract({ address: eq.addr, abi: ERC20_ABI, functionName: 'symbol' }),
        client.readContract({ address: eq.addr, abi: ERC20_ABI, functionName: 'name' }),
        client.readContract({ address: eq.addr, abi: ERC20_ABI, functionName: 'decimals' })
      ]);
      console.log(`\nVerified Token: ${sym} (${name}) | Decimals: ${dec} | Address: ${eq.addr}`);

      // Check Uniswap v3 pools against USDC, WETH, USDT
      const bases = [{ name: 'USDC', addr: USDC }, { name: 'WETH', addr: WETH }, { name: 'USDT', addr: USDT }];
      const feeTiers = [100, 500, 3000, 10000];

      for (const base of bases) {
        for (const fee of feeTiers) {
          const pool = await client.readContract({
            address: UNI_FACTORY,
            abi: FACTORY_ABI,
            functionName: 'getPool',
            args: [eq.addr, base.addr, fee]
          });
          if (pool && pool !== '0x0000000000000000000000000000000000000000') {
            const [slot0, liq] = await Promise.all([
              client.readContract({ address: pool, abi: POOL_ABI, functionName: 'slot0' }),
              client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' })
            ]);
            console.log(`  [Uni v3 vs ${base.name}] Fee: ${fee} | Pool: ${pool} | Tick: ${slot0[1]} | Liquidity: ${liq.toString()}`);
          }
        }

        // Check Camelot pool
        try {
          const camPool = await client.readContract({
            address: CAMELOT_FACTORY,
            abi: CAMELOT_FACTORY_ABI,
            functionName: 'poolByPair',
            args: [eq.addr, base.addr]
          });
          if (camPool && camPool !== '0x0000000000000000000000000000000000000000') {
            console.log(`  [Camelot vs ${base.name}] Pool: ${camPool}`);
          }
        } catch {}
      }
    } catch (e: any) {
      console.log(`Error on ${eq.name}:`, e.message);
    }
  }
}

main().catch(console.error);
