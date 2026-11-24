import urllib.request
import json

base_txs = [
    ('cbXRP $224', '0xf973bd69542856a82972ad65b0a72eadde7e565bf4c9f7bf344264b02794a68c'),
    ('cbXRP $250', '0x8ac57630ec6e212da7b9bad5a07414a99e900b1d69cb3df5e1d12bb840f609e9'),
    ('yoUSD $841', '0x0c149ef85abe648ba2208b142bd21dd8fa54cbe54f97c5fd77f6afbdb1b35f63'),
    ('yoUSD $562', '0xdabff5ec8d3e9d6a2ab9e82a3955343f6d5332b0cff0ecbb87e26bd8017a4632'),
    ('WETH $150',  '0xf025383450cdd84bede1651ac7aa6d40f6dc9d58529aced62ed08c9b49f488b6'),
]

for name, tx in base_txs:
    payload = json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': 'eth_getTransactionReceipt', 'params': [tx]}).encode('utf-8')
    req = urllib.request.Request('https://mainnet.base.org', data=payload, headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            rcpt = data.get('result', {})
            gas_used = int(rcpt.get('gasUsed', '0x0'), 16)
            effective_gas_price = int(rcpt.get('effectiveGasPrice', '0x0'), 16)
            gas_cost_eth = (gas_used * effective_gas_price) / 1e18
            gas_cost_usd = gas_cost_eth * 3150
            status = int(rcpt.get('status', '0x0'), 16)
            print(f"[{name}] Gas Used: {gas_used} | Gas Price: {effective_gas_price/1e9:.2f} gwei | Gas Cost: {gas_cost_eth:.6f} ETH (${gas_cost_usd:.2f} USD) | Status: {status}")
    except Exception as e:
        print(f"[{name}] Error: {e}")
