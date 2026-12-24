"""Prepare screener and backtest reports for the React dashboard."""
import base64
import io
import json
import os
import re
import tempfile
from datetime import datetime

import pandas as pd
import streamlit as st

import data as D
import engine as E
import lender_filter as L


def records(frame):
    return json.loads(frame.to_json(orient="records", date_format="iso"))


@st.cache_resource(max_entries=1)
def _price_store(class_id):
    fallback = os.path.join(tempfile.gettempdir(), "ema_reclaim_prices")
    return D.PriceStore(os.environ.get("EMA_APP_CACHE", fallback))


def price_store():
    """One shared store per loaded version of data.PriceStore. After a deploy reloads data.py the
    class is a new object with a new id, so a fresh store is built (prices still come from the same
    disk cache) instead of reusing the store built from the old code; the old one is dropped."""
    return _price_store(id(D.PriceStore))


@st.cache_data(ttl=86400, show_spinner=False)
def constituents(index):
    return D.fetch_constituents(index)


@st.cache_data(ttl=43200, show_spinner=False)
def benchmarks(start, end, kind, market="IN"):
    return D.fetch_benchmarks(start, end, kind, market)


def dashboard_config():
    day = pd.Timestamp(D.last_cutoff().date())
    latest = day.to_period("M")
    if (day + pd.offsets.BDay(1)).month == day.month:
        latest -= 1
    return {"indices": list(D.INDICES), "usIndices": list(D.US_INDEX_SOURCES), "latest": str(latest), "params": E.DEFAULTS}


# --- Lending companies (rules in lender_filter.py, the same file as the Abu Abdullah app) ---
@st.cache_resource(max_entries=1)
def _basic_industry_cache(code_version):
    return L.BasicIndustryCache(os.path.join(tempfile.gettempdir(), "ema_basic_industry.json"))


def basic_industry_cache():
    """Rebuilt when lender_filter.py changes; the saved NSE classifications on disk are reused."""
    return _basic_industry_cache(os.path.getmtime(L.__file__))


@st.cache_data(ttl=24 * 3600, show_spinner=False)
def nbfc_index():
    """NSE's Nifty NBFC index (fallback rule). Empty if it cannot be loaded."""
    try:
        return set(D._download_list("ind_niftyNBFC_list.csv")[0]["Symbol"])
    except Exception:  # noqa: BLE001
        return set()


# S&P 500 / Nasdaq-100 lists carry GICS sub-industries. Only these count as lending; asset managers and custody
# banks, investment banks and brokers, exchanges, insurers and payment companies stay in (as for NSE stocks).
US_GICS_LENDING = {"diversified banks", "regional banks", "consumer finance", "commercial & residential mortgage finance",
                   "thrifts & mortgage finance", "mortgage reits"}
US_DEFINITION = ("Lending means the stock list’s GICS sub-industry is Diversified Banks, Regional Banks, Consumer Finance, "
                 "Commercial & Residential Mortgage Finance or Mortgage REITs. Asset managers and custody banks, investment "
                 "banks and brokers, exchanges, insurers and payment companies stay in. The Nasdaq-100 has no such companies.")


def us_filter_label(sector, sub):
    """Text passed to lender_filter.classify_us: the GICS sub-industry when it is a lending one, else the sector
    only, so that labels such as 'Asset Management & Custody Banks' are not read as banks."""
    sub = (sub or "").strip()
    if sub:
        return sub if sub.lower() in US_GICS_LENDING else (sector or "")
    return sector or ""


@st.cache_data(show_spinner=False)
def reference_names(market):
    """Company name and sector from the bundled lists, for stocks the selected list does not describe
    (for example past members in an uploaded constituent history)."""
    names, sectors = {}, {}
    files = (["sp500_constituents.csv", "nasdaq100_constituents.csv"] if market == "US"
             else ["ind_niftytotalmarket_list.csv", "ind_nifty1000_list.csv"])
    for f in files:
        try:
            raw = pd.read_csv(D.CONSTITUENT_SNAPSHOTS / f)
            frame = D.parse_us_constituents(raw) if market == "US" else D.parse_constituents(raw)
        except Exception:  # noqa: BLE001
            continue
        for row in frame.to_dict("records"):
            names.setdefault(row["Symbol"], row.get("Company Name", ""))
            sector = row.get("Industry", "")
            if market == "US":
                sector = us_filter_label(sector, row.get("Sub-Industry"))
            sectors.setdefault(row["Symbol"], sector)
    return names, sectors


