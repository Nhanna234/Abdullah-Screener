# EMA Reclaim Lab

Streamlit app that screens NSE indices for the monthly **EMA-reclaim breakout** and backtests it.

**Buy = Setup A or Setup B (month-end):**
- **A · Reclaim** — previous close below the 12-month EMA, this close above it · month return ≥ 5% ·
  closing range ≥ 0.80 · the 12M EMA (signal month included) has risen ≥ 20% from its lowest value of
  the past 12 months (Settings: 20%, 25% or 30%).
- **B · Pullback reversal** — 12-month closing high made 2–5 months earlier (1–4 pullback candles) ·
  every close since the high at/above the EMA · EMA rising (≥ +3% in 6 months) · pullback average daily
  volume ≤ 0.8× the 12 months ending at the high · optional (off): reversal-month volume ≥ pullback average ·
  signal-month low within −10%…+5% of that month's EMA · close above EMA · return ≥ 5% · closing range ≥ 0.60.
- **Both:** close ≥ 30% above the 12-month low · not already above 1.7× EMA · ≥ 24 months of
  history · liquidity floor.

**Defaults:** universe Nifty Total Market, Setup B only (switch to A + B or A only in the sidebar).

**Rank:** B · Pullback first, then A · Reclaim; within each, Close / 12-month low.
**Exit:** close below EMA or Close/EMA > 1.7.
**Portfolio:** 10 slots, unfilled slots stay in cash, new signals ignored when full.

Indices: Nifty 50, 100, 200, LargeMidcap 250, Smallcap 100, Smallcap 250, 500, Microcap 250, Total Market.

## Files

| File | Purpose |
|---|---|
| `app.py` | Streamlit entry point that serves the prebuilt React dashboard |
| `dashboard.py` | Python bridge for the screener, backtest, and Excel export |
| `frontend/` | React and Vite source plus the compiled dashboard in `dist/` |
| `streamlit_legacy.py` | Original Streamlit interface |
| `engine.py` | Signals, screener, portfolio simulation, analytics (pure pandas, no Streamlit) |
| `data.py` | Constituent lists, per-stock Yahoo price store, Nifty 50 / 500 TRI benchmarks |
| `requirements.txt` | Pinned dependencies |

## Deploy on Streamlit Community Cloud

1. Push the project to GitHub, including `frontend/dist` and `constituents`. Omit `frontend/node_modules` and `__pycache__`.
2. On Streamlit Community Cloud, create an app from the repository and branch you pushed.
3. Use `app.py` as the **main file path**. Choose Python **3.13** under Advanced settings to match the tested runtime.
4. Deploy. The first screen or backtest downloads prices for the selected index. Later runs reuse stored prices and refresh them after the weekday 5 pm IST cutoff.

## Things to know

- **Yahoo throttling.** Streamlit Cloud apps share IP addresses, and Yahoo sometimes rate-limits them.
  The app downloads in batches of 50 with retries and shows how many stocks have data. If coverage is
  below 90%, wait a few minutes and enable **Refresh prices on next run** in Settings; results cover only stocks with data.
- **Cold starts.** Streamlit Cloud puts apps to sleep after 12 hours without traffic, and a reboot or
  redeploy clears the price store, so the next visit downloads again.
- **Constituents** come from NSE's official CSV files (three mirrors). If they're blocked, the app uses the bundled dated snapshot. You can also
  upload a CSV in Settings.
- **Benchmarks** default to the Total Return Index (stock prices are dividend-adjusted), from niftyindices.com,
  with the price index or Yahoo as fallback; the source used is shown under the backtest KPIs.
- **Survivorship bias.** By default today's constituent list is used for every past month, which flatters the
  backtest; the index benchmarks do not share this bias, so the gap to them is overstated. Upload a **constituent
  history** under Settings (same format as the Momentum Lab: one column per `YYYY-MM-DD` effective date, tickers
  below) to use each month's actual members: signals and Ranked Book buys are limited to the list effective at
  each month-end, and a Ranked Book holding that leaves the index is sold at the next quarterly rebalance.

Rules output, not investment advice.

## React dashboard

The compiled assets in `frontend/dist` are served by Streamlit. No Node server is required in the hosted environment.

