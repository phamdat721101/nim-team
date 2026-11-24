import json, statistics, collections, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
# USD prices: stables=1; ETH 1997.46, BTC 70381 from Aave Arbitrum oracle at block 523732951 (verify_3cba.json)
PX = {'usdc': 1, 'usdt': 1, 'usd₮0': 1, 'dai': 1, 'usdbc': 1, 'weth': 1997.46, 'eth': 1997.46, 'wbtc': 70381, 'cbbtc': 70381}
TOK = {  # address(lower) -> (sym, dec)
 '0xaf88d065e77c8cc2239327c5edb3a432268e5831': ('usdc', 6), '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9': ('usdt', 6), '0x82af49447d8a07e3bd95bd0d56f35241523fbab1': ('weth', 18),
 '0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f': ('wbtc', 8), '0x0000000000000000000000000000000000000000': ('eth', 18), '0xda10009cbd5d07dd0cecc66161fc93d7c9000da1': ('dai', 18),
 '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913': ('usdc', 6), '0x4200000000000000000000000000000000000006': ('weth', 18), '0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf': ('cbbtc', 8),
 '0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca': ('usdbc', 6), '0x50c5725949a6f0c72e6c4a641f24049a917db0cb': ('dai', 18)}
out = {}
for ch in ['42161', '8453']:
    op = json.load(open(f'ux/{ch}_open.json'))['orders']
    fo = json.load(open(f'ux/{ch}_filled.json'))['orders']
    rows = []
    for o in fo:
        s = (o.get('settledAmounts') or [{}])[0]
        usd = None
        for side, amt in (('tokenIn', 'amountIn'), ('tokenOut', 'amountOut')):
            t = TOK.get((s.get(side) or '').lower())
            if t and usd is None: usd = int(s[amt]) / 10 ** t[1] * PX[t[0]]
        cd = o.get('cosignerData') or {}
        ex = (cd.get('exclusiveFiller') or '').lower()
        rows.append(dict(type=o['type'], usd=usd, ttf=(o.get('fillTimestamp') or 0) - (o.get('createdAt') or 0), exclusive=ex if ex and ex != '0x' + '0' * 40 else None,
                         inExclusivity=(o.get('fillBlock') or 0) < int(cd.get('decayStartBlock') or 0), tx=o.get('txHash'), fillBlock=o.get('fillBlock'), ts=o.get('fillTimestamp')))
    usds = [r['usd'] for r in rows if r['usd']]
    ts = [r['ts'] for r in rows if r['ts']]
    exc = collections.Counter(r['exclusive'] for r in rows)
    out[ch] = dict(open_orders=len(op), filled_sample=len(rows), filled_window_minutes=(max(ts) - min(ts)) / 60 if ts else None,
                   types=collections.Counter(r['type'] for r in rows), usd_median=statistics.median(usds) if usds else None, usd_p90=sorted(usds)[int(len(usds) * .9)] if usds else None,
                   usd_priced=len(usds), median_time_to_fill_s=statistics.median([r['ttf'] for r in rows]),
                   share_with_exclusive_filler=sum(1 for r in rows if r['exclusive']) / len(rows), share_filled_inside_exclusivity=sum(1 for r in rows if r['inExclusivity']) / len(rows),
                   exclusive_fillers_top=exc.most_common(6), sample_txs=[r['tx'] for r in rows[:5]])
    out[ch]['rows'] = rows
    print(ch, json.dumps({k: v for k, v in out[ch].items() if k != 'rows'}, default=str)[:1500])
json.dump(out, open('uniswapx.json', 'w'), indent=1, default=str)