def lender_check(symbols, frame, market, body):
    """Which stocks are lending companies (or all financials), as in the Abu Abdullah app."""
    if body.get("excludeLenders") is False:
        return {"on": False}
    ref_names, ref_sectors = reference_names(market)
    own_names = frame.set_index("Symbol")["Company Name"].to_dict() if "Company Name" in frame else {}
    own = frame.set_index("Symbol")["Industry"].to_dict() if "Industry" in frame else {}
    if market == "US" and "Sub-Industry" in frame:
        sub = frame.set_index("Symbol")["Sub-Industry"].to_dict()
        own = {s: us_filter_label(v, sub.get(s)) for s, v in own.items()}
    names = {s: own_names.get(s) or ref_names.get(s, "") for s in symbols}
    sectors = {}
    for s in symbols:
        mine = own.get(s) or ""
        sectors[s] = mine if mine and mine != "N/A" else ref_sectors.get(s, "")
        if not L.is_financial_sector(sectors[s]) and L.is_financial_sector(ref_sectors.get(s)):
            sectors[s] = ref_sectors[s]
    if market == "US":
        result = L.classify_us(list(symbols), names, sectors, body.get("alwaysExclude"), body.get("neverExclude"))
        result["definition"] = US_DEFINITION
    else:
        result = L.classify(list(symbols), names, sectors, basic_industry_cache(), nbfc_index(),
                            body.get("alwaysExclude"), body.get("neverExclude"))
        result["allFinancials"] = bool(body.get("excludeFinancials"))
        if result["allFinancials"]:
            moved = [r for r in result["kept"] if r["source"] != "your never-exclude list"]
            result["excluded"] = sorted(result["excluded"] + [{**r, "source": "all financial companies left out"}
                                                              for r in moved], key=lambda r: r["symbol"])
            result["kept"] = [r for r in result["kept"] if r["source"] == "your never-exclude list"]
    return {"on": True, **result}


def market_data(body, params):
    index = body.get("index")
    if index not in D.INDICES:
        raise ValueError("Select an index from the list.")
    market = D.market_of(index)
    history = D.parse_history(body["history"], market) if body.get("history") else None
    if body.get("constituents"):
        upload = pd.read_csv(io.StringIO(body["constituents"].lstrip("\ufeff")))
        frame = D.parse_us_constituents(upload) if market == "US" else D.parse_constituents(upload)
        source = "Uploaded constituents"
    else:
        frame, source = constituents(index)
    symbols = sorted(frame["Symbol"].dropna().unique())
    if history is not None:                      # point-in-time lists replace the current one
        days = sorted(history)
        symbols = sorted(set().union(*history.values()))
        source = (f"Uploaded constituent history · {len(days)} effective dates "
                  f"({days[0].date()} to {days[-1].date()})")
    lenders = lender_check(symbols, frame, market, body)
    if lenders["on"]:
        drop = {r["symbol"] for r in lenders["excluded"]}
        symbols = [s for s in symbols if s not in drop]
    if not symbols:
        raise ValueError("The selected universe has no stocks.")
    store = price_store()
    cutoff = D.last_cutoff(market=market)
    store.update(symbols, datetime.now(D.IST) if body.get("refresh") else cutoff, market=market)
    count = store.coverage(symbols, market)
    if not count:
        raise ValueError("Yahoo Finance returned no prices. Try again later or use Refresh prices in Settings.")
    daily, removed = E.clean_daily(store.panel(symbols, market))
    monthly = E.to_monthly(daily, pd.Timestamp(cutoff.date()))
    indicators = E.compute_indicators(monthly, params)
    months = list(indicators["C"].index)
    if history is not None:
        indicators["member"] = D.membership(history, months, indicators["C"].columns)
    if not months or (monthly["partial"] and len(months) < 2):
        raise ValueError("The selected universe has insufficient monthly data.")
    latest = months[-2] if monthly["partial"] else months[-1]
    names = frame.set_index("Symbol")["Company Name"].to_dict()
    industries = frame.set_index("Symbol")["Industry"].to_dict()
    notices = []
    if history is not None:
        priced = set(indicators["C"].columns[indicators["C"].notna().any()])
        missing = [s for s in symbols if s not in priced]
        notices.append(f"Point-in-time universe: each month uses the list with the latest effective date on or before "
                       f"its month-end; months before {days[0].date()} use the first list. {len(symbols)} stocks appear "
                       f"across the {len(days)} lists.")
        if missing:
            notices.append(f"{len(missing)} of them have no Yahoo Finance prices (often delisted or renamed), so they "
                           f"can never be bought here: {', '.join(missing[:12])}{' …' if len(missing) > 12 else ''}. "
                           f"Results therefore still flatter the strategy a little.")
    elif count / len(symbols) < .9:
        notices.append(f"{count} of {len(symbols)} stocks have prices. Yahoo Finance may be throttling downloads.")
    return indicators, months, latest, names, industries, {
        "index": index, "source": source, "covered": count, "constituents": len(symbols),
        "asOf": str(monthly["last_day"].date()), "notices": notices, "spikes": removed,
        "market": market, "currency": D.currency_of(market), "lenders": lenders,
    }


