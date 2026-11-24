#!/usr/bin/env python3
"""Ground-truth verifier for flashloan daily-report rows (stdlib only, read-only, key-free).

Every P&L / hop / pool number in a daily report MUST come from this tool, never from an
agent's own narrative. It decodes what actually happened on-chain:

  arb   <tx...>    Arbitrum One: borrow, swap legs, hop count, same-pool round-trips,
                   operator sweep, PREFUND detection (operator money parked in the executor
                   before the trade), real trade P&L = sweep - prefund, gas.
  sui   <digest...> Sui mainnet (GraphQL): status, checkpoint, sender net balance change, gas,
                   flash-borrow + swap event counts.
  pools <addr...>  Arbitrum V3-style pool status now: venue, pair, fee tier, active liquidity, tick,
                   price; plus one GAP row per pair quoted on >=2 pools (tick gap - fees = gross edge).
  lenders          Morpho Blue 0%-fee flash inventory (USDC, USDT0, WETH, WBTC) on Arbitrum now.

Output: one JSON object per line (append to the day's onchain-verify.jsonl).
Usage:   python3 -I verify_round.py arb 0xabc... 0xdef...
"""
import json
import sys
import urllib.error
import urllib.request

ARB_RPC = "https://arb1.arbitrum.io/rpc"
SUI_GQL = "https://graphql.mainnet.sui.io/graphql"
UA = {"content-type": "application/json", "user-agent": "curl/8.4.0"}
TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"
LENDERS = {"0x6c247b1f6182318877311737bac0844baa518f5e": "morpho-blue",
           "0x794a61358d6845594f94dc1db02a252b5b4814ad": "aave-v3",
           "0xba12222222228d8ba445958a75a0704d566bf2c8": "balancer-v2"}
STABLES = {"USDC", "USDT", "USD₮0", "USDC.e", "DAI"}
WETH_USDC_POOL = "0xc6962004f452be9203591991d15f6b388e09e8d0"  # Uniswap v3 WETH/USDC 5 bps
PREFUND_WINDOW = 2000  # blocks (~8 min on Arbitrum); R8 prefund landed 476 blocks earlier
FACTORIES = {"0x1f98431c8ad98523631ae4a59f267346ea31f984": "uniswap-v3",
             "0x0bfbcf9fa4f9c56b0f40a671ad40e0805a091865": "pancakeswap-v3",
             "0x1a3c9b1d2f0529d97f2afc5136cc23e58f1fd35b": "camelot-v3"}
FLASH_ASSETS = {"USDC": "0xaf88d065e77c8cc2239327c5edb3a432268e5831", "USDT0": "0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9",
                "WETH": "0x82af49447d8a07e3bd95bd0d56f35241523fbab1", "WBTC": "0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f"}

_meta = {}


def _post(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=UA)
    return json.load(urllib.request.urlopen(req, timeout=60))


def rpc(method, params):
    r = _post(ARB_RPC, {"jsonrpc": "2.0", "id": 1, "method": method, "params": params})
    if "error" in r:
        raise RuntimeError(f"{method}: {r['error']}")
    return r["result"]


def call(to, data, block="latest"):
    try:
        return rpc("eth_call", [{"to": to, "data": data}, block])
    except RuntimeError:
        return None


def _addr(word):
    return "0x" + word[-40:]


def token_meta(addr):
    if addr not in _meta:
        name, dec = addr[:10], 18
        raw = call(addr, "0x95d89b41")
        if raw and len(raw) > 2:
            b = bytes.fromhex(raw[2:])
            try:
                name = b[64:64 + int.from_bytes(b[32:64], "big")].decode() if len(b) > 64 else b.rstrip(b"\0").decode()
            except (UnicodeDecodeError, ValueError):
                pass
        d = call(addr, "0x313ce567")
        if d and d != "0x":
            dec = int(d, 16)
        _meta[addr] = (name, dec)
    return _meta[addr]


def eth_usd():
    raw = call(WETH_USDC_POOL, "0x3850c7bd")
    sqrt_p = int(raw[2:66], 16)
    return (sqrt_p / 2 ** 96) ** 2 * 1e12


def to_usd(sym, amount, px):
    if sym in STABLES:
        return amount
    if sym == "WETH":
        return amount * px
    return None


def prefunds(executor, block, token):
    """Inflows of `token` into the executor before the trade, from txs that did NOT call the executor.

    Swap legs of an earlier executor run are excluded; what remains is money parked in the executor
    by a direct transfer or a router swap with the executor as recipient (both seen on 2026-10-15/16).
    """
    logs = rpc("eth_getLogs", [{"address": token, "topics": [TRANSFER, None, "0x" + executor[2:].rjust(64, "0")],
                                "fromBlock": hex(block - PREFUND_WINDOW), "toBlock": hex(block - 1)}])
    out = []
    for lg in logs:
        src = _addr(lg["topics"][1])
        if src in LENDERS:
            continue
        if (rpc("eth_getTransactionByHash", [lg["transactionHash"]])["to"] or "").lower() != executor:
            out.append({"block": int(lg["blockNumber"], 16), "tx": lg["transactionHash"], "from": src, "raw": int(lg["data"], 16)})
    return out


