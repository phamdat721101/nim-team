/**
 * Uniswap v4 Hook Classifier & Dynamic Fee Resolver
 *
 * Implements recommendations from:
 * research/all-defi-protocol/2026-11-14-v4-hooks-liquidity-migration-and-intent-fills/
 *
 * Capabilities:
 * 1. Bitwise permission flag decoding from hook address bits (0x0 to 0x3FFF)
 * 2. Dynamic fee detection (fee & 0x800000)
 * 3. Toxic hook fingerprinting (Signed-quote hooks, Tax tokens, MEV sniper modules)
 * 4. Safe routing gate for flashloans and liquidation collateral swaps
 */

export const HOOK_FLAGS = {
  BEFORE_INITIALIZE: 1 << 13,
  AFTER_INITIALIZE: 1 << 12,
  BEFORE_ADD_LIQUIDITY: 1 << 11,
  AFTER_ADD_LIQUIDITY: 1 << 10,
  BEFORE_REMOVE_LIQUIDITY: 1 << 9,
  AFTER_REMOVE_LIQUIDITY: 1 << 8,
  BEFORE_SWAP: 1 << 7,
  AFTER_SWAP: 1 << 6,
  BEFORE_DONATE: 1 << 5,
  AFTER_DONATE: 1 << 4,
  BEFORE_SWAP_RETURNS_DELTA: 1 << 3,
  AFTER_SWAP_RETURNS_DELTA: 1 << 2,
  AFTER_ADD_LIQUIDITY_RETURNS_DELTA: 1 << 1,
  AFTER_REMOVE_LIQUIDITY_RETURNS_DELTA: 1 << 0
};

export const DYNAMIC_FEE_FLAG = 0x800000;

// Known Fingerprinted Toxic Hooks from Forensic Bytecode Analysis
export const KNOWN_TOXIC_HOOKS: Record<string, { type: 'SIGNED_QUOTE' | 'TAX_HOOK' | 'MEV_MODULE'; desc: string }> = {
  // Signed-quote AMMs (Private off-chain market maker pricing, taker margin = $0.05 or revert)
  '0x4440854b706c9a22f30605a96f103b44b82fc0c4': { type: 'SIGNED_QUOTE', desc: 'Signed-quote off-chain intent AMM (quoteSigner)' },
  // Clanker MEV Launch Hooks (Extracts sniper fees via mevModule)
  '0xb429d62f68bc7f9a2e8c2579ce1f1076b25128cc': { type: 'MEV_MODULE', desc: 'Clanker MEV Sniper-Auction Module' },
  // Token-tax hooks (buy/sell tax eats 5-10% of swap value)
  '0x92878145224e2311f67f2b38038fe0e34c382024': { type: 'TAX_HOOK', desc: 'Memecoin buyFee/sellFee Tax Hook' },
  '0x9fc2bdbb24340d3fca91e0a98dcaeeaa6a6361a4': { type: 'TAX_HOOK', desc: 'Memecoin Tax Hook (taxBps)' },
  '0xa928d829e1a8a294821a37c050f249cf24f5a8a4': { type: 'TAX_HOOK', desc: 'Tax Hook' },
  '0x72530e034e3e3b5e4c6c06a0902c332ef4c628a4': { type: 'TAX_HOOK', desc: 'Tax Hook' }
};

export interface HookClassification {
  hookAddress: string;
  isHooked: boolean;
  isDynamicFee: boolean;
  isSafeForRouting: boolean;
  hookType: 'CLEAN' | 'DYNAMIC_FEE' | 'SIGNED_QUOTE' | 'TAX_HOOK' | 'MEV_MODULE' | 'UNKNOWN_HOOK';
  flags: string[];
  reason: string;
}

/**
 * Classifies a Uniswap v4 pool and hook address
 */
export function classifyV4PoolHook(hookAddress: string, poolFee: number): HookClassification {
  const isHooked = hookAddress !== '0x0000000000000000000000000000000000000000' && hookAddress !== '';
  const isDynamicFee = (poolFee & DYNAMIC_FEE_FLAG) !== 0;

  if (!isHooked) {
    return {
      hookAddress,
      isHooked: false,
      isDynamicFee,
      isSafeForRouting: true,
      hookType: isDynamicFee ? 'DYNAMIC_FEE' : 'CLEAN',
      flags: [],
      reason: isDynamicFee ? 'Hookless pool with dynamic fee (read fee() at block)' : 'Standard clean pool'
    };
  }

  const lowerHook = hookAddress.toLowerCase();

  // Check known toxic registry
  const known = KNOWN_TOXIC_HOOKS[lowerHook];
  if (known) {
    return {
      hookAddress,
      isHooked: true,
      isDynamicFee,
      isSafeForRouting: false,
      hookType: known.type,
      flags: [],
      reason: `Blocked: ${known.desc}`
    };
  }

  // Parse address permission bits (leading 14 bits of 160-bit address)
  const hookInt = BigInt(hookAddress);
  const flagBits = Number(hookInt & 0x3FFFn);

  const activeFlags: string[] = [];
  if (flagBits & HOOK_FLAGS.BEFORE_SWAP) activeFlags.push('BEFORE_SWAP');
  if (flagBits & HOOK_FLAGS.AFTER_SWAP) activeFlags.push('AFTER_SWAP');
  if (flagBits & HOOK_FLAGS.BEFORE_SWAP_RETURNS_DELTA) activeFlags.push('BEFORE_SWAP_RETURNS_DELTA');
  if (flagBits & HOOK_FLAGS.AFTER_SWAP_RETURNS_DELTA) activeFlags.push('AFTER_SWAP_RETURNS_DELTA');

  // If a hook returns delta on swap, it modifies swap amounts in-flight
  const returnsDelta = (flagBits & (HOOK_FLAGS.BEFORE_SWAP_RETURNS_DELTA | HOOK_FLAGS.AFTER_SWAP_RETURNS_DELTA)) !== 0;

  return {
    hookAddress,
    isHooked: true,
    isDynamicFee,
    isSafeForRouting: !returnsDelta, // Safe only if it does not intercept tokens or return deltas
    hookType: isDynamicFee ? 'DYNAMIC_FEE' : 'UNKNOWN_HOOK',
    flags: activeFlags,
    reason: returnsDelta ? 'Risky: Hook modifies swap deltas in-flight' : 'Hook with standard callbacks'
  };
}
