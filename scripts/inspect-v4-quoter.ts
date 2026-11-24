import { createPublicClient, http, formatUnits, parseAbi, keccak256, encodeAbiParameters, parseAbiParameters } from 'viem';
import { ROBINHOOD_CONFIG, ROBINHOOD_TOKENS } from './lib/robinhood-scanner.js';

async function main() {
  console.log('Inspecting v4StateQuoter and PoolManager slots...');

  const client = createPublicClient({
    transport: http(ROBINHOOD_CONFIG.rpcUrl)
  });

  const quoterCode = await client.getCode({ address: ROBINHOOD_CONFIG.v4StateQuoter });
  console.log(`v4StateQuoter code size: ${quoterCode ? quoterCode.length : 0} bytes`);

  // Let's check poolId for HIMS / USDG
  const isUsdg0 = ROBINHOOD_CONFIG.usdg.toLowerCase() < ROBINHOOD_TOKENS.HIMS.toLowerCase();
  const c0 = isUsdg0 ? ROBINHOOD_CONFIG.usdg : ROBINHOOD_TOKENS.HIMS;
  const c1 = isUsdg0 ? ROBINHOOD_TOKENS.HIMS : ROBINHOOD_CONFIG.usdg;

  console.log(`Currency0: ${c0}`);
  console.log(`Currency1: ${c1}`);

  const fees = [500, 3000, 10000];
  const tickSpacings = [10, 60, 200];

  const PM_ABI = parseAbi([
    'function getSlot0(bytes32 id) view returns (uint160 sqrtPriceX96, int24 tick, uint24 protocolFee, uint24 lpFee)',
    'function getLiquidity(bytes32 id) view returns (uint128)'
  ]);

  for (const fee of fees) {
    for (const ts of tickSpacings) {
      const poolId = keccak256(
        encodeAbiParameters(
          parseAbiParameters('address, address, uint24, int24, address'),
          [c0, c1, fee, ts, '0x0000000000000000000000000000000000000000']
        )
      );

      try {
        const slot0 = await client.readContract({
          address: ROBINHOOD_CONFIG.v4PoolManager,
          abi: PM_ABI,
          functionName: 'getSlot0',
          args: [poolId]
        });

        console.log(`Found pool! Fee: ${fee}, TickSpacing: ${ts}, PoolId: ${poolId}`);
        console.log(`  sqrtPriceX96: ${slot0[0]}, tick: ${slot0[1]}`);
      } catch (e: any) {
        // console.log(`Fee ${fee} ts ${ts} not active:`, e.message?.slice(0, 40));
      }
    }
  }
}

main().catch(console.error);