def dated_rows(frame):
    return records(frame.rename_axis("Month").set_axis(frame.index.astype(str)).reset_index(names="Month"))


def build_price_chart(daily, symbol, month, ema_span, market="IN"):
    """Build adjusted OHLC candles through the latest price cutoff."""
    daily, _ = E.clean_daily(daily)
    cutoff = pd.Timestamp(D.last_cutoff(market=market).date())
    daily = {field: frame.loc[:cutoff] for field, frame in daily.items()}
    fields = ("Open", "High", "Low", "Close", "Volume")
    frame = pd.DataFrame({name.lower(): daily[name][symbol] for name in fields})
    frame = frame.loc[frame["close"].notna()]
    metadata = {"symbol": symbol, "month": str(month), "emaSpan": ema_span,
                "asOf": str(frame.index[-1].date()) if not frame.empty else None}
    if frame.empty:
        return {**metadata, "series": {}}

    series = {}
    for label, frequency, limit in (("1D", None, 2000), ("1W", "W-FRI", 520), ("1M", "M", None)):
        if frequency is None:
            candles = frame.copy()
        else:
            periods = frame.index.to_period(frequency)
            candles = frame.groupby(periods).agg(
                open=("open", "first"), high=("high", "max"),
                low=("low", "min"), close=("close", "last"),
                volume=("volume", lambda values: values.sum(min_count=1)),
            )
            if label == "1M":
                candles = candles.reindex(pd.period_range(candles.index[0], candles.index[-1], freq="M"))
            candles.index = candles.index.start_time
        candles["ema"] = candles["close"].ewm(span=ema_span, adjust=False).mean()
        if label == "1M":
            candles["low12"] = candles["low"].rolling(12).min()
        candles = candles.dropna(subset=["open", "high", "low", "close"])
        if limit is not None:
            candles = candles.tail(limit)
        candles.index = candles.index.strftime("%Y-%m-%d")
        series[label] = records(candles.rename_axis("time").reset_index())
    return {**metadata, "series": series}


def chart(body):
    market = D.market_of(body.get("index"))
    symbol = D._clean(body.get("symbol", ""))
    if market == "US":
        symbol = symbol.replace(".", "-")
    if not re.fullmatch(r"[A-Z0-9&.-]{1,25}", symbol):
        raise ValueError("Enter a valid " + ("US" if market == "US" else "NSE") + " ticker.")
    month = pd.Period(body.get("signal") or D.last_cutoff(market=market).date(), "M")
    ema_span = int(body.get("emaSpan", E.DEFAULTS["ema_span"]))
    if not 3 <= ema_span <= 36:
        raise ValueError("EMA span must be from 3 to 36.")
    store = price_store()
    store.update([symbol], D.last_cutoff(market=market), market=market)
    if not store.coverage([symbol], market):
        raise ValueError(f"No Yahoo Finance price data for {symbol}.")
    return build_price_chart(store.panel([symbol], market), symbol, month, ema_span, market)


