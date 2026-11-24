#!/usr/bin/env python3
"""Entry-signal scanner for two-pool flashloan arbs on Arbitrum (stdlib only, read-only, key-free).

Ranks every same-pair pool combination across Uniswap v3 / PancakeSwap v3 / Camelot v3 by the
profit an arb could actually extract, not by the raw tick gap:

    net   = P_hi / P_lo - 1 - fee_lo - fee_hi              (direction-aware fees; Camelot fee is dynamic)
    D_i   = L_i * sqrtP_i / 2  (token1 units -> USD)       in-range depth: USD to move pool i's price 100%
    y*    = net / (1/D_lo + 1/D_hi)                        optimal notional
    pi*   = net^2 / (2 * (1/D_lo + 1/D_hi))                max profit before gas
    edge  = pi* - gas                                      enter only if > 0 (then confirm with exact quoter)

  now                         score the current block; print candidates ranked by edge
  backtest [--hours H]        replay Swap/Mint/Burn/Fee events over the last H hours (default 6) and report
                              when edge > 0 windows opened, what triggered them, how long they lasted and
                              who closed them -> the daily entry-factor evidence
  options: --gas USD (default 0.02, measured 2-leg flash tx cost) --pairs WETH/USDC,ARB/USDC,...

Depth is an in-range estimate (no tick crossing); it overstates y* when y* exceeds the active range.
"""
import json
import os
import statistics
import sys
import time
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_round import _addr, call, rpc  # noqa: E402  (shared RPC helpers)

TOKENS = {"USDC": ("0xaf88d065e77c8cc2239327c5edb3a432268e5831", 6), "USDT0": ("0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9", 6),
          "WETH": ("0x82af49447d8a07e3bd95bd0d56f35241523fbab1", 18), "ARB": ("0x912ce59144191c1204e64559fe8253a0e49e6548", 18),
          "WBTC": ("0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f", 8), "wstETH": ("0x5979d7b546e38e414f7e9822514be443a4800529", 18)}
PAIRS = ["WETH/USDC", "WETH/USDT0", "WETH/ARB", "ARB/USDC", "WBTC/WETH", "USDC/USDT0", "wstETH/WETH"]
VENUES = [("uni", "0x1f98431c8ad98523631ae4a59f267346ea31f984", (100, 500, 3000, 10000)),
          ("pcs", "0x0bfbcf9fa4f9c56b0f40a671ad40e0805a091865", (100, 500, 2500, 10000)),
          ("cam", "0x1a3c9b1d2f0529d97f2afc5136cc23e58f1fd35b", None)]
SWAP_UNI = "0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67"  # Uniswap + Camelot(Algebra)
SWAP_PCS = "0x19b47279256b2a23a1665c810c8d55a1758940ee09377d4f8d26497a3577dc83"
MINT = "0x7a53080ba414158be7ec69b987b5fb7d07dee101fe85488f0853ae16239d0bde"
BURN = "0x0c396cd989a39f4459b5fa1aed6a9a8dcdbc45908acfd67e028cd568da98982c"
CAM_FEE = "0x8a89de7085"  # Algebra Fee(uint16 feeZto, uint16 feeOtz), matched by prefix
Q96 = 2 ** 96
CHUNK = 10000


def _w(a):
    return a[2:].lower().rjust(64, "0")


def _int(word, bits=256):
    v = int(word, 16)
    return v - 2 ** bits if v >= 2 ** (bits - 1) else v


def discover(pair):
    a, b = pair.split("/")
    t0, t1 = sorted([TOKENS[a][0], TOKENS[b][0]])
    pools = []
    for venue, factory, fees in VENUES:
        if fees is None:
            r = call(factory, "0xd9a641e1" + _w(t0) + _w(t1))
            cand = [(venue, None, r)]
        else:
            cand = [(f"{venue}{f}", f, call(factory, "0x1698ee82" + _w(t0) + _w(t1) + hex(f)[2:].rjust(64, "0"))) for f in fees]
        for name, fee, r in cand:
            if r and int(r, 16):
                pools.append({"name": name, "pool": _addr(r), "fee": fee / 1e6 if fee else None})
    sym = {TOKENS[s][0]: s for s in (a, b)}
    return {"pair": pair, "token0": sym[t0], "token1": sym[t1], "dec0": TOKENS[sym[t0]][1], "dec1": TOKENS[sym[t1]][1], "pools": pools}