To run the included build locally:

```powershell
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

After changing the React source, rebuild and commit the updated build output:

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
```

To use the original interface locally, run
`python -m streamlit run streamlit_legacy.py`. The React dashboard calls the
same engine. If the official NSE endpoints fail, the app uses the bundled
snapshots downloaded on 15 November 2026 and shows that source in the results.

### Chart tools

After loading a stock, choose **Trend line** or **Measure** and click two
different candles in the price pane. **Horizontal level** takes one click.
**Undo drawing** removes the latest annotation, **Clear drawings** removes all
annotations, and Escape cancels a tool. Drawings are temporary for the current
ticker and timeframe.

## Lending companies

On by default (Settings → Lending companies): banks, NBFCs, housing finance companies and financial institutions are
left out of every screen and backtest, using `lender_filter.py` — the same file as the Abu Abdullah app (NSE's
basic industry, cached 30 days, with name and Nifty NBFC index rules when NSE does not answer). Insurers, AMCs,
brokers, exchanges and holding companies stay in. Optional: leave out all financial companies; always/never-exclude
symbol lists (remembered in the browser). For US indices the GICS sub-industry decides (banks, consumer finance,
mortgage finance). Each run shows the list of companies left out with the reason.

## US indices (S&P 500, Nasdaq 100)

The index list also offers **S&P 500** and **Nasdaq 100**. Lists come from Wikipedia-derived CSVs on GitHub
(`datasets/s-and-p-500-companies`, `Gary-Strauss/NASDAQ100_Constituents`), falling back to the snapshots in
`constituents/` (7 Dec 2026). Prices are Yahoo tickers without `.NS` (BRK.B → BRK-B), cached separately from NSE
symbols (`AAPL@US`), and count as final after 5 pm New York time. Benchmarks are the S&P 500 and Nasdaq-100 from
Yahoo (`^SP500TR`/`^XNDX`, or `^GSPC`/`^NDX` for price). Amounts are shown in $; the turnover filter's "crore"
means $10 million. Rules, settings and the Ranked book are the same as for NSE.

## First come + rotation (Backtest page)

A third **Portfolio rule** (`engine.run_rotation`, `simulate(..., rotate=True)`): First come every month, plus a
quarterly rotation at the closes of March, June, September and December. Holdings held for more than 3 months are
ranked by close ÷ 12-month low and the weakest — at most 30% of the slots (3 of 10) — are sold at the next open and
replaced by that month's strongest new signals. A stock is only rotated out when a new signal is available to replace
it; normal exits (close below the EMA, extension above the limit) still apply every month, including during a new
entrant's first 3 months. First come's own results are unchanged.

## Ranked book (Backtest page)

The Backtest page has a **Portfolio rule** switch. **First come (current)** is the original backtest, unchanged.
**Ranked book** runs the same signals through a ranked, rebalanced portfolio (`engine.run_ranked`): every stock whose
buy signal is still alive (no month-end close below the EMA or above the extension limit since) is ranked by close ÷
12-month low; at each rebalance (default quarterly: end of Jan, Apr, Jul, Oct) holdings ranked below the top 25 are
sold, and with the **mandatory 30% rebalance** (default on) the worst-ranked remaining holdings are also sold until at
least 30% of the slots are replaced. Free slots are refilled from the top of the ranking every month. It makes holdings
and results nearly independent of the first signal month (see the Research page). Rebalance frequency, the hold buffer
and the mandatory rebalance are set on the tab (`rk_rebalance`, `rk_buffer`, `rk_force`).

Defaults changed on 15 Dec 2026: trading cost 1% per side (was 0.4%), Setup B's EMA must have risen at least 10% over
12 months (was 3% over 6), hold buffer top 25 (was 15), mandatory 30% rebalance on (new).

## Research tab

The dashboard's **Research** page records what testing has shown about the strategy, as questions and answers with
the supporting tables and charts. Content lives in `frontend/src/researchData.js` (newest study first); charts go in
`frontend/public/research/`. Add a new study object at the top of `STUDIES`, update `RESEARCH_UPDATED`, then rebuild
the frontend (`npm --prefix frontend run build`). Full write-ups are kept in the Claude project under `research/`.
