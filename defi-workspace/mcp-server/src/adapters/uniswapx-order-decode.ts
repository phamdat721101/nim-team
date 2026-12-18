/**
 * UniswapX V3 Dutch order helpers.
 *
 * The public orders API omits `exclusivityOverrideBps`; it only lives inside `encodedOrder`
 * (CosignerData = decayStartBlock, exclusiveFiller, exclusivityOverrideBps, inputOverride, outputOverrides[]).
 * Word-scan: find the 32-byte word equal to decayStartBlock immediately followed by the exclusiveFiller
 * word; the next word is the override bps. A November 2026 census of Base orders found 25 bps on every order.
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

const UINT256_MAX = (1n << 256n) - 1n;

export interface DecayCurve { relativeBlocks?: number[]; relativeAmounts?: string[] }

/**
 * Dutch_V3 amount at `block`, mirroring UniswapX NonlinearDutchDecayLib.decay: startAmount minus the curve delta
 * interpolated over relativeBlocks/relativeAmounts (rounding favours the swapper), then bounded to [min, max].
 * Inputs are bounded [0, maxAmount], outputs [minAmount, uint256 max]: maxAmount/minAmount are caps, not end
 * points. Reading them as end points made zero-input junk orders look like free profit (2026-12-12). Pure.
 */
export function v3DecayedAmount(kind: 'input' | 'output', startAmt: bigint, curve: DecayCurve | undefined,
  decayStartBlock: number, block: number, min: bigint, max: bigint): bigint {
  const bound = (v: bigint) => (v < min ? min : v > max ? max : v);
  const amts = (curve?.relativeAmounts ?? []).map(a => BigInt(a));
  const blocks = (curve?.relativeBlocks ?? []).map(Number);
  if (decayStartBlock >= block || amts.length === 0) return bound(startAmt);
  const d = Math.min(block - decayStartBlock, 65_535);
  let [sp, ep, sa, ea] = [0, blocks[0], 0n, amts[0]];
  if (blocks[0] < d) {
    const i = blocks.findIndex((b, j) => j >= 1 && j < amts.length && b >= d);
    const k = i === -1 ? amts.length - 1 : i;
    [sp, ep, sa, ea] = i === -1 ? [blocks[k], blocks[k], amts[k], amts[k]] : [blocks[k - 1], blocks[k], amts[k - 1], amts[k]];
  }
  let delta = ea;
  if (d < ep) {
    const el = BigInt(d - sp), du = BigInt(ep - sp);
    const down = (x: bigint) => (x * el) / du, up = (x: bigint) => (x * el + du - 1n) / du;
    delta = ea < sa ? sa - (kind === 'input' ? down(sa - ea) : up(sa - ea)) : sa + (kind === 'input' ? up(ea - sa) : down(ea - sa));
  }
  if (delta < 0n) return bound(startAmt - delta);
  return startAmt < delta ? min : bound(startAmt - delta);
}

/** A Dutch leg as the orders API returns it (V2: start/end; V3: start + curve + min/max caps). */
export interface DutchLeg { startAmount: string; endAmount?: string; minAmount?: string; maxAmount?: string; curve?: DecayCurve }

/** The amount a Dutch input/output leg resolves to at `currentPoint`: V3 curve math when the leg has a curve, else linear start→end. */
export function decayedLegAmount(kind: 'input' | 'output', leg: DutchLeg, override: string | undefined,
  currentPoint: number, decayStart: number, decayEnd: number): bigint {
  const start = BigInt(override && override !== '0' ? override : leg.startAmount);
  if (leg.curve?.relativeAmounts?.length) {
    return kind === 'input'
      ? v3DecayedAmount('input', start, leg.curve, decayStart, currentPoint, 0n, leg.maxAmount ? BigInt(leg.maxAmount) : UINT256_MAX)
      : v3DecayedAmount('output', start, leg.curve, decayStart, currentPoint, BigInt(leg.minAmount || 0), UINT256_MAX);
  }
  const end = BigInt((kind === 'input' ? leg.endAmount || leg.maxAmount : leg.endAmount || leg.minAmount) || leg.startAmount);
  return computeDecayedAmount(start, end, currentPoint, decayStart, decayEnd);
}

/**
 * Pricing for a fill's profit, which the filler keeps in the order's output token. Stables and WETH/native are
 * priced directly; any other output token is valued at the order's own exchange rate when its input side is
 * priced. Anything else is unpriced (undefined): the caller must hold, not guess.
 */
export interface FillPricing { stables: string[]; weth: string; ethUsd: number }
export interface FillLegs { inToken: string; inAmt: bigint; outToken: string; outAmt: bigint }
const NATIVE = '0x0000000000000000000000000000000000000000';

function usdPerRaw(token: string, p: FillPricing): number | undefined {
  const t = token.toLowerCase();
  if (p.stables.some(s => s.toLowerCase() === t)) return 1e-6;
  if (t === p.weth.toLowerCase() || t === NATIVE) return p.ethUsd > 0 ? p.ethUsd / 1e18 : undefined;
  return undefined;
}

/** USD per raw unit of the output token, or undefined when neither side of the order is priced. */
export function outTokenUsdPerRaw(o: FillLegs, p: FillPricing): number | undefined {
  const direct = usdPerRaw(o.outToken, p);
  if (direct !== undefined) return direct;
  const inUnit = usdPerRaw(o.inToken, p);
  return inUnit !== undefined && o.outAmt > 0n ? (Number(o.inAmt) * inUnit) / Number(o.outAmt) : undefined;
}

/** USD value of `profitRaw` output-token units, or undefined when unpriced. */
export function fillProfitUsd(profitRaw: bigint, o: FillLegs, p: FillPricing): number | undefined {
  const unit = outTokenUsdPerRaw(o, p);
  return unit === undefined ? undefined : Number(profitRaw) * unit;
}

/** The on-chain minProfit (raw output-token units) worth `floorUsd`, or undefined when unpriced. */
export function fillFloorRaw(floorUsd: number, o: FillLegs, p: FillPricing): bigint | undefined {
  const unit = outTokenUsdPerRaw(o, p);
  return unit === undefined || !(unit > 0) ? undefined : BigInt(Math.ceil(floorUsd / unit));
}
