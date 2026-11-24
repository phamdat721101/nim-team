import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

// Candidate tokenized stocks / RWAs on Arbitrum:
// Dinari tokens:
// COIN.dw: 0x407274ABb9241Da0A1889c1b8Ec65359dd9d316d (used)
// USFR.dw: 0x42112C40C4d4f5be3b64B113A55D307a30716964 (used)
// Let's test other Dinari dShares on Arbitrum:
const CANDIDATES = [
  { name: 'NVDA.dw (NVIDIA Dinari)', addr: '0x17c050a41d01f1659757659546b38c642273d4d3' },
  { name: 'SPY.dw (S&P 500 Dinari)', addr: '0x6e90212f43bbefb9015bcda6364bfd4ca9ca2237' },
  { name: 'QQQ.dw (Nasdaq 100 Dinari)', addr: '0x3233f2c259838038b3231f4520bcbf623f9611f8' },
  { name: 'AAPL.dw (Apple Dinari)', addr: '0x43b236b2f703e2c39d7fc2143419992f1591f4d9' },
  { name: 'AMZN.dw (Amazon Dinari)', addr: '0xd16d3381a8c3d0bbf73ef131804c715b741030e4' },
  { name: 'MSFT.dw (Microsoft Dinari)', addr: '0xc1121d5a7d5bb64c3c3984cb3a7027d7e7e6012e' },
  { name: 'GOOGL.dw (Alphabet Dinari)', addr: '0x88941fc32ef68eb738733f3922c159ea3dfd6df0' },
  { name: 'bCSPX (Backed S&P 500)', addr: '0x2e8251e6005d5ff2ec71a1795ad9e69c7625b03f' },
  { name: 'bIB01 (Backed Treasury)', addr: '0xca336495147814b7e80a5fcf67ee1c3d1000f684' },
  { name: 'bIBTA (Backed Treasury)', addr: '0x67db8d3bf730ffc87fb56e87f87766fc943fcf3e' },
  { name: 'OpenEden TBILL', addr: '0xdd50C053C096CB04A3e3362E2b622529EC5f2e8a' },
  { name: 'Hashnote USYC', addr: '0x136471a34f6ef43354eb0c6540df82623b28d0f4' },
  { name: 'Matrixdock STBT', addr: '0x53082eb7166f0badd06aaa7f1f02b16368d45f47' },
  { name: 'Ondo OUSG', addr: '0x1b19c2c2f42a0b12bc14a5ad1712a3d0f04e4c34' }
];

async function main() {
  console.log('Scanning fresh tokenized stock pools on Arbitrum One...');
  const feeTiers = [100, 500, 3000, 10000];

  for (const c of CANDIDATES) {
    try {
      const token = getAddress(c.addr);
      for (const fee of feeTiers) {
        // Check vs USDC
        const poolUsdc = await client.readContract({
          address: UNI_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [token, USDC, fee]
        });
        if (poolUsdc && poolUsdc !== '0x0000000000000000000000000000000000000000') {
          const liq = await client.readContract({ address: poolUsdc, abi: POOL_ABI, functionName: 'liquidity' });
          console.log(`[FOUND vs USDC] ${c.name} | Fee: ${fee} | Pool: ${poolUsdc} | Liquidity: ${liq}`);
        }

        // Check vs WETH
        const poolWeth = await client.readContract({
          address: UNI_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [token, WETH, fee]
        });
        if (poolWeth && poolWeth !== '0x0000000000000000000000000000000000000000') {
          const liq = await client.readContract({ address: poolWeth, abi: POOL_ABI, functionName: 'liquidity' });
          console.log(`[FOUND vs WETH] ${c.name} | Fee: ${fee} | Pool: ${poolWeth} | Liquidity: ${liq}`);
        }
      }
    } catch (e: any) {
      // ignore
    }
  }
}

main().catch(console.error);