def screener(body, params, ind, months, latest, names, industries):
    month = pd.Period(body.get("signal") or latest, "M")
    if month not in months:
        raise ValueError("The signal month is outside the available price history.")
    _, _, funnel = E.compute_signals(ind, params)
    candidates = E.screen_month(ind, params, month, names, industries)
    symbols = sorted(ind["C"].columns)
    preferred = candidates.iloc[0]["Symbol"] if not candidates.empty else (
        "RELIANCE" if "RELIANCE" in symbols else symbols[0]
    )
    market = D.market_of(body.get("index"))
    preview = build_price_chart(price_store().panel([preferred], market), preferred, month, params["ema_span"], market)
    exits = []
    held = (D._clean(item) for item in body.get("holdings", "").split(",") if item.strip())
    for symbol in dict.fromkeys(h.replace(".", "-") if market == "US" else h for h in held):
        price = ind["C"].loc[month].get(symbol)
        ema = ind["E"].loc[month].get(symbol)
        if pd.isna(price) or pd.isna(ema):
            exits.append({"Symbol": symbol, "Decision": "No price data for this symbol"})
        else:
            reason = "Exit · Close < EMA" if price < ema else (
                "Exit · Extension limit" if params["exit_ext"] and price / ema > params["exit_ext"] else "Hold"
            )
            exits.append({"Symbol": symbol, "Close": price, "EMA": ema, "Close/EMA": price/ema, "Decision": reason})
    counts = funnel.loc[month].to_dict()
    return {"month": str(month), "provisional": month > latest,
            "counts": counts, "funnel": dated_rows(funnel.loc[:month].tail(36)),
            "candidates": records(candidates), "symbols": symbols, "preview": preview,
            "exits": records(pd.DataFrame(exits)), "settings": params}


def backtest(body, params, ind, months, latest, names, industries):
    start = pd.Period(body["first"], "M")
    end = pd.Period(body["last"], "M")
    if start not in months or end not in months or not start < end <= latest:
        raise ValueError(f"Choose a first signal month before the valuation month. The last completed month is {latest}.")
    res = E.run_backtest(ind, params, months, months.index(start), months.index(end), names, industries)
    vals = res["vals"]
    reference, sources = benchmarks((start - 1).start_time.date(), (end + 1).start_time.date(), body.get("bench", "TRI"),
                                    D.market_of(body.get("index")))
    curves = pd.DataFrame({"Strategy": vals["Value"]})
    for name in reference.columns:
        curves[name] = reference[name].reindex(curves.index)
    curves = curves.dropna(axis=1, how="all")
    for name in curves:
        curves[name] = curves[name] / curves[name].dropna().iloc[0] * 100
    stats = pd.DataFrame({name: E.perf_stats(curves[name], params["cash_yield"]) for name in curves})
    relative = pd.DataFrame({name: E.relative_stats(curves["Strategy"], curves[name])
                             for name in curves if name != "Strategy"})
    metrics = pd.concat([stats, relative]).rename_axis("Metric").reset_index()
    monthly = vals.assign(Return=vals.Value.pct_change(), Exposure=1 - vals.Cash / vals.Value)
    annual = vals.Value.groupby(vals.index.year).last().pct_change()
    annual.iloc[0] = vals.Value.groupby(vals.index.year).last().iloc[0] / vals.Value.iloc[0] - 1
    returns = annual.rename("Return").rename_axis("Year").reset_index()
    out = {
        "first": str(start), "last": str(end), "growth": dated_rows(curves),
        "drawdown": dated_rows(curves / curves.cummax() - 1),
        "rolling": dated_rows(curves.pct_change(12, fill_method=None).dropna(how="all")),
        "monthly": dated_rows(monthly), "annual": records(returns), "metrics": records(metrics),
        "trades": records(res["trades"]), "allSignals": records(res["allsig"]),
        "held": records(E.monthly_holdings(ind, res["trades"], vals, params, industries)),
        "holdings": records(res["holdings"]),
        "allocation": records(res["snap"]), "funnel": dated_rows(res["funnel"]),
        "tradeMetrics": records(pd.Series(E.trade_stats(res["trades"]), name="Value").rename_axis("Metric").reset_index()),
        "sources": sources, "settings": params,
    }
    try:                                    # the Ranked book tab must never break the main backtest
        out["ranked"] = ranked_report(params, ind, months, start, end, names, industries, curves, res["holdings"])
    except Exception as error:
        out["ranked"] = {"error": str(error)}
    try:                                    # nor must the First come + rotation tab
        out["rotation"] = rotation_report(params, ind, months, start, end, names, industries, curves, res["holdings"])
    except Exception as error:
        out["rotation"] = {"error": str(error)}
    return out


