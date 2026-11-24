# Recall Card: Limitless Trading (Base L2: 8453)

```yaml
addresses:
  wallet: "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a" # EOA mode
  usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
  ctf_exchange: "0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5" # allow>=10
  fee_module: "0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565" # allow>=10
  gnosis_ctf: "0xC9c98965297Bc527861c898329Ee280632B76e18" # redeemPositions()
rules:
  auth: HMAC-SHA256 (LMTS_TOKEN_ID/SECRET), read /profiles/me tradeWalletOption each session; must be "eoa", else ask owner (no auto-PUT)
  timeout: AbortSignal.timeout(8000) mandatory on all fetch()
  ptb: metadata.openPrice (Chainlink TWAP-60s)
  near_open_zone: |gap| >= 1.00 USD (sub-1.0 is noise, DO NOT TRADE)
  disagreement: Binance spot vs TWAP disagree -> DO NOT TRADE (100% loss rate)
  latency: Book absorbs in <5s (lag 0 corr 0.608, +5s -0.014). Zero REST taker edge.
  fill_truth: absent from user-orders != cancelled. Check CTF delta first.
  unreconciled_fix: cancel confirmed if user-orders==0 & CTF delta==0.
  blocked_fix: ex.outcome=='blocked' -> log EXECUTE_BLOCKED, skip cancel.
  breakers: One-shot loss > 0.50 USDC -> HALT; Win -> HALT; Max 25m.
```
