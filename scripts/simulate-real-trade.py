import urllib.request, json

BASE_RPC = 'https://base-rpc.publicnode.com'
REACTOR = '0x000000008a8330b5d1f43a62bf4c673a49f27ba0'
FILL_TOPIC = '0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'

def rpc_call(method, params):
    req = urllib.request.Request(
        BASE_RPC,
        data=json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': method, 'params': params}).encode(),
        headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'}
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode()).get('result')

# Let's search block 60193400 to 60194300 for Order 2 and Order 3
logs = rpc_call('eth_getLogs', [{
    'address': REACTOR,
    'topics': [FILL_TOPIC],
    'fromBlock': hex(60193400),
    'toBlock': hex(60194350)
}])

print(f"Found {len(logs)} UniswapX fills in blocks 60193400 - 60194350:")

TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'

for idx, l in enumerate(logs[:5]):
    tx_hash = l['transactionHash']
    receipt = rpc_call('eth_getTransactionReceipt', [tx_hash])
    gas_used = int(receipt['gasUsed'], 16)
    effective_gas_price = int(receipt['effectiveGasPrice'], 16)
    gas_cost_usd = ((gas_used * effective_gas_price) / 1e18) * 1625

    print(f"\n--- [Fill {idx+1}] Tx: {tx_hash} | Block: #{int(l['blockNumber'], 16)} ---")
    print(f"  Gas Used: {gas_used} | Gas Cost: ${gas_cost_usd:.4f}")
    
    # Trace token transfers
    transfers = []
    for log in receipt['logs']:
        if log['topics'][0].lower() == TRANSFER_TOPIC.lower() and len(log['topics']) >= 3:
            src = '0x' + log['topics'][1][-40:]
            dst = '0x' + log['topics'][2][-40:]
            val = int(log['data'], 16)
            token = log['address'].lower()
            transfers.append({'token': token, 'src': src, 'dst': dst, 'val': val})
    
    print(f"  Total Token Transfers: {len(transfers)}")
    for t in transfers:
        # Check token symbols
        token_name = "USDC" if "833589fc" in t['token'] else ("WETH" if "4200000000000000000000000000000000000006" in t['token'] else ("cbBTC" if "cbb7c000" in t['token'] else t['token'][:10]))
        decimals = 6 if token_name == "USDC" else (8 if token_name == "cbBTC" else 18)
        amt_formatted = t['val'] / (10 ** decimals)
        print(f"    {amt_formatted:.6f} {token_name} | {t['src'][:10]}... -> {t['dst'][:10]}...")