def rotation_report(params, ind, months, start, end, names, industries, curves, first_come_holdings):
    """First come + quarterly rotation, laid out like the first-come report (its own line is 'Strategy')."""
    res = E.run_rotation(ind, params, months, months.index(start), months.index(end), names, industries)
    vals = res["vals"]
    lines = pd.DataFrame({"Strategy": vals["Value"] / vals["Value"].iloc[0] * 100,
                          "First come (current)": curves["Strategy"]})
    for name in curves:
        if name != "Strategy":
            lines[name] = curves[name]
    stats = pd.DataFrame({name: E.perf_stats(lines[name], params["cash_yield"]) for name in lines})
    relative = pd.DataFrame({name: E.relative_stats(lines["Strategy"], lines[name]) for name in lines if name != "Strategy"})
    metrics = pd.concat([stats, relative]).rename_axis("Metric").reset_index()
    monthly = vals.assign(Return=vals.Value.pct_change(), Exposure=1 - vals.Cash / vals.Value)
    annual = vals.Value.groupby(vals.index.year).last().pct_change()
    annual.iloc[0] = vals.Value.groupby(vals.index.year).last().iloc[0] / vals.Value.iloc[0] - 1
    trades = res["trades"]
    rotated = int(trades["Exit reason"].astype(str).str.startswith("Quarterly rotation").sum()) if len(trades) else 0
    mine = set(res["holdings"]["Symbol"]) - {"CASH"}
    theirs = set(first_come_holdings["Symbol"]) - {"CASH"} if len(first_come_holdings) else set()
    return {
        "growth": dated_rows(lines), "drawdown": dated_rows(lines / lines.cummax() - 1),
        "rolling": dated_rows(lines.pct_change(12, fill_method=None).dropna(how="all")),
        "monthly": dated_rows(monthly), "annual": records(annual.rename("Return").rename_axis("Year").reset_index()),
        "metrics": records(metrics), "trades": records(trades), "holdings": records(res["holdings"]),
        "held": records(E.monthly_holdings(ind, trades, vals, params, industries)),
        "allocation": records(res["snap"]),
        "tradeMetrics": records(pd.Series(E.trade_stats(trades), name="Value").rename_axis("Metric").reset_index()),
        "rotated": rotated, "rotationNow": bool(res["rotation_now"]), "nextRotation": res["next_rotation"],
        "common": len(mine & theirs), "held_count": len(mine),
    }


REBALANCE_NAMES = {1: "Monthly (every month-end)", 3: "Quarterly (Jan, Apr, Jul, Oct)", 6: "Half-yearly (Jan, Jul)"}


def ranked_report(params, ind, months, start, end, names, industries, curves, first_come_holdings):
    """Ranked-book portfolio rule on the same signals, compared with the first-come backtest."""
    res = E.run_ranked(ind, params, months, months.index(start), months.index(end), names, industries)
    vals = res["vals"]
    lines = pd.DataFrame({"Ranked book": vals["Value"] / vals["Value"].iloc[0] * 100,
                          "First come (current)": curves["Strategy"]})
    for name in curves:
        if name != "Strategy":
            lines[name] = curves[name]
    stats = pd.DataFrame({name: E.perf_stats(lines[name], params["cash_yield"]) for name in lines})
    relative = pd.DataFrame({name: E.relative_stats(lines["Ranked book"], lines[name])
                             for name in lines if name != "Ranked book"})
    metrics = pd.concat([stats, relative]).rename_axis("Metric").reset_index()
    monthly = vals.assign(Return=vals.Value.pct_change(), Exposure=1 - vals.Cash / vals.Value)
    mine = set(res["holdings"]["Symbol"]) - {"CASH"}
    theirs = set(first_come_holdings["Symbol"]) - {"CASH"} if len(first_come_holdings) else set()
    return {
        "settings": {"buffer": res["buffer"], "requestedBuffer": params["rk_buffer"], "force": bool(params["rk_force"]),
                     "rebalance": params["rk_rebalance"], "rebalanceName": REBALANCE_NAMES[params["rk_rebalance"]]},
        "rebalanceNow": bool(res["rebalance_now"]), "nextRebalance": res["next_rebalance"],
        "common": len(mine & theirs), "held": len(mine),
        "growth": dated_rows(lines), "drawdown": dated_rows(lines / lines.cummax() - 1),
        "metrics": records(metrics), "monthly": dated_rows(monthly),
        "holdings": records(res["holdings"]), "ranking": records(res["ranking"]), "qualified": records(res["qualified"]),
        "qualifiedNames": {sym: [names.get(sym, ""), industries.get(sym, "")]
                           for sym in (res["qualified"]["Symbol"].unique() if len(res["qualified"]) else [])},
        "trades": records(res["trades"]), "rebalances": records(res["log"]),
        "held": records(E.monthly_holdings(ind, res["trades"], vals, params, industries)),
        "tradeMetrics": records(pd.Series(E.trade_stats(res["trades"]), name="Value").rename_axis("Metric").reset_index()),
    }