def verify_arb(tx_hash, px):
    tx = rpc("eth_getTransactionByHash", [tx_hash])
    rc = rpc("eth_getTransactionReceipt", [tx_hash])
    op, ex, block = tx["from"].lower(), (tx["to"] or "").lower(), int(rc["blockNumber"], 16)
    borrow, legs, sweep = [], [], {}
    pool_in = {}  # pool -> number of tokens the executor sent into it (swaps through that pool)
    for lg in rc["logs"]:
        if not lg["topics"] or lg["topics"][0] != TRANSFER or len(lg["topics"]) != 3:
            continue
        tok = lg["address"].lower()
        src, dst, raw = _addr(lg["topics"][1]), _addr(lg["topics"][2]), int(lg["data"], 16)
        sym, dec = token_meta(tok)
        amt = raw / 10 ** dec
        if src in LENDERS and dst == ex:
            borrow.append({"lender": LENDERS[src], "token": sym, "amount": amt})
        elif src == ex and dst == op:
            sweep[tok] = sweep.get(tok, 0) + raw
        elif src == ex and dst not in LENDERS:
            legs.append({"pool": dst, "token_in": sym, "amount_in": amt})
            pool_in[dst] = pool_in.get(dst, 0) + 1
    gas_eth = int(rc["gasUsed"], 16) * int(rc["effectiveGasPrice"], 16) / 1e18
    pnl_usd, sweeps, prefund_rows = 0.0, [], []
    for tok, raw in sweep.items():
        sym, dec = token_meta(tok)
        pf = prefunds(ex, block, tok)
        pf_raw = sum(p["raw"] for p in pf)
        trade = (raw - pf_raw) / 10 ** dec
        prefund_rows += [{**p, "token": sym, "amount": p["raw"] / 10 ** dec} for p in pf]
        sweeps.append({"token": sym, "swept": raw / 10 ** dec, "prefund": pf_raw / 10 ** dec, "trade_pnl": trade})
        usd = to_usd(sym, trade, px)
        pnl_usd = None if usd is None or pnl_usd is None else pnl_usd + usd
    for p in prefund_rows:
        p.pop("raw", None)
    gas_usd = gas_eth * px
    return {
        "chain": "arbitrum-one", "tx": tx_hash, "block": block, "status": "success" if int(rc["status"], 16) else "reverted",
        "operator": op, "executor": ex, "borrow": borrow,
        "swap_legs": len(legs), "distinct_pools": len(pool_in),
        "same_pool_roundtrips": sorted(p for p, n in pool_in.items() if n >= 2),
        "legs": legs, "sweeps": sweeps, "prefunds": prefund_rows,
        "trade_pnl_usd": None if pnl_usd is None else round(pnl_usd, 6),
        "gas_eth": round(gas_eth, 9), "gas_usd": round(gas_usd, 4),
        "net_usd": None if pnl_usd is None else round(pnl_usd - gas_usd, 6),
        "eth_usd_used": round(px, 2),
        "flags": [f for f, on in (
            ("NO_SWAPS_BORROW_REPAY_ONLY", not legs),
            ("SAME_POOL_ROUNDTRIP", any(n >= 2 for n in pool_in.values())),
            ("PREFUNDED_SWEEP", bool(prefund_rows)),
            ("NEGATIVE_TRADE_PNL", pnl_usd is not None and pnl_usd < 0),
        ) if on],
    }


SUI_Q = ('{ transaction(digest:"%s"){ sender{address} effects{ status checkpoint{sequenceNumber} '
         'gasEffects{gasSummary{computationCost storageCost storageRebate}} '
         'balanceChanges{nodes{owner{address} amount coinType{repr}}} events{nodes{contents{type{repr}}}} } } }')