def usd_prices():
    """Token USD prices from the deepest Uniswap 5 bp pools at the current block."""
    def price1per0(pool, d0, d1):
        sq = int(call(pool, "0x3850c7bd")[2:66], 16)
        return (sq / Q96) ** 2 * 10 ** (d0 - d1)
    weth = price1per0("0xc6962004f452be9203591991d15f6b388e09e8d0", 18, 6)            # WETH/USDC
    arb = price1per0("0xb0f6ca40411360c03d41c5ffc5f179b8403cdcf8", 18, 6)             # ARB/USDC
    wbtc_in_weth = price1per0("0x2f5e87c9312fa29aed5c179e456625d79015299c", 8, 18)    # WBTC/WETH
    wst_in_weth = price1per0("0xb93f8a075509e71325c1c2fc8fa6a75f2d536a13", 18, 18)    # wstETH/WETH
    return {"USDC": 1.0, "USDT0": 1.0, "WETH": weth, "ARB": arb, "WBTC": wbtc_in_weth * weth, "wstETH": wst_in_weth * weth}


def live_state(p):
    """Current sqrtP / tick / L / direction fees of one pool."""
    raw = call(p["pool"], "0x3850c7bd") if p["fee"] is not None else call(p["pool"], "0xe76c01e4")
    liq = call(p["pool"], "0x1a686502")
    if not raw or not liq or len(raw) < 130:
        return None
    st = {"sqrt": int(raw[2:66], 16), "tick": _int(raw[66:130], 24), "L": int(liq, 16)}
    if p["fee"] is not None:
        st["fee_zto"] = st["fee_otz"] = p["fee"]
    else:  # Algebra globalState: price, tick, feeZto, feeOtz, ...
        st["fee_zto"], st["fee_otz"] = int(raw[130:194], 16) / 1e6, int(raw[194:258], 16) / 1e6
    return st


def score(meta, a, b, sa, sb, usd, gas):
    """Edge of the best direction between pools a and b (state dicts sa, sb)."""
    if not sa["L"] or not sb["L"]:
        return None
    pa, pb = (sa["sqrt"] / Q96) ** 2, (sb["sqrt"] / Q96) ** 2
    (lo, slo), (hi, shi) = ((a, sa), (b, sb)) if pa < pb else ((b, sb), (a, sa))
    plo, phi = min(pa, pb), max(pa, pb)
    # token0 is cheap on `lo`: buy token0 there (token1 -> token0 = one-to-zero), sell on `hi` (zero-to-one)
    gap = phi / plo - 1
    net = gap - slo["fee_otz"] - shi["fee_zto"]
    u1 = usd[meta["token1"]] / 10 ** meta["dec1"]
    d_lo = slo["L"] * (slo["sqrt"] / Q96) / 2 * u1
    d_hi = shi["L"] * (shi["sqrt"] / Q96) / 2 * u1
    if d_lo <= 0 or d_hi <= 0:
        return None
    inv = 1 / d_lo + 1 / d_hi
    y = max(net, 0) / inv
    pi = max(net, 0) ** 2 / (2 * inv)
    return {"pair": meta["pair"], "buy": lo, "sell": hi, "gap_bps": round(gap * 1e4, 2), "net_bps": round(net * 1e4, 2),
            "depth_buy_usd": round(d_lo, 0), "depth_sell_usd": round(d_hi, 0), "y_star_usd": round(y, 2),
            "pi_star_usd": round(pi, 6), "edge_usd": round(pi - gas, 6)}


