import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbi, keccak256, encodeAbiParameters, parseAbiParameters } from 'viem';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const POOL_MANAGER = '0x8366a39cc670b4001a1121b8f6a443a643e40951';
const V4_EXTSLOAD_ABI = parseAbi(['function extsload(bytes32 slot) view returns (bytes32)']);
const V4_POOLS_SLOT = 6n;

async function checkPools() {
  const ctx = await initRobinhoodOperatorContext();
  const file = path.resolve(__dirname, 'lib/rh-stock-v4-pools.json');
  const pools = JSON.parse(fs.readFileSync(file, 'utf8'));

  for (const [sym, poolList] of Object.entries(pools)) {
    if (sym.startsWith('_')) continue;
    const topPool = (poolList as any[])[0];
    const poolId = topPool.id;
    const stateSlot = BigInt(keccak256(encodeAbiParameters(parseAbiParameters('bytes32, uint256'), [poolId, V4_POOLS_SLOT])));

    // Slot 0: sqrtPriceX96 (160 bits)
    const slot0Word = await ctx.publicClient.readContract({
      address: POOL_MANAGER,
      abi: V4_EXTSLOAD_ABI,
      functionName: 'extsload',
      args: [`0x${stateSlot.toString(16).padStart(64, '0')}`]
    });

    // Slot 3: liquidity (128 bits)
    const slot3Word = await ctx.publicClient.readContract({
      address: POOL_MANAGER,
      abi: V4_EXTSLOAD_ABI,
      functionName: 'extsload',
      args: [`0x${(stateSlot + 3n).toString(16).padStart(64, '0')}`]
    });

    const sqrtPriceX96 = BigInt(slot0Word) & ((1n << 160n) - 1n);
    const liquidity = BigInt(slot3Word) & ((1n << 128n) - 1n);

    // price = (sqrtPriceX96 / 2^96)^2 * 10^(dec0 - dec1)
    // For USDG (6 dec) and Stock (18 dec):
    // If currency0 is USDG and currency1 is Stock: price is Stock per USDG (invert to get USDG per Stock).
    // If currency0 is Stock and currency1 is USDG: price is USDG per Stock.
    const isCurrency0Usdg = topPool.currency0.toLowerCase() === '0x5fc5360d0400a0fd4f2af552add042d716f1d168';
    const rawPriceRatio = (Number(sqrtPriceX96) / 2 ** 96) ** 2;
    // dec diff: USDG=6, Stock=18
    // If currency0 is USDG and currency1 is Stock: rawPriceRatio = Stock_wei / USDG_wei = (Stock_tokens / USDG_tokens) * 1e12
    // Therefore: USDG_tokens / Stock_tokens = 1e12 / rawPriceRatio!
    // If currency0 is Stock and currency1 is USDG: rawPriceRatio = USDG_wei / Stock_wei = (USDG_tokens / Stock_tokens) * 1e-12
    // Therefore: USDG_tokens / Stock_tokens = rawPriceRatio * 1e12!
    let impliedPriceUsd = isCurrency0Usdg ? (1e12 / rawPriceRatio) : (rawPriceRatio * 1e12);

    console.log(
      `${sym.padEnd(6)} | Fee: ${(topPool.fee / 100).toFixed(0)} bps | Liquidity: ${liquidity.toString().padStart(18)} | Implied Price: $${impliedPriceUsd.toFixed(2)}`
    );
  }
}
checkPools();