def run(body):
    params = {**E.DEFAULTS, **{key: value for key, value in body.get("params", {}).items() if key in E.DEFAULTS}}
    if params["a_ema_rise"] not in E.A_EMA_RISE_CHOICES:
        raise ValueError("Setup A EMA rise must be 20%, 25% or 30%.")
    if int(params["rk_rebalance"]) not in E.RK_REBALANCE_CHOICES or int(params["rk_buffer"]) not in E.RK_BUFFER_CHOICES:
        params.update(rk_rebalance=E.DEFAULTS["rk_rebalance"], rk_buffer=E.DEFAULTS["rk_buffer"])
    params.update(rk_rebalance=int(params["rk_rebalance"]), rk_buffer=int(params["rk_buffer"]),
                  rk_force=params["rk_force"] not in (False, 0, "0", "false", "off", "Off", None))
    ind, months, latest, names, industries, meta = market_data(body, params)
    if body.get("mode") == "backtest":
        if not body.get("history"):
            meta["notices"].append("This backtest uses one constituent list across the entire period, which can introduce "
                                   "survivorship bias. Upload a constituent history in Settings to use each month's actual members.")
        result = backtest(body, params, ind, months, latest, names, industries)
    else:
        result = screener(body, params, ind, months, latest, names, industries)
        if result["provisional"]:
            meta["notices"].append("The selected month is in progress. Its signals are provisional until month-end.")
    return {**meta, **result}


def export_screener(data):
    """Excel file with the signal stocks only (stocks that passed every rule)."""
    candidates = pd.DataFrame(data.get("candidates") or [])
    signals = candidates[candidates["Status"] == "SIGNAL"] if "Status" in candidates else candidates
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        signals.to_excel(writer, sheet_name="Signals", index=False)
    return {"xlsx": base64.b64encode(output.getvalue()).decode("ascii")}


def export_report(body):
    data = body["report"]
    if body.get("kind") == "screener":
        return export_screener(data)
    sheets = {"Performance": "metrics", "Holdings": "holdings", "Growth of 100": "growth", "Monthly values": "monthly",
              "Trades": "trades", "All signals": "allSignals", "Signal funnel": "funnel",
              "Annual returns": "annual", "Allocation": "allocation"}
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        for name, key in sheets.items():
            pd.DataFrame(data.get(key) or []).to_excel(writer, sheet_name=name, index=False)
        pd.DataFrame(data["settings"].items(), columns=["Setting", "Value"]).to_excel(
            writer, sheet_name="Settings", index=False)
        ranked = data.get("ranked") or {}
        if ranked and not ranked.get("error"):
            for name, key in {"Ranked performance": "metrics", "Ranked holdings": "holdings",
                              "Ranked list": "ranking", "Ranked trades": "trades",
                              "Ranked rebalances": "rebalances", "Ranked monthly": "monthly"}.items():
                pd.DataFrame(ranked.get(key) or []).to_excel(writer, sheet_name=name, index=False)
        rotation = data.get("rotation") or {}
        if rotation and not rotation.get("error"):
            for name, key in {"Rotation performance": "metrics", "Rotation holdings": "holdings",
                              "Rotation trades": "trades", "Rotation allocation": "allocation",
                              "Rotation monthly": "monthly", "Rotation annual": "annual"}.items():
                pd.DataFrame(rotation.get(key) or []).to_excel(writer, sheet_name=name, index=False)
    return {"xlsx": base64.b64encode(output.getvalue()).decode("ascii")}
