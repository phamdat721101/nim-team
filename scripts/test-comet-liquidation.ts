import { createPublicClient, http, parseAbi } from 'viem';
import { base } from 'viem/chains';
import { fetchScaledMorphoPositions } from './unified-tri-chain-sentinel.js';

const COMET_ABI = parseAbi([
  'function isLiquidatable(address account) view returns (bool)',
  'function borrowBalanceOf(address account) view returns (uint256)',
  'function collateralBalanceOf(address account, address asset) view returns (uint128)'
]);

async function checkCometBorrowers() {
  const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const cometUsdc = '0xb125E6687d4313864e53df431d5425969c15Eb2F' as const;
  const cometWeth = '0x46e6b214b524310239732D51387075E0e70970bf' as const;

  const positions = await fetchScaledMorphoPositions();
  const baseBorrowers = Array.from(new Set(positions.map(p => p.user.address as `0x${string}`)));

  console.log(`Checking ${baseBorrowers.length} top Base borrowers on Compound Comet...`);

  for (const b of baseBorrowers) {
    try {
      const [borrowUsdc, isLiqUsdc, borrowWeth, isLiqWeth] = await Promise.all([
        client.readContract({ address: cometUsdc, abi: COMET_ABI, functionName: 'borrowBalanceOf', args: [b] }).catch(() => 0n),
        client.readContract({ address: cometUsdc, abi: COMET_ABI, functionName: 'isLiquidatable', args: [b] }).catch(() => false),
        client.readContract({ address: cometWeth, abi: COMET_ABI, functionName: 'borrowBalanceOf', args: [b] }).catch(() => 0n),
        client.readContract({ address: cometWeth, abi: COMET_ABI, functionName: 'isLiquidatable', args: [b] }).catch(() => false)
      ]);

      if (borrowUsdc > 0n || borrowWeth > 0n) {
        console.log(`\n  Target ${b} active on Comet!`);
        console.log(`    USDC Borrow: ${(Number(borrowUsdc) / 1e6).toFixed(2)} | Liquidatable: ${isLiqUsdc}`);
        console.log(`    WETH Borrow: ${(Number(borrowWeth) / 1e18).toFixed(4)} | Liquidatable: ${isLiqWeth}`);
      }
    } catch {}
  }
  console.log('Comet borrower check complete.');
}

checkCometBorrowers().catch(console.error);