def cmd_now(pairs, gas):
    usd = usd_prices()
    block = int(rpc("eth_blockNumber", []), 16)
    rows = []
    for pair in pairs:
        meta = discover(pair)
        states = {p["name"]: s for p in meta["pools"] if (s := live_state(p))}
        names = sorted(states)
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                r = score(meta, a, b, states[a], states[b], usd, gas)
                if r and r["net_bps"] > 0:
                    rows.append(r)
    rows.sort(key=lambda r: r["edge_usd"], reverse=True)
    print(json.dumps({"block": block, "gas_usd": gas, "prices": {k: round(v, 4) for k, v in usd.items()}, "candidates_net_positive": len(rows),
                      "candidates_edge_positive": sum(r["edge_usd"] > 0 for r in rows)}))
    for r in rows:
        print(json.dumps(r))


def fetch_logs(addrs, start, end):
    out, b, step = [], start, CHUNK
    while b <= end:
        hi = min(b + step - 1, end)
        try:
            out += rpc("eth_getLogs", [{"address": addrs, "fromBlock": hex(b), "toBlock": hex(hi)}])
            b = hi + 1
        except RuntimeError:
            if step <= 500:
                raise
            step //= 2
    out.sort(key=lambda lg: (int(lg["blockNumber"], 16), int(lg["logIndex"], 16)))
    return out


def block_time(b, cache={}):
    if b not in cache:
        cache[b] = int(rpc("eth_getBlockByNumber", [hex(b), False])["timestamp"], 16)
    return cache[b]


