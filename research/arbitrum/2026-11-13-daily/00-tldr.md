# Arbitrum: daily decision

**As of:** 2026-11-13 12:33 UTC. **Scope:** official docs and bounded read-only RPC. **F2:** 3/5 for developer-relevant change and product fit; paid-feed access and no observed commercial edge limit the grade. **Decision:** build a read-only prototype; do not deploy a new Stylus contract to One/Nova under a paused activation assumption.

1. [ArbOS 61 Elara](https://docs.arbitrum.io/run-a-node/arbos-releases/arbos61) activated on One/Nova on 2026-08-20; minimum Nitro 3.11.3 and BaseFeeManager range 0.01–0.10 gwei are documented. Current public RPC reported Nitro `v3.12.4-rc.3` at the sampled head.
2. [Fast Feed](https://docs.arbitrum.io/how-arbitrum-works/priority-gas-auction/fast-feed) publishes ordered/executed transactions through an authenticated paid WebSocket, with 125 ms PGA rounds inside 250 ms blocks. It is neither a public mempool nor final state; standard-node confirmation is required.
3. [Official Stylus pause notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice) still says new/expired contract activations are paused on One/Nova. Active contracts keep running until expiry and may renew before expiry; Solidity/EVM contracts are unaffected. The prior prompt's active-gateway language is an unverified future state.

**Next product step:** prototype a two-tier feed adapter in HyperMove/OpenX: public confirmed logs now; Fast Feed only if credentials and economics are validated. Keep Stylus activation status explicit.

**Coverage limit:** [Official docs index](https://docs.arbitrum.io/llms.txt) and sampled RPC were checked; this does not enumerate every ecosystem launch or news item. No fresh TVL, auction revenue, or tokenized asset volumes are asserted.
