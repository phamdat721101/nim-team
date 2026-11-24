"""Exact Uniswap-v3 tick-crossing analysis over a flashloan_ingest_l2_tickmap_and_reserves snapshot.

Usage: python3 -I l2_clmm_analysis.py <snapshot.json> [...]  -> JSON on stdout

Stdlib only, read-only, key-free. Swaps that leave the snapshot's tick-word coverage
return status HORIZON_EXHAUSTED instead of a number (never extrapolated).
Assumes a WETH(token0, 18)/USDC(token1, 6) pair, as in the reviewed pools.
"""
import json
import math
import sys

Q = 1.0001


def sqrt_at(tick):
    return Q ** (tick / 2)


class Pool:
    def __init__(self, p):
        self.address = p["address"]
        self.fee = p["fee_pips"] / 1e6
        self.tick = p["tick"]
        self.spacing = p["tick_spacing"]
        self.sqrt = int(p["sqrt_price_x96"]) / 2**96
        self.L = int(p["liquidity"])
        self.dec_shift = 10 ** (p["decimals0"] - p["decimals1"])
        self.ticks = sorted((t["tick"], int(t["liquidity_net"])) for t in p["ticks"])
        # coverage bounds: one bitmap word = 256 * spacing ticks
        self.lo = p["word_min"] * 256 * self.spacing
        self.hi = (p["word_max"] + 1) * 256 * self.spacing - 1

    def price(self, sqrt=None):
        s = self.sqrt if sqrt is None else sqrt
        return s * s * self.dec_shift  # USDC per WETH

    def swap(self, amount_in, zero_for_one):
        """amount_in in raw units of the input token. Returns (amount_out_raw, end_sqrt, status)."""
        s, L, rem, out = self.sqrt, self.L, amount_in * (1 - self.fee), 0.0
        if zero_for_one:  # sell WETH, price falls
            nxt = [t for t in reversed(self.ticks) if t[0] <= self.tick]
            for t, net in nxt + [(self.lo, 0)]:
                st = sqrt_at(t)
                need = L * (1 / st - 1 / s) if L > 0 else math.inf
                if rem <= need:
                    ns = 1 / (1 / s + rem / L)
                    return out + L * (s - ns), ns, "OK"
                out += L * (s - st)
                rem -= need
                s = st
                if t == self.lo:
                    return out, s, "HORIZON_EXHAUSTED"
                L -= net
        else:  # sell USDC, price rises
            nxt = [t for t in self.ticks if t[0] > self.tick]
            for t, net in nxt + [(self.hi, 0)]:
                st = sqrt_at(t)
                need = L * (st - s) if L > 0 else math.inf
                if rem <= need:
                    ns = s + rem / L
                    return out + L * (1 / s - 1 / ns), ns, "OK"
                out += L * (1 / s - 1 / st)
                rem -= need
                s = st
                if t == self.hi:
                    return out, s, "HORIZON_EXHAUSTED"
                L += net
        return out, s, "OK"

    def depth_usd(self, bps):
        """USDC needed to move price up by `bps` (buy-side depth)."""
        target = self.sqrt * math.sqrt(1 + bps / 1e4)
        s, L, cost = self.sqrt, self.L, 0.0
        for t, net in [t for t in self.ticks if t[0] > self.tick] + [(self.hi, 0)]:
            st = min(sqrt_at(t), target)
            cost += L * (st - s)
            s = st
            if s >= target or t == self.hi:
                break
            L += net
        return cost / 1e6


def with_state(pool, sqrt):
    """Copy of pool after its price moved to `sqrt` (liquidity re-derived from tick list)."""
    q = Pool.__new__(Pool)
    q.__dict__.update(pool.__dict__)
    q.sqrt = sqrt
    q.tick = math.floor(math.log(sqrt * sqrt) / math.log(Q))
    a, b = sorted((pool.tick, q.tick))
    sign = -1 if q.tick < pool.tick else 1
    L = pool.L
    for t, net in pool.ticks:
        if a < t <= b:
            L += sign * net
    q.L = L
    return q


