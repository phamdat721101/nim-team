# Evidence — order-filling niche simulation (2026-11-13)

| File | Contents |
|---|---|
| `destinationChainId.json` / `originChainId.json` | Raw Across `/api/deposits` pages for Robinhood inbound (1,000 rows, 9.1 h) and outbound (500 rows, 4.0 h; rate-limited after that) |
| `inbound-fills.json` / `outbound-fills.json` | Priced fills: USD size, fee, relayer net after gas, latency, exclusivity, relayer (outbound has 2 corrupt-gas rows removed) |
| `route-fees.json` | LP and capital fee per top route (`suggested-fees`) |
| `sim.py` / `sim-results.json` | Replay simulator and its parameter grid (inventory × win rate × repayment × fee filter) |
| `hub.mts` | Ethereum HubPool `ProposeRootBundle` cadence (12 h): 22 bundles, every 31–33 min, 30-min challenge |