def verify_sui(digest):
    r = _post(SUI_GQL, {"query": SUI_Q % digest})
    t = (r.get("data") or {}).get("transaction")
    if not t:
        return {"chain": "sui-mainnet", "tx": digest, "error": str(r.get("errors") or "not found: not a transaction digest")[:300]}
    e, sender = t["effects"], t["sender"]["address"]
    g = e["gasEffects"]["gasSummary"]
    gas = (int(g["computationCost"]) + int(g["storageCost"]) - int(g["storageRebate"])) / 1e9
    changes = {}
    for n in e["balanceChanges"]["nodes"]:
        if n["owner"] and n["owner"]["address"] == sender:
            sym = n["coinType"]["repr"].split("::")[-1]
            changes[sym] = changes.get(sym, 0) + int(n["amount"])
    types = [n["contents"]["type"]["repr"] for n in e["events"]["nodes"]]
    usdc = changes.get("USDC", 0) / 1e6
    return {
        "chain": "sui-mainnet", "tx": digest, "checkpoint": e["checkpoint"]["sequenceNumber"],
        "status": e["status"].lower(), "sender": sender, "events": len(types),
        "flash_borrow_events": sum("FlashLoanBorrowed" in t or "FlashSwap" in t for t in types),
        "swap_events": sum("Swap" in t.split("::")[-1] for t in types),
        "profit_guard_swept": any("ProfitSwept" in t for t in types),
        "sender_net_usdc": usdc, "gas_sui": round(gas, 6),
        "flags": ["NEGATIVE_TRADE_PNL"] if usdc < 0 else [],
    }


def pool_status(addr):
    t0, t1 = call(addr, "0x0dfe1681"), call(addr, "0xd21220a7")
    if not t0 or not t1:
        return {"pool": addr, "error": "not a v3-style pool"}
    a0, a1 = _addr(t0), _addr(t1)
    (s0, d0), (s1, d1) = token_meta(a0), token_meta(a1)
    fee = call(addr, "0xddca3f43")
    slot = call(addr, "0x3850c7bd") or call(addr, "0xe76c01e4")  # Uniswap/Pancake slot0 | Algebra globalState
    liq = call(addr, "0x1a686502")
    factory = call(addr, "0xc45a0155")
    out = {"pool": addr, "venue": FACTORIES.get(_addr(factory), _addr(factory)) if factory else None,
           "pair": f"{s0}/{s1}", "fee_bps": int(fee, 16) / 100 if fee and fee != "0x" else None,
           "active_liquidity": int(liq, 16) if liq else None}
    if slot and len(slot) >= 130:
        sqrt_p = int(slot[2:66], 16)
        tick = int(slot[66:130], 16)
        out["tick"] = tick - 2 ** 256 if tick >= 2 ** 255 else tick
        out[f"price_{s1}_per_{s0}"] = (sqrt_p / 2 ** 96) ** 2 * 10 ** (d0 - d1)
    if out["fee_bps"] is None and slot and len(slot) >= 194:  # Algebra: fee is the 3rd word of globalState
        out["fee_bps"] = int(slot[130:194], 16) / 100
    return out


def pair_gaps(rows):
    """1 tick ~= 1 bp of price, so tick gap - (fee_a + fee_b) is the gross edge of a 2-pool round trip before impact."""
    by_pair = {}
    for r in rows:
        if "tick" in r and r.get("fee_bps") is not None:
            by_pair.setdefault(r["pair"], []).append(r)
    for pair, ps in by_pair.items():
        if len(ps) < 2:
            continue
        lo, hi = min(ps, key=lambda p: p["tick"]), max(ps, key=lambda p: p["tick"])
        gap, fees = hi["tick"] - lo["tick"], lo["fee_bps"] + hi["fee_bps"]
        yield {"gap": pair, "low_tick_pool": lo["pool"], "high_tick_pool": hi["pool"], "tick_gap_bps": gap,
               "fee_sum_bps": round(fees, 2), "gross_edge_bps": round(gap - fees, 2),
               "watch": gap - fees > 0, "note": "pre-impact; confirm with an exact quoter sim at size before acting"}


def lenders():
    morpho = next(a for a, n in LENDERS.items() if n == "morpho-blue")
    for sym, tok in FLASH_ASSETS.items():
        raw = int(call(tok, "0x70a08231" + morpho[2:].rjust(64, "0")), 16)
        yield {"lender": "morpho-blue", "fee_bps": 0, "token": sym, "available": raw / 10 ** token_meta(tok)[1]}


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("arb", "sui", "pools", "lenders") or (sys.argv[1] != "lenders" and len(sys.argv) < 3):
        sys.exit(__doc__)
    mode, ids = sys.argv[1], sys.argv[2:]
    if mode == "lenders":
        for row in lenders():
            print(json.dumps(row, ensure_ascii=False))
        return
    px = eth_usd() if mode == "arb" else None
    rows = []
    for i in ids:
        try:
            row = verify_arb(i.lower(), px) if mode == "arb" else verify_sui(i) if mode == "sui" else pool_status(i.lower())
        except (RuntimeError, urllib.error.URLError, KeyError, TypeError) as exc:
            row = {"id": i, "error": str(exc)[:300]}
        rows.append(row)
        print(json.dumps(row, ensure_ascii=False))
    if mode == "pools":
        for row in pair_gaps(rows):
            print(json.dumps(row, ensure_ascii=False))


if __name__ == "__main__":
    main()