def analyse(path):
    snap = json.load(open(path))
    data = snap["data"]
    payload = data["payload"]
    cheap_fee, deep_fee = sorted((Pool(p) for p in payload["pools"]), key=lambda p: p.fee)
    px = cheap_fee.price()
    gap_ticks = abs(cheap_fee.tick - deep_fee.tick)
    gap_bps = abs(deep_fee.price() / cheap_fee.price() - 1) * 1e4
    toll_bps = (cheap_fee.fee + deep_fee.fee) * 1e4
    out = {
        "network": payload["network"],
        "block": int(payload["block"]["number"], 16),
        "issued_at": data["issued_at"],
        "content_hash": data["content_hash"],
        "execution": snap["execution"],
        "spot_gap_ticks": gap_ticks,
        "spot_gap_bps": round(gap_bps, 2),
        "round_trip_fee_bps": round(toll_bps, 1),
        "net_at_rest_bps": round(gap_bps - toll_bps, 2),
        "pools": [],
        "impact": [],
        "split_vs_single": [],
        "trigger_backrun": [],
    }
    for p in (cheap_fee, deep_fee):
        out["pools"].append({
            "address": p.address, "fee_bps": p.fee * 1e4, "tick": p.tick, "price_usdc": round(p.price(), 4),
            "active_liquidity": str(p.L), "initialized_ticks": len(p.ticks),
            "coverage_ticks": [p.lo, p.hi],
            "buy_depth_usd": {f"{b}bp": round(p.depth_usd(b)) for b in (5, 10, 25, 50, 100)},
        })
    # cost of buying WETH with USDC in one pool, vs the best spot of the pair (fee + impact + cross-pool gap)
    best_spot = min(cheap_fee.price(), deep_fee.price())
    for usd in (1_000, 10_000, 50_000, 100_000, 250_000):
        row = {"size_usd": usd}
        for tag, p in (("cheap_fee", cheap_fee), ("deep_liq", deep_fee)):
            weth, _, st = p.swap(usd * 1e6, False)
            eff = usd / (weth / 1e18) if weth else math.inf
            row[tag] = {"status": st, "cost_vs_best_spot_bps": round((eff / best_spot - 1) * 1e4, 2),
                        "impact_only_bps": round((eff / p.price() - 1) * 1e4 - p.fee * 1e4, 2)}
        out["impact"].append(row)
    # optimal 2-way split of a USDC buy across both pools (grid 0..100 %)
    for usd in (10_000, 50_000, 100_000, 250_000):
        best = None
        for w in range(0, 101, 2):
            a = cheap_fee.swap(usd * w / 100 * 1e6, False)
            b = deep_fee.swap(usd * (100 - w) / 100 * 1e6, False)
            if "HORIZON_EXHAUSTED" in (a[2], b[2]):
                continue
            weth = (a[0] + b[0]) / 1e18
            if best is None or weth > best[1]:
                best = (w, weth)
        singles = {k: p.swap(usd * 1e6, False)[0] / 1e18 for k, p in (("cheap_fee", cheap_fee), ("deep_liq", deep_fee))}
        top_single = max(singles.values())
        out["split_vs_single"].append({
            "size_usd": usd,
            "best_cheap_fee_pct": best[0] if best else None,
            "split_weth": round(best[1], 6) if best else None,
            "best_single_weth": round(top_single, 6),
            "split_gain_bps": round((best[1] / top_single - 1) * 1e4, 2) if best else None,
        })
    # trigger: exogenous WETH sell of X USD into one pool (each pool in turn), then back-run:
    # buy WETH in the triggered pool with S USDC, sell it in the other pool. Profit before gas & lender fee.
    for victim, other in ((cheap_fee, deep_fee), (deep_fee, cheap_fee)):
        for trig in (25_000, 50_000, 100_000, 250_000, 500_000):
            row = {"trigger_pool_fee_bps": victim.fee * 1e4, "trigger_usd": trig}
            _, s_after, st = victim.swap(trig / px * 1e18, True)
            if st != "OK":
                out["trigger_backrun"].append({**row, "status": st})
                continue
            moved = with_state(victim, s_after)
            row["gap_after_bps"] = round((other.price() / moved.price() - 1) * 1e4, 2)  # > 0: triggered pool cheaper
            best = (0, 0.0)
            for s_usd in [500 * 1.25 ** k for k in range(0, 40)]:
                weth, _, s1 = moved.swap(s_usd * 1e6, False)
                usdc, _, s2 = other.swap(weth, True)
                if "HORIZON_EXHAUSTED" in (s1, s2):
                    break
                pnl = usdc / 1e6 - s_usd
                if pnl > best[1]:
                    best = (s_usd, pnl)
            row["optimal_backrun_usd"] = round(best[0])
            row["gross_profit_usd"] = round(best[1], 2)
            out["trigger_backrun"].append(row)
    return out


if __name__ == "__main__":
    print(json.dumps([analyse(p) for p in sys.argv[1:]], indent=1))
