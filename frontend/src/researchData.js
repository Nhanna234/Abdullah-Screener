// Research log shown on the Research page, newest study first.
// HOW TO ADD RESEARCH: add a new object at the TOP of STUDIES (id, date, title, summary, items),
// put any chart PNGs in frontend/public/research/ and refer to them as './research/<file>.png',
// update RESEARCH_UPDATED, then rebuild the frontend. Each item is one question with:
//   q       the question, a = short answer (one or two sentences),
//   points  supporting explanation (strings), tables [{ caption, columns, rows, note }],
//   image   { src, alt } (optional), note = method / source line (optional).
// Numbers are copied from the study outputs; the full write-ups live in the Claude project
// "Financial Research- Py" under research/.

export const RESEARCH_UPDATED = '10 Dec 2026'

export const STUDIES = [
  {
    id: 'start-date',
    date: '10 Dec 2026',
    title: 'Start-date sensitivity of returns, drawdown and holdings',
    summary: '56 backtests on real NSE prices, first signal month Jan-2022 to Aug-2026, all valued at Nov-2026. App defaults: Nifty Total Market, Setup B, 10 slots, ₹10 lakh, 0.4% cost per side, demergers adjusted.',
    items: [
      {
        q: 'How much does the start month change the backtest result?',
        a: 'A lot, even between neighbouring months. CAGR ranges from −7.7% to +42.4% (median 14.8%) depending only on the first signal month.',
        points: [
          'Moving the start by one month: Jun-2022 +376% vs Jul-2022 +177% (199 points); Jun-2024 −9% vs Jul-2024 +61% (70 points).',
          'By start year, median CAGR: 2022 starts 30.0%, 2023 starts 22.9%, 2024 starts −0.5%, 2025 starts 4.5%. Ten of the 56 cohorts lost money.',
          'Part of this is simply which market period the window covers (the 2022–23 rally vs the late-2024 peak). The next question shows that this is not the whole story.',
        ],
        tables: [{
          caption: 'Selected start months (total return and CAGR to Nov-2026)',
          columns: ['Start', 'Total return', 'CAGR', 'Max drawdown', 'Equal-weight universe, same window'],
          rows: [
            ['Jan-2022', '+290%', '32.5%', '−23.2%', '+182%'],
            ['Jun-2022', '+376%', '42.4%', '−20.2%', '+220%'],
            ['Jul-2022', '+177%', '26.5%', '−30.1%', '+189%'],
            ['Jan-2023', '+118%', '22.6%', '−31.0%', '+163%'],
            ['Jan-2024', '+55%', '16.7%', '−23.8%', '+44%'],
            ['Jun-2024', '−9%', '−3.7%', '−39.8%', '+21%'],
            ['Jul-2024', '+61%', '22.8%', '−20.1%', '+13%'],
            ['Oct-2024', '−15%', '−7.7%', '−35.0%', '+14%'],
            ['Jan-2025', '+5%', '2.5%', '−27.5%', '+21%'],
            ['Sep-2025', '+1%', '1.2%', '−19.8%', '+10%'],
            ['Oct-2025', '+26%', '23.8%', '−8.6%', '+6%'],
          ],
          note: 'CAGR is shown only for windows of 12 months or more.',
        }],
        image: { src: './research/1_total_return_by_start.png', alt: 'Total return to Nov-2026 by first signal month, with the equal-weight universe for comparison' },
      },
      {
        q: 'Is it just the different time window, or does the start date itself change the outcome?',
        a: 'The start date itself matters. Over the identical two years Nov-2024 → Nov-2026, cohorts returned anywhere from −23% to +22% — a 45-point spread with the same rules and the same market.',
        points: [
          'Method: take every cohort already running for at least 6 months at a checkpoint, rebase it to 100 there, and compare returns over the same remaining window. Whatever spread is left is pure path dependence.',
          'For comparison, the Momentum Lab strategy (which re-ranks its whole book every month) showed a spread of only 3.6 points on the same Nov-2024 → Nov-2026 window.',
          'Practical meaning: two people following identical rules, one starting a month after the other, can end two years apart by 20–45 points.',
        ],
        tables: [{
          caption: 'Returns over a common window, cohorts started ≥ 6 months before the checkpoint',
          columns: ['Window', 'Cohorts', 'Worst', 'Median', 'Best', 'Spread'],
          rows: [
            ['Nov-2023 → Nov-2026', '17', '+36.2% (start Jan-23)', '+70.0%', '+128.2% (start Jun-22)', '92 pts'],
            ['Nov-2024 → Nov-2026', '29', '−23.1% (start May-24)', '+2.4%', '+21.5% (start Jun-22)', '45 pts'],
            ['May-2025 → Nov-2026', '35', '−8.6% (start Oct-24)', '+4.4%', '+48.3% (start Jul-24)', '57 pts'],
            ['Nov-2025 → Nov-2026', '41', '−4.3% (start Dec-24)', '+1.1%', '+31.1% (start Jul-24)', '35 pts'],
          ],
        }],
        image: { src: './research/2_same_window_returns.png', alt: 'Return from Nov-2024 to Nov-2026 for each cohort started before May-2024' },
      },
      {
        q: 'Do cohorts started at different times end up holding the same stocks?',
        a: 'Not for years. In mid-2024, 24 cohorts held 22 different portfolios (20% average overlap). They only converged after the Feb-2025 sell-off emptied most portfolios and everyone rebought the same few signals.',
        points: [
          'At the Feb-2025 month-end the median cohort sold 7 of its 10 positions; in March, 22 of 36 cohorts were more than half in cash. With only 5 signals in March and 4 in April, they all bought the same names, and overlap jumped from 25% to about 70%.',
          'Only 19 of 55 pairs of cohorts started one month apart ever held an identical book, often only after 2–4 years. (Momentum Lab cohorts matched within 2 months.)',
          'Present holdings (Nov-2026) are now largely shared: JAYNECOIND (54 of 56 cohorts), SMLMAH (53), SUNFLAG (53), AXISCADES (51), GRANULES (51), SJS (49), SHRIPISTON (48), NAVINFLUOR (43), then CENTUM (33), GLENMARK (29), CEMPRO (23), KIRLOSENG (20). 29 distinct stocks across all cohorts; neighbouring cohorts overlap a median 82%.',
        ],
        tables: [{
          caption: 'How similar the holdings are (cohorts running ≥ 6 months)',
          columns: ['Month', 'Cohorts', 'Distinct portfolios', 'Mean pairwise overlap'],
          rows: [
            ['Jun-2023', '12', '10', '37%'], ['Jun-2024', '24', '22', '20%'], ['Dec-2024', '30', '27', '25%'],
            ['Jun-2025', '36', '18', '71%'], ['Dec-2025', '42', '22', '67%'], ['Jun-2026', '48', '15', '74%'],
            ['Nov-2026', '53', '19', '67%'],
          ],
          note: 'Overlap = shared stocks ÷ all stocks held by either cohort (Jaccard index).',
        }],
        image: { src: './research/3_holdings_overlap.png', alt: 'Mean pairwise holdings overlap across cohorts over time' },
      },
      {
        q: 'What actually caused the differences in % returns?',
        a: 'A handful of big winners that only some cohorts owned. Whether a cohort caught them depended on having a free slot in the month they signalled — and most of the time most cohorts did not.',
        points: [
          'First come, first served: a full book cannot take a stronger new signal. New signals are ignored when all 10 slots are taken.',
          'Very long holding periods: winners are kept until a month-end close below the 12M EMA, so an early winner blocks a slot for years (Gravita 26 months, BSE 25 months).',
          'Sizing by current equity: a cohort that is already ahead buys the next winner with a bigger cheque — the Jun-2022 cohort put ₹3.8 lakh into BSE versus ₹1 lakh for the first slots — so early luck compounds.',
          'The single largest contributor typically supplied 20–56% of a cohort’s total profit. Most frequent top contributors: NAVINFLUOR (16 cohorts), BSE (10), GRSE (7), GALLANTT (5).',
        ],
        tables: [
          {
            caption: 'Jun-2022 vs Jul-2022 start — profit by stock (₹ lakh); total profit 37.2 vs 17.4',
            columns: ['Stock', 'Jun-2022 cohort', 'Jul-2022 cohort', 'What happened'],
            rows: [
              ['BSE', '+8.51', '0', 'Jun cohort bought it in Aug-24 with ₹3.8 L (+224%); Jul cohort never held it'],
              ['GRAVITA', '+6.91', '0', 'Signalled Jun-22, before the Jul cohort existed; held to Aug-24 (+691%)'],
              ['PRICOLLTD', '+2.06', '0', 'Signalled Jun-22 (+206%)'],
              ['LUMAXTECH', '+1.74', '0', ''],
            ],
          },
          {
            caption: 'Jul-2024 vs Jun-2024 start — profit by stock (₹ lakh); total profit 6.1 vs −0.9',
            columns: ['Stock', 'Jul-2024 cohort', 'Jun-2024 cohort', 'What happened'],
            rows: [
              ['LAURUSLABS', '+4.51', '0', 'Signalled Jul-24; still held (+451%)'],
              ['BSE', '+1.95', '0', 'Signalled Aug-24 (+224%)'],
              ['GALLANTT', '+0.90', '0', 'Signalled Nov-24 (+115%)'],
            ],
          },
          {
            caption: 'Why cohorts missed the big winners',
            columns: ['Winner (signal month)', 'Signals that month', 'Cohorts that bought', 'Missed: all slots full', 'Missed: free slot but ranked out'],
            rows: [
              ['GRAVITA (Jun-22)', '6', '6 of 6', '0', '0'],
              ['LAURUSLABS (Jul-24)', '9', '1', '27', '3'],
              ['BSE (Aug-24)', '4', '11', '21', '0'],
              ['ACUTAAS (Oct-25)', '16', '1', '13', '32'],
            ],
          },
        ],
      },
      {
        q: 'How does drawdown change with the start date?',
        a: 'Median maximum drawdown is −23.8%, but the drawdown you live through also depends on the start date: within the same Nov-2024 → Nov-2026 window, the worst drop ranged from −19.6% to −39.0%.',
        points: [
          'Range across all 56 starts: −4.8% (cohorts too young to meet a sell-off) to −39.8%.',
          '29 cohorts hit their trough in Feb-2025 and 17 in Mar-2026.',
          'Planning number: expect −25% to −35%, i.e. ₹2.5–3.5 lakh on ₹10 lakh.',
        ],
        image: { src: './research/4_max_drawdown.png', alt: 'Maximum drawdown by first signal month' },
      },
      {
        q: 'Does the strategy beat simply holding the whole universe equally?',
        a: 'Usually not. Only 18 of 56 cohorts beat an equal-weight basket of the same 748 stocks over the same window; median CAGR was 14.8% for the strategy vs 18.7% for the basket.',
        points: [
          'The median shortfall is 8.8 points of total return. The cohorts that win do so on a few large winners.',
          'Both numbers share the same survivorship bias (today’s index list applied to the past). That bias flatters early start dates most — stocks like BSE and Gravita are in today’s Total Market partly because they went up — so the +290% to +385% of the 2022 cohorts is likely overstated.',
        ],
      },
      {
        q: 'Do these conclusions depend on the data fix or on using Setup A as well?',
        a: 'No. Raw prices and Setups A+B give the same picture.',
        tables: [{
          caption: 'Robustness checks (same 56 start months)',
          columns: ['Variant', 'CAGR median [range]', 'Same-window spread, Nov-24 → Nov-26', 'Max drawdown, median'],
          rows: [
            ['Setup B, demergers adjusted (main)', '14.8% [−7.7%, 42.4%]', '45 pts', '−23.8%'],
            ['Setup B, raw prices (as the app sees them)', '14.6% [−7.7%, 42.4%]', '49 pts', '−23.8%'],
            ['Setups A+B, adjusted', '15.8% [−6.2%, 43.7%]', '39 pts', '−23.2%'],
          ],
        }],
      },
      {
        q: 'What does this mean in practice, and what should be tested next?',
        a: 'Treat any single backtest as one draw from a wide distribution, and expect live results to differ from it by 20–40 points over two years even with perfect execution. The path luck comes from the portfolio rules, not the signals.',
        points: [
          'The Jan-2025 → Nov-2026 run (+4.7%, fully invested) was a typical 2024/25 start, not a broken result.',
          'Realistic central expectation: about 15% CAGR with a −24% to −35% drawdown, before any survivorship correction.',
          'Candidate fixes to test with the same 56-start method: (1) let a strong new signal replace the weakest holding; (2) 15–20 slots with smaller positions; (3) a staggered start in 3 tranches a month apart; (4) rebalance to equal weight every 6 or 12 months; (5) adjust demergers and use historical index constituents.',
          'Judge any change by a narrower same-window spread and a better median, not a higher best case.',
        ],
        note: 'Method: 168 backtests (56 starts × 3 variants) through the app’s own engine.run_backtest at commit 1d89fd2; prices from NSE daily reports (eod2_data mirror) to 4 Dec 2026, split/bonus adjusted, 15 demergers/rights back-adjusted; constituents: NSE snapshot of 15 Nov 2026. Feeding the same raw prices through the website’s code path reproduced the results exactly. Full note: research/ema-reclaim-start-date-sensitivity-2026-12-10.md.',
      },
    ],
  },
  {
    id: 'demergers',
    date: '29 Nov & 10 Dec 2026',
    title: 'Price data: demergers are not adjusted',
    summary: 'Found while checking why Strides Pharma appeared as a Setup A signal in Mar-2026.',
    items: [
      {
        q: 'Why did Strides Pharma (STAR) show up as a Setup A signal in Mar-2026?',
        a: 'Because of an unadjusted demerger. On raw prices the 12M EMA stays artificially high after the Dec-2024 demerger, so a stock in a real uptrend looks like it is reclaiming a flat EMA. Under the new 20% EMA-rise rule it fails on either price series.',
        points: [
          'On 6 Dec 2024 Strides demerged its CDMO business (OneSource); the price stepped from ₹1,485 to about ₹650–683 in one day.',
          'Raw prices: February closed below the EMA and March above it (a reclaim), but the EMA had risen only 3% from its 12-month low — fails the 20% rule. It passed the old rule as “A · Flat”, which is what the app was still running at the time.',
          'Adjusted prices: the EMA is up 43%, but February already closed above it — no reclaim, so not Setup A at all.',
        ],
        tables: [{
          caption: 'STAR, March 2026, monthly closes from NSE',
          columns: ['', 'Raw prices (demerger not adjusted)', 'Demerger-adjusted'],
          rows: [
            ['Feb close vs 12M EMA', '₹851.55 vs ₹871 → below', '₹851.55 vs ₹822 → above'],
            ['Mar close vs 12M EMA', '₹937.75 vs ₹882 → above (reclaim)', 'above'],
            ['EMA ÷ lowest EMA of last 12 months', '882 ÷ 854 = 1.03', '839 ÷ 587 = 1.43'],
            ['New Setup A (EMA rise ≥ 20%)', 'fails', 'no reclaim'],
          ],
        }],
      },
      {
        q: 'How widespread is the problem, and how much does it move backtests?',
        a: '15 unadjusted events in the Total Market universe since 2020 (13 demergers plus 2 rights issues). On raw prices 37 of 56 start-date cohorts traded at least one of these stocks and took false EMA exits on the fake one-day crash.',
        points: [
          'Median results barely move, but single cohorts can: the Dec-2023 cohort was forced out of STAR at −1% in Dec-2024 purely by the demerger drop, costing 33 points of growth versus adjusted prices.',
          'Yahoo Finance, the app’s data source, generally does not adjust Indian demergers either. A fix needs NSE corporate-action data (or skipping a stock for 13 months after a demerger).',
        ],
        tables: [{
          caption: 'Unadjusted events found (NSE corporate-action records); factor = ex-date open ÷ previous close',
          columns: ['Symbol', 'Ex-date', 'Event', 'Factor'],
          rows: [
            ['SUVEN', '21-Jan-2020', 'Demerger', '0.050'], ['TATACHEM', '04-Mar-2020', 'Demerger', '0.435'],
            ['BORORENEW', '06-Mar-2020', 'Demerger', '0.252'], ['M&MFIN', '22-Jul-2020', 'Rights issue', '0.592'],
            ['ANANTRAJ', '06-Oct-2020', 'Demerger', '0.535'], ['HERITGFOOD', '20-Jan-2023', 'Rights 1:1 at ₹0 premium', '0.498'],
            ['EDELWEISS', '02-Jun-2023', 'Demerger', '0.526'], ['STAR', '06-Dec-2024', 'Demerger', '0.438'],
            ['SIEMENS', '07-Apr-2025', 'Demerger', '0.497'], ['QUESS', '15-Apr-2025', 'Demerger', '0.470'],
            ['ABFRL', '22-May-2025', 'Demerger', '0.364'], ['TMPV', '14-Oct-2025', 'Demerger', '0.605'],
            ['VEDL', '30-Apr-2026', 'Demerger', '0.374'], ['INDIAGLYCO', '02-Sep-2026', 'Demerger', '0.202'],
            ['HEGAM', '07-Sep-2026', 'Demerger', '0.357'],
          ],
          note: 'Scan threshold: a one-day open below the previous close by more than 30% that did not recover within 10 days. Smaller demergers (e.g. ITC → ITC Hotels, 6 Jan 2025) are in NSE’s records but fall below this threshold.',
        }],
      },
    ],
  },
  {
    id: 'setup-a',
    date: '29 Nov 2026',
    title: 'Setup A: EMA-rise rule replacing the EMA-slope rule',
    summary: 'Setup A now needs the 12M EMA (signal month included) to be at least 20% (or 25% / 30%) above its lowest value of the last 12 months.',
    items: [
      {
        q: 'What kind of stock does the 20%+ EMA-rise rule let through?',
        a: 'Only strong leaders that have just dipped below their 12-month EMA and come back. Flat bases, turnarounds and steady uptrends are rejected — few signals, by design.',
        points: [
          'The 12M EMA is slow: for it to rise 30% in a year the stock must have risen roughly 60–80% over 12–15 months and held it.',
          'Such a stock usually sits 15–30% above its EMA, so closing below it takes a correction of about 20% or more from the peak.',
          'Rule 5 (30% above the 12-month low) becomes almost redundant, and the A · Rising / A · Flat tiers merged into A · Reclaim.',
        ],
        tables: [{
          caption: 'Illustrative monthly price paths ending with a reclaim month (simulation, not real stocks)',
          columns: ['Price path', 'Reclaims the EMA?', 'EMA now ÷ 12-month min EMA', 'Old rule (slope)', 'New rule at 30%'],
          rows: [
            ['Flat 2-year base, small dip, +8% reclaim', 'yes', '1.01', 'A · Flat', 'rejected'],
            ['40% crash, 9-month rebound, dip, reclaim', 'yes', '1.14', 'A · Rising', 'rejected'],
            ['+2%/month for 15 months, 15% fall, reclaim', 'yes', '1.14', 'A · Rising', 'rejected'],
            ['+4%/month for 15 months, 20% fall, reclaim', 'yes', '1.33', 'A · Rising', 'passes'],
            ['Same, but only a 14% fall', 'never fell below the EMA', '1.37', '—', '—'],
          ],
        }],
      },
    ],
  },
  {
    id: 'win-rate',
    date: '29 Nov & 10 Dec 2026',
    title: 'Win rate: why it is low and what could raise it',
    summary: 'Requested target: a win rate near 45–50%.',
    items: [
      {
        q: 'What win rate does the strategy actually produce?',
        a: 'For cohorts running at least two years, the closed-trade win rate has a median of 40%, ranging from 18% to 49% depending on the start month.',
        points: [
          'The app counts closed trades only. In short backtests, winners are often still open (and excluded) while losers have already closed, so the win rate reads lower than it really is.',
          'Win rate is not the goal on its own: 35% wins averaging +40% with losses averaging −8% earns +8.8% per trade; 50% wins at +15% with the same losses earns only +3.5%.',
        ],
      },
      {
        q: 'Why is the win rate structurally low, and which changes could raise it?',
        a: 'Entries sit right next to the exit line (a month-end close below the 12M EMA), so normal wobbles end many trades as small losses, while profit comes from a few large winners. These levers are candidates to test, not yet backtested.',
        tables: [{
          caption: 'Candidate changes, most useful first',
          columns: ['Change', 'How it raises the win rate', 'Cost'],
          rows: [
            ['Market filter: buy only when Nifty 500 closes above its own 12M EMA', 'Removes failed entries in falling markets', 'Fewer trades; misses early recoveries'],
            ['Confirmation entry: buy only above the signal month’s high next month', 'Filters out reclaims that fail at once', 'Higher entry price; some winners never trigger'],
            ['Relative-strength filter: 6/12-month return above the Nifty 500’s', 'Leaders hold their EMA better', 'Fewer signals'],
            ['Profit protection after a 20%+ gain', 'Stops good trades turning into losses', 'Can exit winners that would recover'],
            ['Lower extension exit (1.7× → 1.4–1.5×)', 'Takes profit sooner', 'Caps the biggest winners'],
          ],
          note: 'A tight fixed stop-loss would lower the win rate, not raise it.',
        }],
      },
    ],
  },
  {
    id: 'weekly',
    date: '27–29 Nov 2026',
    title: 'Weekly timeframe experiment (dropped)',
    summary: 'A weekly version was built twice and removed from the app on 29 Nov 2026.',
    items: [
      {
        q: 'Was a weekly version of the strategy tried, and why was it dropped?',
        a: 'Yes — first a pullback to the 10-week EMA with a 20% target and 7.5% stop, then a weekly reversal candle (return > 4%, closing range > 75%) scanning only monthly-signal stocks. The first real backtests were poor, so the weekly timeframe was removed completely.',
        points: [
          'Likely causes, from reviewing the design (not confirmed with result data):',
          'Main structural problem: the exit (a weekly close below the 10W EMA) sat right next to the entry, so ordinary weekly swings ended trades quickly.',
          'Short trades with 0.8% round-trip cost lost much of the edge to costs.',
          'Restricting the scan to monthly-signal stocks left too few trades, so the 10-slot portfolio was mostly in cash.',
          'No real-data result tables were recorded for this experiment.',
        ],
      },
    ],
  },
]
