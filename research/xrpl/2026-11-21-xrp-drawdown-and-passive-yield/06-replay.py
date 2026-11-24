"""Replay a dated XRPL and XRP drawdown fixture using the standard library."""

from datetime import datetime
from decimal import Decimal, localcontext
import json
from pathlib import Path
import sys

D = Decimal


def quote(edge, quantity):
    """Estimate one isolated venue in human units. Fail on exhausted depth."""
    if quantity <= 0 or edge["restrictions"]:
        raise ValueError("quantity or market restriction")
    if edge["kind"] == "amm":
        net = quantity * (1 - D(edge["fee_units"]) / 100_000)
        return D(edge["reserve_out"]) * net / (D(edge["reserve_in"]) + net)
    if edge["kind"] != "book":
        raise ValueError("unsupported market")
    output = D(0)
    for offer in edge["offers"]:
        capacity = D(offer["input"])
        consumed = min(capacity, quantity)
        output += consumed * D(offer["output"]) / capacity
        quantity -= consumed
        if quantity == 0:
            return output
    raise ValueError("insufficient funded depth")


def scenarios(price_ratio, yield_for_period):
    """Return gross terminal P&L before eligibility, fees and depeg."""
    return {
        "hold_return": price_ratio - 1,
        "xrp_yield_return": price_ratio * (1 + yield_for_period) - 1,
        "lp_return_before_fees": price_ratio.sqrt() - 1,
        "lp_inventory_benchmark_return": (1 + price_ratio) / 2 - 1,
        "stable_buffer_return_before_costs": D(".75") * price_ratio + D(".25") - 1,
    }


def replay(payload):
    market = payload["nativeMarket"]
    snapshot = market["snapshot"]
    assert snapshot["network"] == "xrpl"
    assert snapshot["ledger_hash"] == market["confirmedLedgerHash"]
    assert snapshot["funding"]["mode"] == "hypothetical"
    assert snapshot["estimate_only"] is True
    assert market["simulationStatus"] == "ESTIMATE_ONLY"
    assert market["execution"] is False and market["atomicityProven"] is False

    edges = {edge["id"]: edge for edge in snapshot["edges"]}
    asset = payload["rlusd"]["currency"] + ":" + payload["rlusd"]["issuer"]
    assert set(edge["from"] for edge in edges.values()) == {"XRP", asset}
    assert set(edge["to"] for edge in edges.values()) == {"XRP", asset}
    sell = {e["kind"]: e for e in edges.values() if e["from"] == "XRP" and e["to"] == asset}
    assert set(sell) == {"amm", "book"}
    quote_rows = {
        str(size): {kind: quote(edge, D(size)) for kind, edge in sell.items()}
        for size in (1000, 10_000, 50_000)
    }
    total_funded = sum(D(level["input"]) for level in sell["book"]["offers"])
    try:
        quote(sell["book"], total_funded + 1)
    except ValueError as error:
        assert str(error) == "insufficient funded depth"
    else:
        raise AssertionError("Expected exhausted depth to be rejected")

    cycle_results = []
    for route in snapshot["routes"]["routes"]:
        original = D(route["input"])
        assert original == D(snapshot["funding"]["balances"][0]["amount"]) / 10
        amount = original
        asset_in = "XRP"
        for edge_id in route["edges"]:
            edge = edges[edge_id]
            assert edge["from"] == asset_in
            amount = quote(edge, amount)
            asset_in = edge["to"]
        assert asset_in == "XRP"
        assert abs(amount - D(route["estimated_output"])) < D("0.00000000001")
        cycle_results.append(amount - original)
    assert len(cycle_results) == 2 and all(p < 0 for p in cycle_results)

    series = payload["xrpPrices"]
    assert len(series) == 31
    assert all(b["timestamp"] - a["timestamp"] == 86400 for a, b in zip(series, series[1:]))
    days = (series[-1]["timestamp"] - series[0]["timestamp"]) // 86_400
    price_ratio = D(series[-1]["price"]) / D(series[0]["price"])
    yield_for_period = D("1.04") ** (D(days) / 365) - 1

    put = payload["put"]
    assert put["state"] == "open" and put["settlementCurrency"] == "USDC"
    observed_at = datetime.fromisoformat(put["observedAt"].replace("Z", "+00:00"))
    expiry = datetime.fromisoformat(put["expiry"].replace("Z", "+00:00"))
    assert expiry > observed_at
    units = D("10000")
    assert units % D(put["contractSize"]) == 0 and units <= D(put["bestAskAmount"])
    strike, premium = D(put["strike"]), D(put["bestAsk"])
    expiry_scenarios = {
        str(p): {
            "spot_value": units * p,
            "put_value_net_of_premium": units * (max(D(0), strike - p) - premium),
            "combined_value_net_of_premium": units * (max(p, strike) - premium),
        }
        for p in map(D, [".45", ".65", ".80", put["indexPrice"], "1.10"])
    }
    assert expiry_scenarios["0.45"]["combined_value_net_of_premium"] == D("7565")

    return {
        "status": "PASS",
        "ledger": snapshot["ledger_index"],
        "one_way_rlusd": quote_rows,
        "cycle_xrp_pnl_before_network_and_issuer_costs": cycle_results,
        "days": days,
        "xrp_units_growth_at_4_percent_apy": yield_for_period,
        "historical_price_scenarios": scenarios(price_ratio, yield_for_period),
        "required_token_growth_to_break_even": (1 / price_ratio) - 1,
        "stress": {str(r): scenarios(r, yield_for_period) for r in map(D, [".50", ".70", ".90", "1", "1.20"])},
        "put_expiry_scenarios": expiry_scenarios,
        "put_floor_usdc_per_xrp_before_fees": strike - premium,
    }


if __name__ == "__main__":
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("05-replay-input.json")
    with localcontext() as context:
        context.prec = 60
        print(json.dumps(replay(json.loads(source.read_text())), indent=2, default=str))
