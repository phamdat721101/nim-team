import { createPublicClient, http, parseAbi } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const AERO_SLOT0_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)'
]);

const UNI_SLOT0_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)'
]);

async function main() {
  const [slotAero, slotUni] = await Promise.all([
    client.readContract({ address: '0x2a430bebd2082d8e05d56d64dede8944279bbc24', abi: AERO_SLOT0_ABI, functionName: 'slot0' }),
    client.readContract({ address: '0xd0b53D9277642d899DF5C87A3966A349A798F224', abi: UNI_SLOT0_ABI, functionName: 'slot0' })
  ]);
  console.log('Aerodrome tick:', slotAero[1]);
  console.log('Uniswap tick:  ', slotUni[1]);
  console.log('Dislocation:   ', Math.abs(slotAero[1] - slotUni[1]), 'ticks');
}
main().catch(console.error);