def cmd_backtest(pairs, gas, hours):
    usd = usd_prices()
    head = int(rpc("eth_blockNumber", []), 16)
    t_head = block_time(head)
    start = head - 40000
    blocks_per_s = 40000 / max(1, t_head - block_time(start))
    start = head - int(hours * 3600 * blocks_per_s)
    t0 = time.time()
    windows, summary = [], []
    for pair in pairs:
        meta = discover(pair)
        by_addr = {p["pool"]: p for p in meta["pools"]}
        state = {}  # name -> state; only known after the pool's first swap in the window
        for p in meta["pools"]:
            if p["fee"] is None:  # Camelot: seed dynamic fee from the current block (L/price come from first swap)
                s = live_state(p)
                p["seed_fee"] = (s["fee_zto"], s["fee_otz"]) if s else (0.0025, 0.0025)
        logs = fetch_logs(list(by_addr), start, head)
        open_w, n_blocks, net_pos_blocks, edge_pos_blocks = {}, 0, 0, 0
        by_block = defaultdict(list)
        for lg in logs:
            by_block[int(lg["blockNumber"], 16)].append(lg)
        for blk in sorted(by_block):
            evs = by_block[blk]
            touched, trig = set(), []
            txs_by_pool = defaultdict(set)
            for lg in evs:
                p = by_addr[lg["address"].lower()]
                name, t0p, data = p["name"], lg["topics"][0], lg["data"][2:]
                st = state.get(name)
                if t0p in (SWAP_UNI, SWAP_PCS):
                    a0, a1 = _int(data[0:64]), _int(data[64:128])
                    fz, fo = (st["fee_zto"], st["fee_otz"]) if st else ((p["fee"], p["fee"]) if p["fee"] is not None else p["seed_fee"])
                    state[name] = {"sqrt": int(data[128:192], 16), "L": int(data[192:256], 16), "tick": _int(data[256:320], 24),
                                   "fee_zto": fz, "fee_otz": fo}
                    touched.add(name)
                    txs_by_pool[name].add(lg["transactionHash"])
                    trig.append({"pool": name, "usd": round(abs(a1) / 10 ** meta["dec1"] * usd[meta["token1"]], 2),
                                 "side": "buy_token0" if a0 < 0 else "sell_token0", "tx": lg["transactionHash"]})
                elif t0p.startswith(CAM_FEE) and p["fee"] is None:
                    fz, fo = int(data[0:64], 16) / 1e6, int(data[64:128], 16) / 1e6
                    p["seed_fee"] = (fz, fo)
                    if st:
                        st["fee_zto"], st["fee_otz"] = fz, fo
                elif t0p in (MINT, BURN) and st and len(lg["topics"]) == 4:
                    lo_t, hi_t = _int(lg["topics"][2][-6:], 24), _int(lg["topics"][3][-6:], 24)
                    amount = int(data[64:128] if t0p == MINT else data[0:64], 16)
                    if lo_t <= st["tick"] < hi_t:
                        st["L"] = max(0, st["L"] + (amount if t0p == MINT else -amount))
                        touched.add(name)
                        trig.append({"pool": name, "usd": None, "side": "mint" if t0p == MINT else "burn", "tx": lg["transactionHash"]})
            if not touched:
                continue
            n_blocks += 1
            names = sorted(state)
            any_net = any_edge = False
            for i, a in enumerate(names):
                for b in names[i + 1:]:
                    key = (a, b)
                    r = score(meta, a, b, state[a], state[b], usd, gas)
                    if r and r["net_bps"] > 0:
                        any_net = True
                    if r and r["edge_usd"] > 0:
                        any_edge = True
                        if key not in open_w:
                            open_w[key] = {"pair": pair, "pools": f"{r['buy']}->{r['sell']}", "open_block": blk,
                                           "trigger": [t for t in trig if t["pool"] in key] or trig, "max": r}
                        elif r["edge_usd"] > open_w[key]["max"]["edge_usd"]:
                            open_w[key]["max"] = r
                    elif key in open_w and (a in touched or b in touched):
                        w = open_w.pop(key)
                        both = txs_by_pool[a] & txs_by_pool[b]
                        w.update({"close_block": blk, "blocks_open": blk - w["open_block"],
                                  "seconds_open": block_time(blk) - block_time(w["open_block"]),
                                  "closed_by": "atomic_arb_both_pools" if both else "one_sided_flow"})
                        windows.append(w)
            net_pos_blocks += any_net
            edge_pos_blocks += any_edge
        for key, w in open_w.items():
            w.update({"close_block": None, "blocks_open": head - w["open_block"], "seconds_open": None, "closed_by": "still_open"})
            windows.append(w)
        mine = [w for w in windows if w["pair"] == pair]
        summary.append({"pair": pair, "pools": len(meta["pools"]), "events": len(logs), "active_blocks": n_blocks,
                        "pct_blocks_tickgap_over_fees": round(100 * net_pos_blocks / max(1, n_blocks), 2),
                        "pct_blocks_edge_over_gas": round(100 * edge_pos_blocks / max(1, n_blocks), 2),
                        "windows": len(mine), "sum_max_edge_usd": round(sum(w["max"]["edge_usd"] for w in mine), 4)})
    print(json.dumps({"head": head, "start": start, "hours": hours, "blocks_per_s": round(blocks_per_s, 2), "gas_usd": gas,
                      "prices": {k: round(v, 4) for k, v in usd.items()}, "runtime_s": round(time.time() - t0, 1)}))
    for s in summary:
        print(json.dumps({"summary": s}))
    for w in windows:
        print(json.dumps({"window": w}))
    closed = [w for w in windows if w["seconds_open"] is not None]
    trig = Counter(t["side"] for w in windows for t in w["trigger"][:1])
    agg = {"windows": len(windows), "edge_sum_usd": round(sum(w["max"]["edge_usd"] for w in windows), 4),
           "median_seconds_open": statistics.median([w["seconds_open"] for w in closed]) if closed else None,
           "closed_by": dict(Counter(w["closed_by"] for w in windows)), "first_trigger_kind": dict(trig),
           "trigger_usd_median": statistics.median([t["usd"] for w in windows for t in w["trigger"][:1] if t["usd"]] or [0])}
    print(json.dumps({"aggregate": agg}))


def main():
    args = sys.argv[1:]
    if not args or args[0] not in ("now", "backtest"):
        sys.exit(__doc__)
    opt = {k: v for k, v in zip(args[1::2], args[2::2])}
    gas = float(opt.get("--gas", 0.02))
    pairs = opt["--pairs"].split(",") if "--pairs" in opt else PAIRS
    if args[0] == "now":
        cmd_now(pairs, gas)
    else:
        cmd_backtest(pairs, gas, float(opt.get("--hours", 6)))


if __name__ == "__main__":
    main()
