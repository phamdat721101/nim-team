import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base } from 'viem/chains';
import { fetchScaledMorphoPositions } from './unified-tri-chain-sentinel.js';

const ORACLE_ABI = parseAbi([
  'function price() view returns (uint256)',
  'function BASE_FEED_1() view returns (address)',
  'function BASE_FEED_2() view returns (address)',
  'function QUOTE_FEED_1() view returns (address)',
  'function QUOTE_FEED_2() view returns (address)',
  'function description() view returns (string)'
]);

async function inspectOracles() {
  const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const positions = await fetchScaledMorphoPositions();
  const basePositions = positions.filter(p => p.market.morphoBlue.chain.id === 8453 && p.market.oracle?.address);

  console.log(`Auditing top 3 Base Morpho Oracles:`);
  for (let i = 0; i < Math.min(3, basePositions.length); i++) {
    const p = basePositions[i];
    const oracleAddr = p.market.oracle!.address as `0x${string}`;
    console.log(`\n[Position #${i + 1}] ${p.market.collateralAsset.symbol} / ${p.market.loanAsset.symbol} | HF: ${p.healthFactor}`);
    console.log(`  Oracle Address: ${oracleAddr}`);

    try {
      const price = await client.readContract({
        address: oracleAddr,
        abi: ORACLE_ABI,
        functionName: 'price'
      });
      console.log(`  Raw Oracle Price: ${price.toString()}`);

      const desc = await client.readContract({
        address: oracleAddr,
        abi: ORACLE_ABI,
        functionName: 'description'
      }).catch(() => 'N/A');
      console.log(`  Description: ${desc}`);
    } catch (err: any) {
      console.log(`  Oracle read note: ${err.message?.slice(0, 80)}`);
    }
  }
}

inspectOracles();
