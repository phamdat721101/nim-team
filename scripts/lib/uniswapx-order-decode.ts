/**
 * UniswapX V3 Dutch order helpers shared by the lane-6 engine and defi-workspace.
 *
 * The public orders API omits `exclusivityOverrideBps`; it only lives inside `encodedOrder`
 * (CosignerData = decayStartBlock, exclusiveFiller, exclusivityOverrideBps, inputOverride, outputOverrides[]).
 * Word-scan: find the 32-byte word equal to decayStartBlock immediately followed by the exclusiveFiller
 * word; the next word is the override bps. Same method as the Nov census backfill
 * (research/all-defi-protocol/2026-11-22-lane4-…/evidence/nov-uniswapx/backfill.py) — 25 bps on every order seen.
 */
export function decodeExclusivityOverrideBps(
  encodedOrder: string,
  decayStartBlock: number | undefined,
  exclusiveFiller: string | undefined,
): number | undefined {
  if (!decayStartBlock || !exclusiveFiller || !/^0x[0-9a-fA-F]*$/.test(encodedOrder)) return undefined;
  const hex = encodedOrder.slice(2);
  const want = decayStartBlock.toString(16).padStart(64, '0');
  const filler = exclusiveFiller.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  // Offset 0: a bare encodedOrder. Offset 8: the order embedded in calldata after a 4-byte selector.
  for (const start of [0, 8]) {
    for (let i = start; i + 192 <= hex.length; i += 64) {
      if (hex.slice(i, i + 64) !== want) continue;
      if (hex.slice(i + 64, i + 128).toLowerCase() !== filler) continue;
      const bps = parseInt(hex.slice(i + 128, i + 192), 16);
      if (Number.isFinite(bps) && bps <= 10_000) return bps;
    }
  }
  return undefined;
}

/**
 * Decode `OrderInfo.deadline` (Unix seconds) from an ABI-encoded UniswapX Dutch V3 `encodedOrder`.
 * The public `/v2/orders` API omits top-level `deadline` on V3 Dutch orders; inside `encodedOrder`,
 * `OrderInfo` starts at word 8 (`reactor`, `swapper`, `nonce`, `deadline` at word 11).
 */
export function decodeOrderDeadline(encodedOrder: string | undefined): number | undefined {
  if (!encodedOrder || !/^0x[0-9a-fA-F]*$/.test(encodedOrder)) return undefined;
  const hex = encodedOrder.slice(2);
  for (const start of [0, 8]) {
    const idx = start + 11 * 64;
    if (idx + 64 <= hex.length) {
      const word = hex.slice(idx, idx + 64);
      if (/^0{48}[0-9a-fA-F]{16}$/.test(word)) {
        const ts = parseInt(word, 16);
        if (ts >= 1_700_000_000 && ts <= 2_200_000_000) return ts;
      }
    }
  }
  return undefined;
}

/** Linear Dutch decay between start and end (block- or time-indexed). Pure. */
export function computeDecayedAmount(startAmt: bigint, endAmt: bigint, currentPoint: number, decayStart: number, decayEnd: number): bigint {
  if (decayStart <= 0 || currentPoint <= decayStart) return startAmt;
  if (decayEnd <= decayStart || currentPoint >= decayEnd) return endAmt;
  const elapsed = BigInt(currentPoint - decayStart);
  const duration = BigInt(decayEnd - decayStart);
  return startAmt >= endAmt
    ? startAmt - ((startAmt - endAmt) * elapsed) / duration
    : startAmt + ((endAmt - startAmt) * elapsed) / duration;
}
