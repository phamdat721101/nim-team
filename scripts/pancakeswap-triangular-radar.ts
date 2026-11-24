import { createPublicClient, http, slice, getAddress, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

// Factories
const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const CAMELOT_FACTORY = getAddress('0x1a3c9b1d2f0529d97f2afc5136cc23e58f1fd35b');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');

// Tokens
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const ARB = getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');

const factoryAbi = [{
  type: 'function',
  name: 'getPool',
  inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }, { name: 'fee', type: 'uint24' }],
  outputs: [{ name: 'pool', type: 'address' }],
  stateMutability: 'view'
}] as const;

const camelotFactoryAbi = [{
  type: 'function',
  name: 'poolByPair',
  inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }],
  outputs: [{ name: 'pool', type: 'address' }],
  stateMutability: 'view'
}] as const;

async function checkTriangle(pairName: string, t0: `0x${string}`, t1: `0x${string}`, uniFee: number, pancakeFee: number, scale: number) {
  const [uPool, cPool, pPool] = await Promise.all([
    client.readContract({ address: UNI_FACTORY, abi: factoryAbi, functionName: 'getPool', args: [t0, t1, uniFee] }),
    client.readContract({ address: CAMELOT_FACTORY, abi: camelotFactoryAbi, functionName: 'poolByPair', args: [t0, t1] }),
    client.readContract({ address: PANCAKE_FACTORY, abi: factoryAbi, functionName: 'getPool', args: [t0, t1, pancakeFee] })
  ]);

  console.log(`\n================================================================================`);
  console.log(`TRIANGULAR RADAR: ${pairName}`);
  console.log(`================================================================================`);
  console.log(`  - Uniswap Pool (${uniFee}):      ${uPool}`);
  console.log(`  - Camelot Pool:                ${cPool}`);
  console.log(`  - PancakeSwap Pool (${pancakeFee}):  ${pPool}`);

  const [uRes, cRes, pRes] = await Promise.allSettled([
    client.call({ to: uPool, data: '0x3850c7bd' }),
    client.call({ to: cPool, data: '0xe76c01e4' }),
    client.call({ to: pPool, data: '0x3850c7bd' })
  ]);

  let uPrice = 0, cPrice = 0, pPrice = 0;
  if (uRes.status === 'fulfilled' && uRes.value.data) {
    const tick = Number(BigInt.asIntN(256, BigInt(slice(uRes.value.data, 32, 64))));
    uPrice = Math.pow(1.0001, tick) * scale;
  }
  if (cRes.status === 'fulfilled' && cRes.value.data) {
    const tick = Number(BigInt.asIntN(256, BigInt(slice(cRes.value.data, 32, 64))));
    cPrice = Math.pow(1.0001, tick) * scale;
  }
  if (pRes.status === 'fulfilled' && pRes.value.data) {
    const tick = Number(BigInt.asIntN(256, BigInt(slice(pRes.value.data, 32, 64))));
    pPrice = Math.pow(1.0001, tick) * scale;
  }

  console.log(`\n  Live Prices:`);
  console.log(`    Uniswap v3:     $${uPrice.toFixed(4)}`);
  console.log(`    Camelot v3:     $${cPrice.toFixed(4)}`);
  console.log(`    PancakeSwap v3: $${pPrice.toFixed(4)}`);

  console.log(`\n  Route Spreads (Round-trip fee: ~10-12 bps):`);
  if (uPrice && cPrice) {
    const s = Math.abs(uPrice - cPrice) / Math.min(uPrice, cPrice) * 10000;
    console.log(`    Route 1: Uniswap <-> Camelot:     ${s.toFixed(1)} bps ${s >= 12 ? '🚨 PROFITABLE!' : ''}`);
  }
  if (uPrice && pPrice) {
    const s = Math.abs(uPrice - pPrice) / Math.min(uPrice, pPrice) * 10000;
    console.log(`    Route 2: Uniswap <-> PancakeSwap: ${s.toFixed(1)} bps ${s >= 10 ? '🚨 PROFITABLE!' : ''}`);
  }
  if (cPrice && pPrice) {
    const s = Math.abs(cPrice - pPrice) / Math.min(cPrice, pPrice) * 10000;
    console.log(`    Route 3: Camelot <-> PancakeSwap: ${s.toFixed(1)} bps ${s >= 12 ? '🚨 PROFITABLE!' : ''}`);
  }
}

async function run() {
  await checkTriangle('WETH / USDC', WETH, USDC, 500, 500, 1e12);
  await checkTriangle('ARB / USDC', ARB, USDC, 500, 500, 1e12);
  await checkTriangle('WBTC / WETH', WBTC, WETH, 500, 500, 1e-10);
}

run().catch(console.error);
