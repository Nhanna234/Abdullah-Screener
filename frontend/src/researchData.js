// Research log shown on the Research page, newest study first.
// HOW TO ADD RESEARCH: add a new object at the TOP of STUDIES (id, date, title, summary, items),
// put any chart PNGs in frontend/public/research/ and refer to them as './research/<file>.png',
// update RESEARCH_UPDATED, then rebuild the frontend. Each item is one question with:
//   q       the question, a = short answer (one or two sentences),
//   points  supporting explanation (strings), tables [{ caption, columns, rows, note }],
//   image   { src, alt } (optional), note = method / source line (optional).
// Numbers are copied from the study outputs; the full write-ups live in the Claude project
// "Financial Research- Py" under research/.

export const RESEARCH_UPDATED = '26 Dec 2026'

export const STUDIES = [
  {
    id: 'pit-tm-calendar-years',
    date: '26 Dec 2026',
    title: 'Point-in-time Nifty Total Market: First come vs Ranked book by calendar year, start month and yearly restart',
    summary: 'Setup B with the app’s current defaults (cost 1%, EMA rising 10% over 12 months, volume filter off, quarterly Ranked book with top 25 and the mandatory 30% rebalance), on the point-in-time Nifty Total Market history (15 effective dates, 1,139 stocks; each month uses the list in force at that month-end). Lenders excluded (74 by the app’s rule; MAS Financial, a past lender the rule cannot see, was never bought). 56 historical members have no prices. NSE daily prices with demergers adjusted. Each window is a fresh ₹10 lakh portfolio; month-end drawdowns; benchmarks are price indices.',
    items: [
      {
        q: 'How did the two rules do in each calendar year, and over the whole period?',
        a: 'The Ranked book beat First come in all seven years (by 9 to 77 points) and over Jan-2020 → Nov-2026 earned 37.1% a year against 18.3%, with the same drawdown of about −30%. Nifty 500 earned 14.0%.',
        tables: [{
          caption: 'Calendar years: signals at the previous December close, money invested from the first trading day of January',
          columns: ['Window', 'First come return', 'Ranked return', 'First come max DD', 'Ranked max DD', 'First come trades', 'Ranked trades', 'First come win %', 'Ranked win %', 'Nifty 500'],
          rows: [
            ['2020', '6.3%', '32.2%', '−26.9%', '−18.6%', '22', '28', '41%', '36%', '16.7%'],
            ['2021', '31.4%', '108.4%', '−3.5%', '−6.4%', '16', '31', '63%', '55%', '30.2%'],
            ['2022', '−19.7%', '−5.1%', '−26.4%', '−19.0%', '27', '29', '30%', '31%', '3.0%'],
            ['2023', '67.2%', '91.5%', '−5.3%', '−12.1%', '11', '26', '82%', '73%', '25.8%'],
            ['2024', '32.6%', '75.0%', '−4.0%', '−6.9%', '16', '31', '56%', '65%', '15.2%'],
            ['2025', '−21.5%', '−12.6%', '−26.1%', '−24.8%', '26', '27', '35%', '41%', '6.7%'],
            ['2026 (Jan–Nov)', '−5.4%', '23.5%', '−13.2%', '−9.1%', '20', '27', '40%', '41%', '2.2%'],
            ['Jan-2020 → Nov-2026', '18.3% CAGR', '37.1% CAGR', '−30.6%', '−29.9%', '90', '146', '38%', '51%', '14.0% CAGR'],
          ],
          note: 'Win % counts every position opened in the window, with open ones valued at the window’s last close (closed trades alone understate it, because a year’s winners are usually still held).',
        }],
        image: { src: './research/14_pit_calendar_years.png', alt: 'Calendar-year returns of First come, Ranked book and Nifty 500' },
        points: [
          'The edge is not a higher win rate — First come often wins more often. Over the full period First come’s top 5 trades (DIXON, ANANTRAJ, DEEPAKNTR and two others) made 92% of its profit; the Ranked book’s top 5 made 54%. The Ranked book owns the same big winners but stays fully invested in the strongest live trends.',
          'Both rules lost money in 2022 and 2025 while Nifty 500 rose. The Ranked book softens these years but does not avoid them — this is the style risk of small and mid-cap momentum.',
          'These numbers match the app’s own point-in-time setup. The stricter overnight study of 24 Dec (renamed stocks priced, 24 past lenders removed by hand) found 30.6% vs 21.7%: the direction is robust, the size of the gap (9 to 19 points a year) is not.',
        ],
      },
      {
        q: 'Does it matter whether the year starts in January or in February (just after the January rebalance)?',
        a: 'Not for the Ranked book: Feb-2020 → Nov-2026 earned 37.2% a year against 37.1% for Jan-2020 → Nov-2026, with an identical drawdown, and the yearly windows split 4–3. First come, which has no rebalance, swings by up to 35 points depending only on the start month — the Ranked book is far less sensitive to when you start.',
        tables: [{
          caption: 'Returns: Jan → Dec windows (first rebalance after one month) vs Feb → Jan windows (decided at the January close, first rebalance after three months)',
          columns: ['Year', 'Ranked Jan–Dec', 'Ranked Feb–Jan', 'First come Jan–Dec', 'First come Feb–Jan', 'Nifty 500 Jan–Dec', 'Nifty 500 Feb–Jan'],
          rows: [
            ['2020', '32.2%', '23.9%', '6.3%', '19.4%', '16.7%', '14.6%'],
            ['2021', '108.4%', '116.7%', '31.4%', '37.1%', '30.2%', '32.0%'],
            ['2022', '−5.1%', '−10.9%', '−19.7%', '11.6%', '3.0%', '0.1%'],
            ['2023', '91.5%', '114.6%', '67.2%', '53.9%', '25.8%', '32.6%'],
            ['2024', '75.0%', '29.5%', '32.6%', '20.3%', '15.2%', '9.0%'],
            ['2025', '−12.6%', '−4.5%', '−21.5%', '−12.7%', '6.7%', '6.9%'],
            ['2026', '23.5% (11 m)', '31.2% (10 m)', '−5.4% (11 m)', '30.2% (10 m)', '2.2%', '5.7%'],
            ['Full period CAGR', '37.1%', '37.2%', '18.3%', '20.7%', '14.0%', '14.2%'],
          ],
          note: 'Feb → Jan detail (Ranked / First come): max DD 2020 −18.2% / −16.0%, 2021 −5.3% / −5.0%, 2022 −18.8% / −9.4%, 2023 −7.9% / −5.6%, 2024 −19.7% / −10.8%, 2025 −14.8% / −15.5%, 2026 −6.2% / −9.2%.',
        }],
        points: [
          'The year-to-year differences are market timing, not the rebalance: shifting a window by one month swaps one month at each end. Feb-24 → Jan-25 includes the sharp small-cap fall of January 2025 (29.5% vs 75.0% for calendar 2024).',
          'Selling 3 stocks at the January rebalance only one month after a December start cost nothing measurable. Starting on 1 January and accepting the January-end swaps is fine; waiting a month to avoid them gains nothing.',
        ],
      },
      {
        q: 'Is it better to restart the portfolio fresh every January or to hold continuously?',
        a: 'Hold continuously. Restarting every January cut First come from 18.3% to 8.4% a year. For the Ranked book the restart was 38.4% against 37.1% with a slightly smaller drawdown — too small and too few restarts (six) to act on, and it would add a yearly tax cost the backtest ignores.',
        tables: [{
          caption: 'Jan-2020 → Nov-2026. Restart = at each December close rebuild a fresh portfolio (stocks in both the old and new portfolio kept; everything else sold at 1% cost)',
          columns: ['Rule', 'Hold continuously', 'Restart every January', 'Portfolio replaced at each restart'],
          rows: [
            ['First come', '18.3% CAGR, −30.6% max DD', '8.4% CAGR, −35.3% max DD', '98%'],
            ['Ranked book', '37.1% CAGR, −29.9% max DD', '38.4% CAGR, −27.3% max DD', '49%'],
          ],
          note: 'Ranked book restart if every stock is sold and rebought: 37.2%.',
        }],
        points: [
          'A fresh First come portfolio can buy only that month’s signals, so each restart throws away its winners and leaves money in cash.',
          'For the Ranked book a January restart is really the January rebalance moved one month earlier and made a full refresh to the top 10. About half the portfolio changes each time, crystallising short-term gains every year.',
        ],
      },
    ],
  },
  {
    id: 'pit-overnight-dec-24',
    date: '24 Dec 2026',
    title: 'Point-in-time study: First come vs Ranked book on Nifty 500 and Nifty Total Market, plus three improvement ideas',
    summary: 'Overnight research run on the point-in-time constituent histories of Nifty 500 and Nifty Total Market, Jan-2020 → Nov-2026, app engine and defaults of 20 Dec, lenders excluded. Stricter data than the app: 18 renamed stocks priced and 24 past lenders removed by hand; 38 historical names still unpriced. The full write-up is a 31-page PDF research book.',
    items: [
      {
        q: 'Which rule did better on point-in-time data?',
        a: 'The Ranked book, in both universes: 30.6% vs 21.7% a year on Total Market and 23.2% vs 11.6% on Nifty 500, with a similar or smaller drawdown. Across 71 start months it beat First come in 100% of starts on Total Market and 97% on Nifty 500.',
        tables: [
          {
            caption: 'Jan-2020 → Nov-2026, ₹10 lakh',
            columns: ['Book', 'CAGR', 'Max DD', 'Sharpe', 'Sortino'],
            rows: [
              ['Nifty 500 · First come', '11.6%', '−38.5%', '0.34', '0.53'],
              ['Nifty 500 · Ranked book', '23.2%', '−29.4%', '0.72', '1.17'],
              ['Total Market · First come', '21.7%', '−32.4%', '0.72', '1.18'],
              ['Total Market · Ranked book', '30.6%', '−30.6%', '0.94', '1.52'],
              ['Nifty 500 index (price)', '14.2%', '−29.0%', '0.48', '0.70'],
            ],
          },
          {
            caption: '71 start months (Jan-2020 … Nov-2025, all to Nov-2026)',
            columns: ['Book', 'Median CAGR', 'Median max DD', 'Ranked beats First come'],
            rows: [
              ['Nifty 500 · First come', '5.9%', '−36.8%', ''],
              ['Nifty 500 · Ranked book', '19.5%', '−29.4%', '97% of starts'],
              ['Total Market · First come', '12.4%', '−35.6%', ''],
              ['Total Market · Ranked book', '29.1%', '−29.8%', '100% of starts'],
            ],
          },
        ],
        points: [
          'Survivorship bias is large: using today’s list instead of the point-in-time lists inflates Nifty 500 First come from 11.6% to 36.7% a year.',
          'Planning range for the Ranked book over a full cycle: 12–22% a year, with a −30% to −40% drawdown and possibly 1½–2 years below a previous peak.',
        ],
      },
      {
        q: 'Did any of the three improvement ideas pass?',
        a: 'No. Each was pre-registered (pass = median CAGR up at least 2 points with drawdowns no more than 2 points worse, in both universes) and none passed; all three combined were worse still.',
        tables: [{
          caption: 'Change in median CAGR across start months: Nifty 500 First come / Ranked · Total Market First come / Ranked',
          columns: ['Idea', 'Change', 'Verdict'],
          rows: [
            ['1. No new buys while Nifty 500 is below its 12-month EMA', '−2.0 / −1.0 / +0.3 / −1.5 points', 'Don’t adopt'],
            ['2. At most 2 stocks per industry', '−0.5 / −5.8 / +0.4 / −5.4 points', 'Don’t adopt'],
            ['3. Volume dry-up filter back on (80%)', '−2.4 / −1.8 / −1.2 / −7.2 points', 'Don’t adopt'],
            ['All three combined', '−0.6 / −7.2 / +1.2 / −10.8 points', 'Don’t adopt'],
          ],
        }],
        note: 'Benchmarks are price indices (add about 1.3% a year for dividends). Total Market lists before Oct-2021 are a reconstruction, because the index launched then.',
      },
    ],
  },
  {
    id: 'ranking-recency-distance-cr',
    date: '16 Dec 2026',
    title: 'Ranking the Ranked Book: signal recency, distance from the EMA and a 70% closing range',
    summary: 'Can choosing stocks by more than Close ÷ 12-month low do better? Tested: preferring recent signals, buying only within 20% of the 12-month EMA, and requiring a closing range above 70% — alone and combined. Ranked Book, Nifty Total Market (today’s list), app defaults of 15 Dec (cost 1%, EMA 10%/12 months, top 25, mandatory 30% rebalance), NSE prices with demergers adjusted. Main period Jan-2022 → Nov-2026, plus all 56 start months as a robustness check. The research copy of the engine reproduces the app exactly.',
    items: [
      {
        q: 'Did the proposed combination improve the strategy?',
        a: 'No — it was clearly worse. The three combined versions earned 11–18% a year from Jan-2022, against 29.2% for the current ranking, and 3–14% at the median across start months, against 26.9%. The “within 20% of the EMA” rule causes most of the damage.',
        tables: [{
          caption: 'Ranked Book variants. Jan-2022 → Nov-2026 single run, and across 56 start months (CAGR for the 47 starts with 12+ months)',
          columns: ['Variant', 'CAGR from Jan-22', 'Max DD from Jan-22', 'Sharpe', 'Win rate', 'Median CAGR, 56 starts', 'Worst DD, 56 starts', 'Pairs ≥ 90% same'],
          rows: [
            ['Current: Close ÷ 12M low', '29.2%', '−33.0%', '1.08', '46%', '26.9%', '−34.0%', '98%'],
            ['Recency first, then score', '22.3%', '−32.4%', '0.92', '48%', '18.8%', '−35.2%', '95%'],
            ['Score 50% + recency 50%', '31.7%', '−37.6%', '1.11', '48%', '25.0%', '−39.3%', '98%'],
            ['Score 75% + recency 25%', '39.1%', '−29.2%', '1.34', '47%', '30.5%', '−36.1%', '96%'],
            ['Buy only signals ≤ 3 months old', '31.5%', '−35.8%', '1.16', '45%', '30.2%', '−39.9%', '85%'],
            ['Buy only if close ≤ 20% above EMA', '17.7%', '−34.6%', '0.76', '34%', '14.3%', '−37.1%', '89%'],
            ['Buy only if close ≤ 30% above EMA', '29.4%', '−30.9%', '1.15', '41%', '25.9%', '−36.5%', '94%'],
            ['Signal rule: closing range ≥ 70% (B6)', '29.4%', '−34.1%', '1.09', '46%', '27.0%', '−35.8%', '98%'],
            ['Buy only if the month’s closing range ≥ 70%', '25.6%', '−33.7%', '1.05', '47%', '17.8%', '−34.5%', '90%'],
            ['Combined A: 50/50 + ≤ 20% + signal CR ≥ 70%', '18.0%', '−33.5%', '0.79', '39%', '14.0%', '−40.9%', '95%'],
            ['Combined B: 50/50 + ≤ 20% + month CR ≥ 70%', '10.8%', '−38.0%', '0.60', '41%', '2.9%', '−38.3%', '93%'],
            ['Combined C: recency first + ≤ 20% + signal CR ≥ 70%', '16.8%', '−32.4%', '0.78', '47%', '13.2%', '−41.4%', '98%'],
          ],
          note: 'Recency = months since the stock’s latest Setup B signal. Composite rankings average the percentile rank of Close ÷ 12M low and of recency. Filters apply to buying only; holdings are still ranked by the chosen ranking for the top-25 and 30% rules.',
        }],
        image: { src: './research/11_ranking_variants.png', alt: 'Median CAGR across 56 start months and CAGR from Jan-2022 for each ranking variant' },
      },
      {
        q: 'Should recent signals be preferred?',
        a: 'The evidence says the opposite: the older the signal when the stock is bought, the better the trade. Over 485 pooled trades, signals 7+ months old won 58% of the time (median +8%) against 44% (median −2%) for signals from the same month. A stock still above its EMA months after its signal has already proven its trend.',
        points: [
          '“Score 75% + recency 25%” looked best in the main run (39.1% vs 29.2%), but the effect is not stable. With the old defaults it lowers the median CAGR (35.4% → 29.4%); with the 30% rule off, 80/20 is worse than no recency at all; in Nifty 100 — the universe least affected by survivorship bias — no recency weight improves returns (16.2% with score only; 13.2–16.2% with recency).',
          'Neighbouring weights jump around (90/10 adds 0.6 points, 80/20 adds 3.2, 50/50 loses 1.9). An edge that flips sign with small changes is most likely noise from one sample period, so it should not be adopted.',
          '“Buy only signals ≤ 3 months old” raised the median CAGR a little but broke the Ranked Book’s main benefit: only 85% of investor pairs hold the same stocks (below the 90% target), and the worst drawdown deepened to −39.9%.',
        ],
        tables: [{
          caption: 'Median CAGR across 56 start months by weight on recency',
          columns: ['Setting', 'Score only', '90/10', '80/20', '75/25', '70/30', '60/40', '50/50'],
          rows: [
            ['Total Market, current defaults', '26.9%', '27.5%', '30.1%', '30.5%', '29.2%', '31.3%', '25.0%'],
            ['Total Market, old defaults', '35.4%', '35.2%', '32.2%', '29.4%', '36.8%', '29.7%', '25.7%'],
            ['Total Market, 30% rule off', '29.9%', '32.0%', '26.0%', '32.0%', '28.8%', '29.0%', '28.2%'],
            ['Nifty 500, current defaults', '22.7%', '22.7%', '27.4%', '28.7%', '28.4%', '26.7%', '31.8%'],
            ['Nifty 100, current defaults', '16.2%', '16.2%', '15.9%', '15.5%', '14.1%', '13.7%', '13.2%'],
          ],
        }],
        image: { src: './research/13_recency_weight_sensitivity.png', alt: 'Median CAGR against the weight on signal recency for five settings' },
      },
      {
        q: 'Is “buy only within 20% of the 12-month EMA” a good rule?',
        a: 'No — it is the most harmful of the ideas. A stock close to its EMA is close to its exit (a month-end close below the EMA): 39% of the trades bought within 10% of the EMA were stopped out within three months, against 1% of those bought more than 50% above it. Cutting buys to within 20% lowered the median CAGR from 26.9% to 14.3%.',
        points: [
          'For a fresh signal the rule hardly matters, because Setup B already requires the month’s low near the EMA. It bites on the older qualified stocks, which are usually far above their EMA because they kept rising — exactly the stocks that did best.',
          'The 1.7× EMA limit already stops buying of over-stretched stocks. A 30% limit was about neutral (25.9% median); 20% was clearly harmful.',
        ],
        image: { src: './research/12_trades_by_age_and_distance.png', alt: 'Win rate and share stopped out within three months, by signal age and by distance above the EMA' },
      },
      {
        q: 'Does a closing range above 70% help?',
        a: 'As part of the signal (rule B6 raised from 60% to 70%) it is roughly neutral: median CAGR 27.0% vs 26.9%, because 89% of Setup B signals already close in the top 30% of their range. As a requirement on the buying month’s own candle it is harmful (median 17.8%): it skips strong stocks in ordinary months and leaves more money in cash.',
        points: [
          'Across settings the 70% signal rule moves results by a few points either way (old defaults 35.1% vs 35.4%, 30% rule off 27.5% vs 29.9%, Nifty 500 29.3% vs 22.7%, Nifty 100 16.6% vs 16.2%). Not worth changing.',
        ],
      },
      {
        q: 'What should change?',
        a: 'Nothing: keep ranking by Close ÷ 12-month low alone. None of the three ideas improves the strategy reliably, and together they cut returns by half or more.',
        points: [
          'All figures use today’s index list for past months, so their levels are flattered by survivorship bias; comparisons between variants are more reliable than the levels. Repeating this with an uploaded constituent history would be the definitive test.',
          'Jan-2022 to Nov-2026 contains one large sell-off (Sep-2024 to Feb-2025); conclusions rest on that period. Month-end data only.',
        ],
      },
    ],
  },
  {
    id: 'defaults-dec-15',
    date: '15 Dec 2026',
    title: 'What the 15 Dec default changes do: cost 1%, EMA rise 10% over 12 months, top 25, mandatory 30% rebalance',
    summary: 'Each change was tested on its own and together, from all 56 start months (Jan-2022 to Aug-2026, valued at Nov-2026), Nifty Total Market with today’s constituent list, NSE prices with demergers adjusted. With the new option off and the old settings, the engine reproduces the earlier research exactly.',
    items: [
      {
        q: 'How does each change affect the Ranked Book?',
        a: 'Together they cut the median CAGR from 35.4% to 26.9% and deepen the median drawdown from −26.1% to −31.7%. The stricter EMA rule is the biggest drag; the top-25 buffer is the only change that helps on its own.',
        tables: [{
          caption: 'Ranked Book, 56 start months (CAGR for the 47 starts with 12+ months)',
          columns: ['Settings', 'Setup B signals 2022–26', 'Median CAGR [range]', 'Max drawdown, median / worst', 'Orders a year', 'Investor pairs ≥ 90% same'],
          rows: [
            ['Old defaults', '444', '35.4% [11.0%, 51.1%]', '−26.1% / −27.1%', '44', '99.5%'],
            ['Only EMA rise 10% over 12 months', '368', '29.7% [7.0%, 48.7%]', '−28.3% / −29.1%', '41', '99.5%'],
            ['Only cost 1% per side', '444', '32.2% [8.6%, 47.4%]', '−26.9% / −28.1%', '44', '99.5%'],
            ['Only top-25 buffer', '444', '37.3% [17.0%, 53.4%]', '−25.3% / −29.0%', '34', '96.5%'],
            ['Only mandatory 30% rebalance', '444', '31.4% [9.7%, 49.6%]', '−26.0% / −26.8%', '47', '99.7%'],
            ['New defaults (all four)', '368', '26.9% [−0.5%, 38.8%]', '−31.7% / −34.0%', '44', '98.0%'],
            ['New defaults, 30% rule off', '368', '29.9% [5.7%, 47.6%]', '−31.1% / −33.9%', '30', '93.3%'],
          ],
        }],
        points: [
          'Cost 1% is a realism change, not a strategy change: it costs about 3 points a year at roughly 44 orders a year.',
          'The 10%-over-12-months EMA rule cuts Setup B signals from 444 to 368 (17% fewer) and, on its own, costs about 6 points of CAGR with a drawdown 2 points deeper.',
          'The mandatory 30% rule forces out holdings that are still ranked well (in the Oct-2026 rebalance, ranks 11, 15 and 16) to buy new ones. In this sample that cost about 3–4 points a year and did not reduce drawdowns.',
          'The top-25 buffer lets winners run longer and trades less (34 orders a year instead of 44).',
        ],
      },
      {
        q: 'And First come?',
        a: 'Only the cost and EMA changes apply to it (it has no rebalance). Median CAGR falls from 14.8% to 12.0%, the worst drawdown deepens from −39.8% to −42.3%, and it still depends heavily on the start month (31% of investor pairs hold ≥ 90% the same stocks).',
        points: [
          'All figures use today’s index list for past months, so they are flattered by survivorship bias. The differences between settings are more reliable than the levels; repeating this with an uploaded constituent history would confirm them.',
        ],
      },
    ],
  },
  {
    id: 'ranked-start-date',
    date: '10 Dec 2026',
    title: 'Ranked book: returns, drawdowns and recovery time by start month',
    summary: 'The Ranked book (Backtest → Portfolio rule) started in each of the 56 months from Jan-2022 to Aug-2026 and valued at Nov-2026, through the app’s own engine, compared with the first-come rule and the equal-weight universe. Default settings: Total Market, Setup B, 10 slots, quarterly rebalance, hold while in the top 15, demergers adjusted. Drawdowns and recoveries are measured on month-end values.',
    items: [
      {
        q: 'Does the start month still change the return?',
        a: 'Over the same period, hardly at all. Over “start until today” it still does, because the market itself was very different in each window. CAGR ranges from 11% to 51% by start month (first come: −8% to 42%), and the ranked line follows the shape of the equal-weight universe, typically 9–20 points a year above it (median 14).',
        points: [
          'Same window, Nov-2024 → Nov-2026: the 29 cohorts that were already 6+ months old earned 27.2% to 28.4%. First come: −23.1% to +21.5%. Including the 6 younger cohorts the range is 27.1% to 36.6%, because they had not yet converged.',
          'The lowest CAGRs come from starts in Jul–Dec 2024, right before the sell-off. That is market timing, which no portfolio rule can remove: the equal-weight universe started in those months earns only about 4–6% a year too.',
          'CAGR is shown only for cohorts with at least 12 months (47 of 56); annualising a few months of return is misleading.',
        ],
        tables: [{
          caption: 'By start period: median CAGR (12+ month cohorts), median max drawdown, worst loss vs money invested',
          columns: ['Start period', 'Ranked: CAGR', 'First come: CAGR', 'Equal-weight: CAGR', 'Ranked: max DD', 'First come: max DD', 'Ranked: worst vs start', 'First come: worst vs start'],
          rows: [
            ['2022 (12)', '41.2%', '30.0%', '26.9%', '−26.5%', '−24.0%', '−18.6%', '−14.6%'],
            ['2023 (12)', '41.5%', '22.9%', '24.7%', '−26.5%', '−26.0%', '−8.3%', '−2.2%'],
            ['2024 H1 (6)', '26.2%', '5.6%', '12.7%', '−26.1%', '−30.9%', '−12.3%', '−26.8%'],
            ['2024 H2 (6)', '13.4%', '−4.3%', '5.7%', '−24.4%', '−29.0%', '−25.4%', '−32.3%'],
            ['2025 (12)', '24.9%', '4.5%', '8.6%', '−12.6%', '−18.3%', '−13.3%', '−16.8%'],
            ['2026 Jan–Aug (8)', '+17.0% total', '+0.8% total', '+5.3% total', '−6.5%', '−11.9%', '−6.5%', '−10.2%'],
          ],
          note: 'Worst vs start is the worst of the group: the deepest any cohort in it fell below the money it started with.',
        }],
        image: { src: './research/7_ranked_cagr_by_start.png', alt: 'CAGR by start month: ranked book, first come and equal-weight universe' },
      },
      {
        q: 'How deep are the drawdowns, and does that depend on the start month?',
        a: 'Every cohort invested in Sep-2024 went through the same fall, −24% to −27% from the Sep-2024 peak to the Feb-2025 trough, whatever month it started. Under first come the same sell-off cost anywhere from −20% to −40% depending on the start month.',
        points: [
          'Median max drawdown: Ranked −26.1%, first come −23.8%, equal-weight universe −21.5%. The worst: Ranked −27.1%, first come −39.8%.',
          'The Ranked book falls a little deeper than the market because it owns the most extended stocks (ranked by close ÷ 12-month low), and those fall hardest when momentum breaks. Two months, Jan–Feb 2025, took 23 points off it.',
          'Same window, Nov-2024 → Nov-2026: the worst drawdown ranges from −21.5% to −24.4% across start months (spread 2.8 points). First come: −19.6% to −39.0% (spread 19.4 points).',
          'Smaller falls in the Jan-2022 cohort’s history: −7.5% (Jan–Feb 2022), −18.1% (Apr–Jun 2022), −15.4% (Dec-2022 to Feb-2023). Across all cohorts: −6% to −17% from Jun-2025 to Mar-2026 depending on the peak, and a current dip of about −5% to −9% since Aug/Sep-2026, not yet recovered at Nov-2026.',
        ],
        image: { src: './research/9_ranked_underwater_paths.png', alt: 'Drawdown paths of all 56 start months: first come versus ranked book' },
      },
      {
        q: 'How long did it take to recover?',
        a: 'This is the Ranked book’s weak spot. From the Sep-2024 peak it took 20 months to get back (May-2026): 5 months falling and 15 recovering. Every cohort that started before Aug-2024 went through exactly this. First come recovered from its own worst fall in a median 8 months, and the equal-weight universe in 9.',
        points: [
          'Longest time below a previous peak: 19 month-ends for every cohort that held through 2024-25 (first come: median 13, but up to 28).',
          'Earlier falls recovered quickly: Apr–Jun 2022 in 5 months after the trough, Dec-2022 to Feb-2023 in 2, and the early-2026 fall in 1–2 months (Apr/May-2026).',
          'Share of month-ends spent below a previous peak: median 61% (first come 67%, equal-weight 58%). With month-end values, even a small dip counts.',
        ],
        tables: [{
          caption: 'The 2024-25 fall, Jan-2022 cohort (month-end values)',
          columns: ['', 'Ranked book', 'First come (current)', 'Equal-weight universe'],
          rows: [
            ['Peak', 'Sep-2024', 'Sep-2024', 'Sep-2024'],
            ['Trough', 'Feb-2025', 'Feb-2025', 'Feb-2025'],
            ['Fall', '−26.5%', '−23.2%', '−21.5%'],
            ['Back to the peak', 'May-2026', 'May-2025', 'Jun-2025'],
            ['Months trough → peak', '15', '3', '4'],
            ['Months peak → peak', '20', '8', '9'],
            ['Same episode across cohorts', 'All 30 starts up to Jun-2024: −25.7% to −27.1%, 15 months to recover', 'Depth −20% to −34%, recovery 3 to 19 months, 8 cohorts still below that peak', '−21.5%, 4 months'],
          ],
        }],
        image: { src: './research/8_ranked_drawdown_recovery_by_start.png', alt: 'Max drawdown and months from peak to recovery by start month, first come versus ranked book' },
      },
      {
        q: 'Why did the 2024-25 recovery take so long?',
        a: 'Not because the rebound was weak: from the Feb-2025 trough to Jun-2025 the book gained 30%, a little more than the equal-weight universe (28%). It took 20 months because the hole was deeper and the book then lost ground twice: whipsaws in Jul–Sep 2025, and a second sell-off in Jan–Mar 2026.',
        points: [
          'Path of the Jan-2022 cohort against its Sep-2024 peak: −5% (Oct-24), −17% (Jan-25), −26.5% (Feb-25), −4.6% (Jun-25, a near miss), −10.5% (Sep-25), −4% (Oct-25), −15% (Mar-26), +8.7% (May-26, recovered), +24% (Sep-26).',
          '2025 whipsaws: several new buys (COHANCE, CHAMBLFERT, KITEX, HEGAM) hit the EMA exit within 1–4 months; from Jun to Sep 2025 the book slipped from −4.6% to −10.5% while the equal-weight universe stayed flat. Jan–Mar 2026: SHAILY, GABRIEL, CHOICEIN, IIFL, UJJIVANSFB and CUB exited in the second fall.',
          'The qualified list collapsed from 104–133 stocks before the fall to 24 in Feb-2025 and stayed between 22 and 49 through Nov-2026. Every month the book chose from a thin list.',
          'The former leaders that broke trend in the fall rebounded more (median +29% over 8 months) than the stocks still qualified (+17%), but the rule can only buy them again after a fresh pullback signal.',
          'This is the price of start-date independence: every investor owns the same book, so everyone goes through the same drawdown at the same time and for the same length. There is no “lucky” cohort that avoided it.',
        ],
      },
      {
        q: 'What did it mean for an investor’s own money?',
        a: 'The worst case was starting right at the top. A Sep-2024 start was 24.4% below the money invested at the Feb-2025 trough, spent 19 month-ends below it and got back in May-2026. Under first come the worst start was 32.3% below, for 26 month-ends.',
        points: [
          '36 of 56 Ranked cohorts were below their starting money at some month-end, typically by 10.7% at the worst (median). First come: 42 of 56, median 9.8%.',
          'At Nov-2026, only 1 Ranked cohort is below its starting money (Jul-2026 start, −0.1%). First come: 10.',
          'Starts in 2022–2023 never fell more than 19% below the money invested, because they had built gains before the 2024-25 fall.',
        ],
        image: { src: './research/10_ranked_loss_vs_start.png', alt: 'Worst loss versus money invested and month-ends below start, by start month' },
      },
      {
        q: 'So is the Ranked book better?',
        a: 'More consistent, and better on return per unit of drawdown: median Calmar ratio (CAGR ÷ max drawdown) 1.52, against 0.61 for first come and 0.98 for the equal-weight universe. But it is not safer. The fall is slightly deeper than first come, recovery was much slower in 2024-26, and the return advantage is probably overstated.',
        points: [
          'The return uplift comes mostly from ranking within today’s index list (see “Making the strategy start-date-proof”): treat 35% CAGR as an upper bound.',
          'Month-end values hide falls within a month; real drawdowns were deeper.',
          'Jan-2022 to Nov-2026 contains one big sell-off. Recovery behaviour rests on that one episode.',
          'Ideas to shorten recovery (not yet tested): hold cash when the qualified list is very thin, let Setup A reclaims re-qualify former leaders sooner, or rebalance monthly so the book rotates faster after a crash.',
        ],
      },
    ],
  },
  {
    id: 'ranked-book',
    date: '10 Dec 2026',
    title: 'Making the strategy start-date-proof: a ranked, rebalanced book',
    summary: 'Goal: any two people running the strategy for more than 6 months should hold at least 9 of the same 10 stocks, and the start month should stop deciding the result. 163 portfolio rules × 56 start months (Jan-2022 to Aug-2026, valued at Nov-2026), same signals and costs as the app, demergers adjusted. The recommended rule is now in the Backtest page as the “Ranked book” portfolio rule; the app’s engine reproduces the research results exactly.',
    items: [
      {
        q: 'Why does the current rule make results depend on the start month?',
        a: 'Because the portfolio depends on its own history. Slots go to whoever signals first, new signals are ignored while the book is full, and winners are held for years, so two cohorts a month apart catch different stocks and stay different.',
        points: [
          'To fix that, the holdings must be (almost) a function of today’s data only, not of when you started.',
          'The research simulator reproduces the app’s engine exactly under the current rule (identical final values and identical holdings in every month, all 56 start dates), so only the portfolio rule was changed in the tests; signals, EMA, execution at next open and 0.4% costs are the app’s own.',
        ],
      },
      {
        q: 'What rule was tested instead?',
        a: 'A ranked, qualified book: keep a list of every stock whose buy signal is still “alive”, rank that list, and on fixed calendar months swap out holdings that have dropped down the ranking for the best-ranked ones.',
        points: [
          'Qualified list (each month-end): stocks that gave a buy signal and have not since closed a month below the 12M EMA or above 1.7× the EMA — the stocks the strategy would still own with unlimited slots.',
          'Rank by a score (tested: Close ÷ 12-month low, 6-month return, 12-1 month return).',
          'Rebalance months are the same for everyone (tested monthly, quarterly, half-yearly): sell holdings ranked below a buffer (10, 15 or 20), then fill free slots from the top of the ranking.',
          'Between rebalances the usual exits still apply (close below the EMA, Close/EMA > 1.7) and freed slots are refilled from the ranking.',
          'Also varied: how long a signal stays valid (any time / 12 / 6 months) and whether to reset to equal weights at each rebalance — 162 variants in all.',
        ],
      },
      {
        q: 'Did it reach the 90% similarity target?',
        a: 'Yes, every one of the 162 ranked variants did, against 32% today. The recommended version (rank by Close ÷ 12-month low, hold while in the top 15, rebalance quarterly) has 99.5% of mature cohort pairs sharing at least 9 of 10 stocks.',
        points: [
          'Measure: for every month from Jan-2023, every pair of cohorts that have been live for at least 6 months; the share of pairs whose holdings overlap at least 90%.',
          'A new cohort converges with everyone else in a median of 3 months (current rule: 33.5 months, and 27 cohorts never got there). The three cohorts that “never” converge under the new rule are simply the three youngest (Jun–Aug 2026).',
          'Same-window spread (the pure start-date effect) falls from 45 points to 1 point over Nov-2024 → Nov-2026.',
        ],
        tables: [{
          caption: 'Nifty Total Market, 56 start months — current rule vs recommended ranked book',
          columns: ['Measure', 'Current rule', 'Ranked book (score, top-15, quarterly)'],
          rows: [
            ['Mature cohort pairs sharing ≥ 9 of 10 stocks', '32%', '99.5%'],
            ['Mean pairwise overlap', '58%', '99%'],
            ['Months for a new cohort to reach 90% overlap (median)', '33.5', '3'],
            ['Same-window spread, Nov-24 → Nov-26', '45 pts', '1 pt'],
            ['Same-window spread, Nov-25 → Nov-26', '35 pts', '1 pt'],
            ['Same-window median return, Nov-24 → Nov-26', '+2.4%', '+27.9%'],
            ['Median CAGR [range]', '14.8% [−7.7%, 42.4%]', '35.4% [11.0%, 51.1%]'],
            ['Jan-2022 start, CAGR', '32.5%', '40.2%'],
            ['Max drawdown, median / worst', '−23.8% / −39.8%', '−26.1% / −27.1%'],
            ['Cohorts beating the equal-weight universe', '18 / 56', '56 / 56'],
            ['Trades per year (median)', '30', '44'],
          ],
        }],
        image: { src: './research/5_similarity_current_vs_ranked.png', alt: 'Share of mature cohort pairs with at least 90% common holdings, current rule vs ranked book, by month' },
      },
      {
        q: 'Is the recommended setting a lucky pick?',
        a: 'No. With the same ranking score, all nine combinations of buffer (10/15/20) and rebalance frequency (monthly/quarterly/half-yearly) gave 97–100% similarity and 29–37% median CAGR — a flat plateau, not a peak.',
        points: [
          'Quarterly with a top-15 buffer was picked as the middle of the plateau: fewer trades than monthly, faster replacement of laggards than half-yearly.',
          'Not driven by one stock: for the Jan-2022 cohort the biggest contributors were LAURUSLABS, GALLANTT and TITAGARH. In a close variant (top-20 buffer, quarterly) removing the top three contributors cuts CAGR from 40.3% to 31.1%; under the current rule the same test cuts 32.5% to 18.6%.',
          'Results hold on raw (unadjusted) prices too: 99.5% similarity, 33.6% median CAGR, but a deeper median drawdown (−31.8%), because demerger price drops look like crashes in unadjusted data.',
        ],
        image: { src: './research/6_same_window_current_vs_ranked.png', alt: 'Return over the same window by start month, current rule vs ranked book' },
      },
      {
        q: 'Should we trust the higher returns?',
        a: 'Only partly. The consistency gain is real in every universe, but the return gain mostly vanishes in Nifty 100, the one list whose membership barely changes. Most of the 35%-vs-15% uplift is probably look-ahead from using today’s index lists.',
        points: [
          'Ranking by recent strength inside today’s constituent list favours stocks that are in the list because they went up — the same bias found in the Momentum Lab study.',
          'In Nifty 100 the ranked book returns a median 15.8% vs 13.3%, has a deeper median drawdown (−20.7% vs −11.7%) and still trails the equal-weight index in most cohorts (7 of 56).',
          'So the honest case for the change is consistency (everyone owns the same book, the start date stops mattering), not a higher return. Treat broad-universe returns as an upper bound until historical index constituents are available.',
          'Cost of the change: about 44 trades a year instead of 30.',
        ],
        tables: [{
          caption: 'Universe check (ranked candidates: score ranking, any signal age, no reweight)',
          columns: ['Universe', 'Similarity ≥ 90%', 'Spread Nov-24→26', 'Median CAGR', 'Beat equal-weight', 'Median max DD'],
          rows: [
            ['Total Market', '32% → 99.5%', '45 → 1 pt', '14.8% → 35.4%', '18 → 56 / 56', '−23.8% → −26.1%'],
            ['Nifty 500', '27% → 97–100%', '32 → 1–3 pts', '12.5% → 36–44%', '23 → 56 / 56', '−24% → −25% to −30%'],
            ['Nifty 200', '29% → 97–100%', '60 → 5–13 pts', '17.3% → 29–33%', '16 → 56 / 56', '−15% → −20% to −23%'],
            ['Nifty 100', '37% → 98%', '22 → 9 pts', '13.3% → 15.8%', '10 → 7 / 56', '−11.7% → −20.7%'],
            ['Smallcap 250', '50% → 99–100%', '30 → 1–6 pts', '16.7% → 30–31%', '23 → 55–56 / 56', '−23% → −27% to −29%'],
          ],
          note: 'Arrows read current rule → ranked book. Ranges cover the leading candidate variants.',
        }],
      },
      {
        q: 'What is the proposed rule for the app?',
        a: 'Keep today’s signals and exits, but replace “first come, first served” with a ranked book rebalanced at the end of Jan, Apr, Jul and Oct. Now available in the Backtest page: switch Portfolio rule to “Ranked book” to compare it with the first-come results.',
        points: [
          '1. Qualified list: stocks with a buy signal (chosen setup) whose trend has stayed intact since — no month-end close below the 12M EMA, never above 1.7× EMA.',
          '2. Rank by Close ÷ 12-month low.',
          '3. Quarterly rebalance: sell holdings ranked below 15th, fill free slots with the top-ranked qualified stocks not held (traded at the next open).',
          '4. Every month: the usual exits; freed slots refilled from the ranking.',
          '5. Position size unchanged: portfolio value ÷ number of slots.',
        ],
        note: 'Full write-up: research/ema-reclaim-robust-portfolio-rules-2026-12-10.md in the Claude project.',
      },
    ],
  },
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
