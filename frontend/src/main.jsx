import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, BarChart3, BookOpenText, CalendarDays, FlaskConical,
  BriefcaseBusiness, ChartNoAxesCombined, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, FileSpreadsheet, Filter, Layers3,
  Menu, Play, ScanSearch, Settings2, ShieldCheck, Upload, X,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { streamlitRequest } from './streamlit.js'
import ChartPreview from './ChartPreview.jsx'
import Rules from './Rules.jsx'
import Research from './Research.jsx'
import './style.css'

const INDEXES = ['Nifty 50', 'Nifty 100', 'Nifty 200', 'Nifty LargeMidcap 250',
  'Nifty Smallcap 100', 'Nifty Smallcap 250', 'Nifty 500', 'Nifty Microcap 250', 'Nifty Total Market', 'Nifty 1000', 'S&P 500', 'Nasdaq 100']
const US_INDEXES = ['S&P 500', 'Nasdaq 100']
const currencyOf = index => US_INDEXES.includes(index) ? '$' : '₹'
let CUR = '₹'                                  // currency of the result on screen (set in App)
const DEFAULTS = {
  ema_span: 12, min_ret: .05, min_cr: .8, min_dist_low: .3, low_lookback: 12,
  slope_window: 12, flat_band: .1, a_ema_rise: .2, exit_ext: 1.7, min_history: 24,
  min_turnover_cr: 1, slots: 10, min_alloc_frac: .2, cost: .01, cash_yield: .06,
  execution: 'next_open', capital: 1000000, setups: 'B', b_kmax: 4, b_low_lo: -.1,
  b_low_hi: .05, b_min_ret: .05, b_min_cr: .6, b_use_vol_dry: false,
  b_vol_dry: .8, b_use_vol_exp: false, rk_buffer: 25, rk_rebalance: 3, rk_force: true,
}
const BENCH_COLORS = { Strategy: '#107457', 'Nifty 50': '#849991', 'Nifty 500': '#bf8b3e', 'S&P 500': '#849991', 'Nasdaq 100': '#bf8b3e', 'Equal-weight universe': '#7587b7' }
const RANKED_COLORS = { 'Ranked book': '#107457', 'First come (current)': '#9b6bb3', 'Nifty 50': '#849991', 'Nifty 500': '#bf8b3e', 'S&P 500': '#849991', 'Nasdaq 100': '#bf8b3e', 'Equal-weight universe': '#7587b7' }
const SIGNAL_COLORS = { 'B · Pullback': '#107457', 'A · Reclaim': '#b28549' }
const num = (value, digits = 2) => Number.isFinite(value) ? value.toLocaleString(CUR === '$' ? 'en-US' : 'en-IN', { maximumFractionDigits: digits }) : '—'
const pct = value => Number.isFinite(value) ? (value * 100).toFixed(1) + '%' : '—'
const rupee = value => Number.isFinite(value) ? CUR + num(value, 0) : '—'
const monthLabel = value => value ? new Date(value + '-01T00:00:00Z').toLocaleDateString('en-GB',
  { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'
const percentPattern = /return|drawdown|volatility|cash %|exposure|expectancy|slope|above 12m low|low vs ema|win rate|avg win|avg loss|positive months|months beating|alpha|share of profit|cagr|best month|worst month|ema rise|^weight$/i
function format(value, key) {
  if (value == null) return '—'
  if (typeof value !== 'number') return String(value)
  if (['Cash','Value','Invested','P&L','Market value'].includes(key)) return rupee(value)
  if (key === 'Year') return String(value)
  return percentPattern.test(key) ? pct(value) : num(value)
}

function Field({ label, children, wide = false }) {
  return <label className={'field' + (wide ? ' wide' : '')}><span>{label}</span>{children}</label>
}
function Select({ value, change, children }) {
  return <span className="select"><select value={value} onChange={e => change(e.target.value)}>{children}</select><ChevronDown size={14}/></span>
}
function Tabs({ options, value, change }) {
  return <div className="segmented">{options.map(key => <button type="button" key={key} className={value === key ? 'active' : ''} aria-pressed={value === key} onClick={() => change(key)}>{key}</button>)}</div>
}
function Card({ icon: Icon, label, value, note, tone }) {
  return <article className="metric">
    <div className="metric-top"><span>{label}</span><div className={'metric-icon ' + (tone || '')}><Icon size={17}/></div></div>
    <strong>{value}</strong><small>{note}</small>
  </article>
}
function Panel({ title, hint, action, children, className = '' }) {
  return <section className={'panel ' + className}><div className="panel-head">
    <div><h2>{title}</h2>{hint && <p>{hint}</p>}</div>{action}
  </div>{children}</section>
}
function Table({ rows, columns, pick }) {
  if (!rows?.length) return <div className="empty">No matching rows.</div>
  const keys = columns || Array.from(new Set(rows.flatMap(Object.keys)))
  return <div className="table-scroll"><table><thead><tr>{keys.map(key => <th key={key} scope="col">{key}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{keys.map(key => <td key={key}>
      {key === 'Symbol' && pick ? <button type="button" className="symbol-button" onClick={() => pick(row.Symbol)}>{row.Symbol}</button>
        : key === 'Status' ? <span className={'status ' + (row.Status === 'SIGNAL' ? 'passes' : '')}>{row.Status}</span>
          : format(row[key], row.Metric || key)}
    </td>)}</tr>)}</tbody></table></div>
}
function Plot({ rows, palette, tick = num, bars = false }) {
  const Chart = bars ? BarChart : LineChart
  const [hidden, setHidden] = useState([])
  const keys = Object.keys(palette).filter(key => key in (rows?.[0] || {}))
  if (!rows?.length || !keys.length) return <div className="empty">No data for this chart.</div>
  return <>
    <div className="legend">{keys.map(key => <button type="button" key={key} aria-pressed={!hidden.includes(key)} className={hidden.includes(key) ? 'muted' : ''} onClick={() => setHidden(old => old.includes(key) ? old.filter(k => k !== key) : [...old, key])}><i style={{ background: palette[key] }}/>{key}</button>)}</div>
    <div className="plot"><ResponsiveContainer width="100%" height="100%">
      <Chart data={rows} margin={{ left: -9, top: 13, right: 17, bottom: 4 }}>
        <CartesianGrid stroke="#e4ebe7" vertical={false} strokeDasharray="4 4"/>
        <XAxis dataKey="Month" tickFormatter={monthLabel} tickLine={false} axisLine={false} minTickGap={36} tick={{ fill: '#63746b', fontSize: 11 }} tickMargin={10}/>
        <YAxis tickFormatter={value => tick(value)} tickLine={false} axisLine={false} tick={{ fill: '#63746b', fontSize: 11 }} width={66} allowDecimals={!bars} domain={bars ? [0,'auto'] : ['auto','auto']}/>
        <Tooltip labelFormatter={monthLabel} formatter={value => tick(value)} contentStyle={{ border: '1px solid #dce6df', borderRadius: 10 }}/>
        {keys.filter(key => !hidden.includes(key)).map((key, i) => bars
          ? <Bar key={key} dataKey={key} fill={palette[key]} stackId="signals" maxBarSize={26} isAnimationActive={false}/>
          : <Line key={key} type="linear" dataKey={key} stroke={palette[key]} strokeWidth={i === 0 ? 3 : 2} dot={false} isAnimationActive={false}/>)}
      </Chart>
    </ResponsiveContainer></div>
  </>
}

// ── Lending companies (same rules and wording as the Abu Abdullah app) ──
const LENDER_KEY = 'ema-lender-overrides'
function loadLenderLists() {
  try {
    const v = JSON.parse(window.localStorage.getItem(LENDER_KEY) || '{}')
    return { alwaysExclude: v.alwaysExclude || '', neverExclude: v.neverExclude || '' }
  } catch { return { alwaysExclude: '', neverExclude: '' } }
}
function saveLenderLists(v) {
  try { window.localStorage.setItem(LENDER_KEY, JSON.stringify(v)) } catch { /* lists still apply to this session */ }
}
function LenderControl({ draft, update }) {
  const setList = (key, value) => {
    update({ [key]: value })
    saveLenderLists({ alwaysExclude: key === 'alwaysExclude' ? value : draft.alwaysExclude || '',
      neverExclude: key === 'neverExclude' ? value : draft.neverExclude || '' })
  }
  return <div className="lender-control">
    <label className="check"><input type="checkbox" checked={draft.excludeLenders !== false}
      onChange={event => update({ excludeLenders: event.target.checked })}/>Exclude lending companies (banks, NBFCs, housing finance, financial institutions)</label>
    {draft.excludeLenders !== false && <label className="check"><input type="checkbox" checked={!!draft.excludeFinancials}
      onChange={event => update({ excludeFinancials: event.target.checked })}/>and all other financial companies (NSE indices)</label>}
    <div className="setting-grid">
      <Field label="Always exclude (symbols)"><input type="text" placeholder="e.g. BAJAJFINSV, JIOFIN" value={draft.alwaysExclude || ''}
        onChange={event => setList('alwaysExclude', event.target.value)}/></Field>
      <Field label="Never exclude (symbols)"><input type="text" placeholder="a company you know does not lend" value={draft.neverExclude || ''}
        onChange={event => setList('neverExclude', event.target.value)}/></Field>
    </div>
    <small className="lender-hint">Separate symbols with commas. Your lists are remembered in this browser.</small>
  </div>
}
function LenderTable({ rows }) {
  if (!rows.length) return <p className="lender-none">None.</p>
  return <div className="lender-scroll"><table>
    <thead><tr><th>Stock</th><th>Classified as</th><th>Source</th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.symbol}>
      <td><strong>{r.symbol}</strong><small>{r.name}</small></td><td>{r.label}</td>
      <td className={r.source.startsWith('rule') ? 'src-rule' : ''}>{r.source}</td></tr>)}</tbody>
  </table></div>
}
function LenderNote({ lenders }) {
  if (!lenders) return null
  if (!lenders.on) return <div className="notice"><CircleHelp size={16}/>Lending companies are included in this run.</div>
  const ex = lenders.excluded || [], kept = lenders.kept || [], byRule = lenders.byRule || 0
  const status = lenders.market === 'US' ? 'using the industry in the stock list'
    : lenders.nseStatus === 'ok' ? 'using NSE’s industry classification'
    : lenders.nseStatus === 'partial' ? `NSE’s classification for most; ${byRule} decided by name rules because NSE did not answer for them`
    : `NSE did not answer, so all ${byRule} were decided by name rules; check the list`
  return <details className="panel details lender-note">
    <summary>{ex.length} {lenders.allFinancials ? 'financial' : 'lending'} {ex.length === 1 ? 'company' : 'companies'} left out
      {lenders.allFinancials ? ' (lenders and all other financial companies)' : ''}, {status}</summary>
    <p className="lender-def">{lenders.definition || (lenders.allFinancials
      ? 'Every company in NSE’s Financial Services sector is left out: banks, NBFCs, housing finance, insurers, fund houses, brokers, exchanges, depositories and holding companies. Your always-exclude list removes any other stock you name.'
      : 'Lending means NSE’s basic industry is a bank (public, private, small finance, payment or foreign), an NBFC, a housing finance company or a financial institution. Insurers, fund houses, brokers, exchanges, depositories and holding companies stay in.')}</p>
    <div className="lender-cols">
      <div><h4>Left out ({ex.length})</h4><LenderTable rows={ex}/></div>
      <div><h4>{lenders.market === 'US' || lenders.allFinancials ? 'Kept by your never-exclude list' : 'Other financial companies kept'} ({kept.length})</h4><LenderTable rows={kept}/></div>
    </div>
  </details>
}

function Settings({ close, params, setParams, draft, update }) {
  const cur = currencyOf(draft.index)
  const put = (key, value) => setParams(old => ({ ...old, [key]: value }))
  const number = (key, label, min, max, step = 1, scale = 1, fallback = null) => <Field label={label}>
    <input type="number" min={min} max={max} step={step} value={(params[key] ?? fallback) * scale} onChange={event => put(key, +event.target.value / scale)}/>
  </Field>
  const toggle = (key, label) => <label className="check"><input type="checkbox" checked={params[key]} onChange={event => put(key, event.target.checked)}/>{label}</label>
  return <div className="overlay" onClick={close}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Strategy settings" onClick={event => event.stopPropagation()}>
    <div className="drawer-head"><div><h2>Strategy settings</h2><p>Applied on the next run.</p></div><button type="button" className="icon-button" aria-label="Close settings" onClick={close}><X size={20}/></button></div>
    <h3>Universe & prices</h3>
    <label className="file"><Upload size={18}/><div><strong>{draft.csvName || 'Override index constituents'}</strong><small>CSV with a Symbol column</small></div><input type="file" accept=".csv,text/csv" onChange={async event => {
      const file = event.target.files[0]
      if (file) update({ constituents: await file.text(), csvName: file.name })
    }}/></label>
    {draft.csvName && <button type="button" className="link-button" onClick={() => update({ constituents: '', csvName: '' })}>Remove uploaded CSV</button>}
    <label className="file"><Upload size={18}/><div><strong>{draft.historyName || 'Upload constituent history'}</strong><small>CSV with YYYY-MM-DD effective-date headers, tickers below; removes survivorship bias. Overrides the list above.</small></div><input type="file" accept=".csv,text/csv" onChange={async event => {
      const file = event.target.files[0]
      if (file) update({ history: await file.text(), historyName: file.name })
    }}/></label>
    {draft.historyName && <button type="button" className="link-button" onClick={() => update({ history: '', historyName: '' })}>Remove history upload</button>}
    <label className="check"><input type="checkbox" checked={!!draft.refresh} onChange={event => update({ refresh: event.target.checked })}/>Refresh prices on next run</label>
    <h3>Lending companies</h3>
    <LenderControl draft={draft} update={update}/>
    <h3>Shared rules</h3><div className="setting-grid">
      {number('ema_span','EMA span (months)',3,36)}{number('min_dist_low','Min. above 12-month low (%)',0,500,5,100)}
      {number('min_history','Min. history (months)',12,120)}{number('min_turnover_cr',cur === '$' ? 'Min. daily turnover ($ crore = $10M)' : 'Min. daily turnover (₹ crore)',0,100,.5)}
      <label className="check"><input type="checkbox" checked={params.exit_ext != null} onChange={event => put('exit_ext',event.target.checked ? 1.7 : null)}/>Use extension limit</label>
      {number('exit_ext','Extension limit (× EMA)',1.1,5,.05,1,1.7)}
    </div>
    <h3>A · EMA reclaim</h3><div className="setting-grid">
      {number('min_ret','Min. monthly return (%)',0,100,1,100)}{number('min_cr','Min. closing range',0,1,.05)}
      <Field label="EMA rise from its 12-month low"><Select value={String(params.a_ema_rise ?? .2)} change={value => put('a_ema_rise', +value)}>
        <option value="0.2">20%</option><option value="0.25">25%</option><option value="0.3">30%</option></Select></Field>
    </div>
    <h3>B · Pullback reversal</h3><div className="setting-grid">
      {number('b_kmax','Max. pullback months',1,6)}{number('b_min_ret','Min. monthly return (%)',0,100,1,100)}
      {number('slope_window','EMA slope window (months)',2,12)}{number('flat_band','Min. EMA slope (%)',0,20,.5,100)}
      {number('b_min_cr','Min. closing range',0,1,.05)}{number('b_low_lo','Low vs EMA, min. (%)',-50,0,1,100)}
      {number('b_low_hi','Low vs EMA, max. (%)',0,50,1,100)}{number('b_vol_dry','Max. pullback volume ratio',.1,2,.05)}
      {toggle('b_use_vol_dry','Require lower pullback volume')}{toggle('b_use_vol_exp','Require reversal volume expansion')}
    </div>
    <h3>Portfolio & benchmarks</h3><div className="setting-grid">
      {number('slots','Portfolio slots',1,50)}{number('capital',`Starting capital (${cur})`,10000,1e9,100000)}
      {number('cost','Trading cost per side (%)',0,2,.05,100)}{number('cash_yield','Idle cash yield (% p.a.)',0,12,.5,100)}
      <Field label="Execution"><Select value={params.execution} change={value => put('execution',value)}><option value="next_open">Next trading day’s open</option><option value="close">Signal month close</option></Select></Field>
      <Field label="Benchmarks"><Select value={draft.bench} change={bench => update({bench})}><option value="TRI">Total return index</option><option value="PRICE">Price index</option></Select></Field>
    </div>
    <button type="button" className="primary drawer-done" onClick={close}>Done <ArrowRight size={16}/></button>
  </aside></div>
}

function RankedScreener({ report, loadChart }) {   // Screener → Buy setup → Ranked book
  const [query, setQuery] = useState('')
  const all = report.ranked || []
  const rows = all.filter(row => [row.Symbol, row.Company, row.Industry].some(value => value?.toLowerCase().includes(query.trim().toLowerCase())))
  const slots = report.settings?.slots ?? 10
  const buffer = Math.max(report.settings?.rk_buffer ?? 25, slots)
  const csv = () => saveCsv(qualifiedCsv(all.map(({ Zone, 'New this month': fresh, ...row }) => row), null, report.month),
    `Ranked book qualified ${report.month}.csv`)
  return <>
    <div className="section-header"><div><h2>Ranked book · qualified list</h2><p>{monthLabel(report.month) + (report.provisional ? ' · Provisional' : '')}</p></div></div>
    <p className="rule-note">Every Setup B stock still qualified at this month-end close (each close since its latest signal at or above the 12-month EMA
      and no more than {report.settings?.exit_ext ?? 1.7}× it), ranked by close ÷ 12-month low. There is no portfolio here, so it shows no buy or sell
      actions: compare it with your own holdings. Ranks 1–{slots} fill empty slots, holdings ranked {slots + 1}–{buffer} are kept, holdings ranked below {buffer} or
      missing from the list are sold (below {buffer} only at the Jan / Apr / Jul / Oct rebalances). Click a row to see its chart.</p>
    <div className="metrics">
      <Card icon={Layers3} label="Qualified stocks" value={num(all.length, 0)} note="Setup B, trend intact"/>
      <Card icon={ScanSearch} label={`Buy zone (top ${slots})`} value={num(Math.min(all.length, slots), 0)} note="Ranks that fill empty slots"/>
      <Card icon={ArrowUpRight} label="New this month" value={num(all.filter(row => row['New this month']).length, 0)} note="Setup B signals at this close" tone="amber"/>
      <Card icon={Activity} label="Rebalance month" value={[1, 4, 7, 10].includes(Number(report.month.slice(5, 7))) ? 'Yes' : 'No'} note="Jan, Apr, Jul and Oct closes" tone="slate"/>
    </div>
    <Panel title="Qualified list" hint={rows.length + ' stocks'} action={<div className="panel-actions">
      <button type="button" className="secondary-button" disabled={!all.length} onClick={csv} title="Download the ranked qualified list as a CSV file">
        <ArrowDownToLine size={16}/>Download CSV</button></div>}>
      <input className="search" aria-label="Search qualified stocks" placeholder="Search symbol, company, or industry" value={query} onChange={event => setQuery(event.target.value)}/>
      <Table rows={rows} columns={['Rank','Symbol','Company','Industry','Zone','Latest signal','New this month','Close','Close/EMA','Above 12M low']} pick={loadChart}/>
    </Panel>
  </>
}

function Screener({ report, holdings, setHoldings, busy, scan, requestChart, download, exporting }) {
  const [view, setView] = useState('Signals')
  const [ticker, setTicker] = useState('RELIANCE')
  const [selectedChart, setSelectedChart] = useState(null)
  useEffect(() => {
    setSelectedChart(null)
    if (report?.preview) setTicker(report.preview.symbol)
  }, [report])
  const chart = selectedChart || report?.preview
  async function loadChart(value) {
    const symbol = value.trim().toUpperCase()
    if (!symbol || busy) return
    setTicker(symbol)
    const result = await requestChart(symbol, report?.month, report?.preview?.emaSpan)
    if (result) setSelectedChart(result)
  }
  const [query, setQuery] = useState('')
  const rows = report?.candidates.filter(row =>
    (view === 'All candidates' || row.Status === 'SIGNAL') &&
    [row.Symbol,row.Company,row.Industry].some(value => value?.toLowerCase().includes(query.trim().toLowerCase())),
  )
  const counts = report?.counts || {}
  const ranked = !!report?.rankedBook
  return <>
    {ranked ? <RankedScreener report={report} loadChart={loadChart}/> : <>
    <div className="section-header"><div><h2>Signal overview</h2><p>{report ? monthLabel(report.month) + (report.provisional ? ' · Provisional' : '') : 'Run the screener to see qualifying stocks'}</p></div></div>
    <div className="metrics">
      <Card icon={Layers3} label="Eligible stocks" value={num(counts.Eligible, 0)} note="History and turnover filters"/>
      <Card icon={ScanSearch} label="Buy signals" value={num(counts.Signals, 0)} note="Passed every active rule"/>
      <Card icon={ArrowUpRight} label="B · Pullback" value={num(counts['B · Pullback'], 0)} note="Reversal near a rising EMA" tone="amber"/>
      <Card icon={Activity} label="A · Reclaim" value={num(counts['A · Reclaim'], 0)} note="Monthly close reclaimed the EMA" tone="slate"/>
    </div>
    {report ? <>
      <Panel title="Screener results" hint={rows.length + ' matches'} action={<div className="panel-actions">
        <Tabs options={['Signals','All candidates']} value={view} change={setView}/>
        <button type="button" className="secondary-button" disabled={exporting || !report.candidates.some(row => row.Status === 'SIGNAL')} onClick={download}
          title="Download the signal stocks as an Excel file"><ArrowDownToLine size={16}/>{exporting ? 'Exporting…' : 'Export Excel'}</button>
      </div>}>
        <input className="search" aria-label="Search screened stocks" placeholder="Search symbol, company, or industry" value={query} onChange={event => setQuery(event.target.value)}/>
        <Table rows={rows} columns={['Rank','Symbol','Company','Status','Setup','Month return','Closing range','Close/EMA','Reason']} pick={loadChart}/>
      </Panel>
    </> : <div className="two-panels">
      <Panel title="A · EMA reclaim" hint="From below the average to a strong close"><div className="setup"><Activity size={25}/><p>The stock crosses back above a flat or rising EMA and closes near the top of its monthly range.</p></div></Panel>
      <Panel title="B · Pullback reversal" hint="A low-volume pullback within an uptrend"><div className="setup amber"><ArrowUpRight size={25}/><p>The stock pulls back toward a rising EMA, then posts a strong reversal. Setup B ranks first when both setups are enabled.</p></div></Panel>
    </div>}
    </>}
    <ChartPreview data={chart} ticker={ticker} setTicker={setTicker} load={loadChart} busy={busy}
      shortlisted={ranked ? (report.ranked || []).slice(0, report.settings?.slots ?? 10).map(row => row.Symbol) : report?.candidates.filter(row => row.Status === 'SIGNAL').map(row => row.Symbol) || []} signal={chart?.month === report?.month && !!report?.candidates.some(row => row.Symbol === chart.symbol && row.Status === 'SIGNAL')}/>
    {report && <Panel title="Signal frequency" hint="Monthly signal counts, stacked by setup"><Plot rows={report.funnel} palette={SIGNAL_COLORS} bars/></Panel>}
    <Panel title="Check exits" hint="Enter holdings to check their close and EMA on the selected signal month.">
      <div className="exit-form"><input aria-label="Holdings tickers" placeholder="RELIANCE, TCS, INFY" value={holdings} onChange={event => setHoldings(event.target.value)}/>
        <button className="secondary-button" type="button" disabled={busy || !holdings.trim()} onClick={scan}><ShieldCheck size={16}/>Check holdings</button></div>
      {!!report?.exits?.length && <Table rows={report.exits}/>}
    </Panel>
  </>
}

// ── Monthly portfolio: returns calendar, quarterly grid and what was held each month (as in the Momentum Lab)
const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortMonth = value => value ? MONTH_NAMES[Number(value.slice(5, 7)) - 1] + '-' + value.slice(2, 4) : '—'
const signedPct = value => Number.isFinite(value) ? (value > 0 ? '+' : '') + (value * 100).toFixed(1) + '%' : '—'
const compound = values => values.reduce((acc, r) => Number.isFinite(r) ? acc * (1 + r) : acc, 1) - 1
/** Month-on-month change of every series in the growth curve. */
function monthlyReturns(growth) {
  const out = []
  for (let i = 1; i < growth.length; i++) {
    const row = { Month: growth[i].Month }
    for (const key of Object.keys(growth[i])) {
      if (key === 'Month') continue
      const before = growth[i - 1][key], after = growth[i][key]
      row[key] = Number.isFinite(before) && Number.isFinite(after) && before !== 0 ? after / before - 1 : null
    }
    out.push(row)
  }
  return out
}
/** Background tint for a return cell, scaled against the largest move on screen. */
function tint(value, peak) {
  if (!Number.isFinite(value) || !peak) return undefined
  const weight = Math.min(1, Math.abs(value) / peak)
  const alpha = (0.07 + 0.3 * weight).toFixed(3)
  return { background: value >= 0 ? `rgba(11,107,69,${alpha})` : `rgba(163,43,28,${alpha})` }
}
function MonthlyGrid({ rows, series, benchmark, picked, onPick }) {
  const byMonth = Object.fromEntries(rows.map(r => [r.Month, r]))
  const years = [...new Set(rows.map(r => r.Month.slice(0, 4)))]
  const peak = Math.max(...rows.map(r => Math.abs(r[series] || 0)), 0.01)
  return <div className="calendar">
    <table>
      <thead><tr><th>Year</th>
        {MONTH_LETTERS.map((letter, i) => <th key={i} className="num">{letter}</th>)}
        <th className="num">Year</th>{benchmark && <th className="num">{benchmark}</th>}</tr></thead>
      <tbody>{years.map(year => {
        const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`)
        const present = months.filter(m => byMonth[m])
        const total = compound(present.map(m => byMonth[m][series]))
        return <tr key={year}>
          <th>{year}{present.length < 12 && <span className="part">*</span>}</th>
          {months.map(key => {
            const row = byMonth[key]
            if (!row) return <td key={key} className="num blank"/>
            return <td key={key} className="num">
              <button type="button" style={tint(row[series], peak)} className={'cell' + (picked === key ? ' picked' : '')}
                onClick={() => onPick(key)} aria-label={`${shortMonth(key)} holdings`}>
                {Number.isFinite(row[series]) ? (row[series] * 100).toFixed(1) : '—'}
              </button></td>
          })}
          <td className="num"><strong className={total >= 0 ? 'up' : 'down'}>{signedPct(total)}</strong></td>
          {benchmark && <td className="num bench">{signedPct(compound(present.map(m => byMonth[m][benchmark])))}</td>}
        </tr>
      })}</tbody>
    </table>
    <p className="calendar-note">Percent return each month, after costs. Click a month to see what was held. Years marked{' '}
      <span className="part">*</span> are part-years.</p>
  </div>
}
const QUARTERS = [['Q1', 'Jan-Mar'], ['Q2', 'Apr-Jun'], ['Q3', 'Jul-Sep'], ['Q4', 'Oct-Dec']]
function QuarterlyGrid({ rows, series, benchmark }) {
  const byMonth = Object.fromEntries(rows.map(r => [r.Month, r]))
  const years = [...new Set(rows.map(r => r.Month.slice(0, 4)))]
  const quarterRows = (year, q) => [0, 1, 2].map(m => byMonth[`${year}-${String(q * 3 + m + 1).padStart(2, '0')}`]).filter(Boolean)
  // Scale the tint against the largest quarter on screen, not the largest month.
  const peak = Math.max(...years.flatMap(year => QUARTERS.map((_, q) => {
    const present = quarterRows(year, q)
    return present.length ? Math.abs(compound(present.map(r => r[series]))) : 0
  })), 0.01)
  return <div className="calendar quarters">
    <table>
      <thead><tr><th>Year</th>
        {QUARTERS.map(([q, span]) => <th key={q} className="num">{q}<small>{span}</small></th>)}
        <th className="num">Year</th>{benchmark && <th className="num">{benchmark}</th>}</tr></thead>
      <tbody>{years.map(year => {
        const all = []
        const cells = QUARTERS.map(([q], i) => {
          const present = quarterRows(year, i)
          if (!present.length) return <td key={q} className="num blank"/>
          all.push(...present)
          const value = compound(present.map(r => r[series]))
          return <td key={q} className="num"><span className="cell" style={tint(value, peak)}>
            {(value * 100).toFixed(1)}{present.length < 3 && <em>*</em>}</span></td>
        })
        const total = compound(all.map(r => r[series]))
        return <tr key={year}><th>{year}</th>{cells}
          <td className="num"><strong className={total >= 0 ? 'up' : 'down'}>{signedPct(total)}</strong></td>
          {benchmark && <td className="num bench">{signedPct(compound(all.map(r => r[benchmark])))}</td>}</tr>
      })}</tbody>
    </table>
    <p className="calendar-note">Calendar quarters, compounded from the months above. A quarter marked{' '}
      <em className="part">*</em> is incomplete.</p>
  </div>
}
function MonthHoldings({ month: key, rows, slots, months, onPick }) {
  const held = [...rows].sort((a, b) => (b.Weight || 0) - (a.Weight || 0))
  const invested = held.reduce((sum, r) => sum + (r.Weight || 0), 0)
  const widest = Math.max(...held.map(r => r.Weight || 0), 0.01)
  const at = months.indexOf(key)
  const previous = months[at - 1], next = months[at + 1]
  return <section className="panel holdings-month">
    <div className="panel-head">
      <div><h2>Held through {shortMonth(key)}</h2>
        <p>{held.length} of {slots} slots, {pct(Math.max(1 - invested, 0))} in cash. Positions were set at the{' '}
          {shortMonth(previous || key)} close and traded at the next open.</p></div>
      <div className="stepper">
        <button type="button" disabled={!previous} onClick={() => onPick(previous)} aria-label="Previous month"><ChevronLeft size={16}/></button>
        <button type="button" disabled={!next} onClick={() => onPick(next)} aria-label="Next month"><ChevronRight size={16}/></button>
      </div>
    </div>
    {held.length ? <table className="held">
      <thead><tr><th>Stock</th><th>Weight at month-end</th><th className="num">Return in month</th></tr></thead>
      <tbody>{held.map(row => <tr key={row.Symbol}>
        <td><strong>{row.Symbol}</strong>{row.Industry && <small>{row.Industry}</small>}</td>
        <td><div className="weight"><span style={{ width: `${(row.Weight / widest) * 100}%` }}/></div><em>{pct(row.Weight)}</em></td>
        <td className={'num ' + (row.Return >= 0 ? 'up' : 'down')}>{signedPct(row.Return)}</td>
      </tr>)}</tbody>
    </table> : <div className="empty"><BriefcaseBusiness size={24}/><span>Nothing held in this month</span></div>}
  </section>
}
const BENCH_NAMES = ['Nifty 50', 'Nifty 500', 'S&P 500', 'Nasdaq 100']
function MonthlyResults({ growth, monthly, held, slots, series }) {
  const rows = monthlyReturns(growth || [])
  const months = rows.map(r => r.Month)
  const [picked, setPicked] = useState(null)
  const current = picked && months.includes(picked) ? picked : months[months.length - 1]
  const benchmark = BENCH_NAMES.find(name => rows[0] && name in rows[0])
  if (!rows.length) return <Panel title="Monthly portfolio"><Table rows={monthly}/></Panel>
  if (!held) return <Panel title="Monthly portfolio"><div className="empty">This result came from an older app version. Run the backtest again to see the monthly holdings.</div></Panel>
  return <div className="monthly-split">
    <div className="monthly-left">
      <section className="panel">
        <div className="panel-head"><div><h2>Monthly returns</h2>
          <p>Every month of the backtest, with the calendar-year total beside it.</p></div></div>
        <MonthlyGrid rows={rows} series={series} benchmark={benchmark} picked={current} onPick={setPicked}/>
      </section>
      <section className="panel">
        <div className="panel-head"><div><h2>Quarterly returns</h2><p>The same months grouped into calendar quarters</p></div></div>
        <QuarterlyGrid rows={rows} series={series} benchmark={benchmark}/>
      </section>
      <details className="panel details"><summary>Monthly values</summary><Table rows={monthly}/></details>
    </div>
    <MonthHoldings month={current} rows={held.filter(r => r.Month === current)} slots={slots} months={months} onPick={setPicked}/>
  </div>
}

const REPORT_TABS = {
  Performance: ['metrics', 'Performance vs benchmarks'],
  Holdings: ['holdings', 'Present holdings'],
  Monthly: ['monthly', 'Monthly portfolio'],
  Annual: ['annual', 'Calendar-year returns'],
  Trades: ['trades', 'Portfolio trades'],
  'All signals': ['allSignals', 'Signal trades without slot limits'],
  Allocation: ['allocation', 'Portfolio positions by month'],
  Funnel: ['funnel', 'Monthly signal funnel'],
}
const holdingsHint = report => {
  const rows = report.holdings || []
  const stocks = rows.filter(row => row.Symbol !== 'CASH').length
  const cash = rows.find(row => row.Symbol === 'CASH')
  return `Positions held at the end of ${monthLabel(report.last)}: ${stocks} ${stocks === 1 ? 'stock' : 'stocks'}` +
    (cash ? `, cash ${pct(cash.Weight)} of the portfolio` : '') + '. Run to the latest month to see what the strategy holds today.'
}
function Backtest({ report, download, exporting, params, setParams, rerun, busy }) {
  const [rule, setRule] = useState(RULE_TABS[0])
  const [section, setSection] = useState('Performance')
  const [chart, setChart] = useState('Growth')
  const metrics = Object.fromEntries((report?.metrics || []).map(row => [row.Metric,row.Strategy]))
  const chartKey = { Growth: 'growth', Drawdown: 'drawdown', Rolling: 'rolling' }[chart]
  const [tableKey, title] = REPORT_TABS[section]
  if (!report) return <Panel title="Backtest results" hint="Choose a first signal month and a final valuation month.">
    <div className="empty backtest-empty"><BarChart3 size={26}/> Run a backtest to compare the strategy against its index benchmarks.</div>
  </Panel>
  const ruleSwitch = <div className="rule-switch"><span>Portfolio rule</span><Tabs options={RULE_TABS} value={rule} change={setRule}/></div>
  if (rule === 'Ranked book') return <>{ruleSwitch}<RankedBook report={report} params={params} setParams={setParams} rerun={rerun} busy={busy}/></>
  return <>
    {ruleSwitch}
    <div className="section-header"><div><h2>Performance overview</h2><p>{monthLabel(report.first)} – {monthLabel(report.last)}</p></div>
      <button type="button" className="secondary-button" disabled={exporting} onClick={download}><ArrowDownToLine size={16}/>{exporting ? 'Exporting…' : 'Export Excel'}</button>
    </div>
    <div className="metrics">
      <Card icon={ChartNoAxesCombined} label="Total return" value={pct(metrics['Total return'])} note="After trading costs"/>
      <Card icon={ArrowUpRight} label="CAGR" value={pct(metrics.CAGR)} note="Annualized growth"/>
      <Card icon={Activity} label="Max drawdown" value={pct(metrics['Max drawdown'])} note="Peak-to-trough decline" tone="amber"/>
      <Card icon={Layers3} label="Portfolio trades" value={num(report.trades.length, 0)} note="Open and closed positions" tone="slate"/>
    </div>
    <Panel title={{Growth:`Growth of ${CUR}100`,Drawdown:'Drawdown',Rolling:'Rolling 12-month return'}[chart]} hint="Month-end strategy and benchmark performance" action={<Tabs options={['Growth','Drawdown','Rolling']} value={chart} change={setChart}/>}>
      <Plot rows={report[chartKey]} palette={BENCH_COLORS} tick={chart === 'Growth' ? rupee : pct}/>
    </Panel>
    <div className="analysis"><div className="analysis-nav" aria-label="Backtest report">{Object.keys(REPORT_TABS).map(label =>
      <button type="button" key={label} className={section === label ? 'active' : ''} aria-pressed={section === label} onClick={() => setSection(label)}>{label}</button>)}</div>
      {section === 'Monthly' ? <MonthlyResults growth={report.growth} monthly={report.monthly} held={report.held}
        slots={params.slots} series="Strategy"/> :
      <Panel title={title} hint={section === 'Holdings' && report.holdings ? holdingsHint(report) : undefined}>
        {section === 'Holdings' && !report.holdings
          ? <div className="empty">Holdings were not included in this result, which means the app server is still running an older version. Run the backtest again; if this message stays, reboot the app from your Streamlit Community Cloud dashboard.</div>
          : <Table rows={report[tableKey]}/>}
      </Panel>}
    </div>
    <details className="panel details"><summary>Trade statistics</summary><Table rows={report.tradeMetrics}/></details>
    <details className="panel details"><summary>Benchmark sources</summary><Table rows={Object.entries(report.sources).map(([Benchmark,Source])=>({Benchmark,Source}))}/></details>
  </>
}

// CSV of the Ranked book's qualified stocks: the latest month-end, or every month-end of the backtest.
const QUALIFIED_COLUMNS = ['Month', 'Rebalance', 'Rank', 'Symbol', 'Company', 'Industry', 'Setup', 'Latest signal', 'Close',
  '12M EMA', 'Close/EMA', 'Above 12M low %', 'Held', 'In index', 'Action']
function qualifiedCsv(rows, names, month) {
  const cell = value => {
    if (value === null || value === undefined || (typeof value === 'number' && !Number.isFinite(value))) return ''
    const text = String(value)
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text
  }
  const round = (value, places) => Number.isFinite(value) ? +value.toFixed(places) : null
  const out = rows.map(row => ({
    ...row, Month: row.Month ?? month,
    Company: row.Company ?? names?.[row.Symbol]?.[0] ?? '', Industry: row.Industry ?? names?.[row.Symbol]?.[1] ?? '',
    Close: round(row.Close, 2), '12M EMA': round(row['12M EMA'], 2), 'Close/EMA': round(row['Close/EMA'], 3),
    'Above 12M low %': round(row['Above 12M low'] * 100, 1),
  }))
  const columns = QUALIFIED_COLUMNS.filter(name => out.some(row => name in row))
  return [columns.join(','), ...out.map(row => columns.map(name => cell(row[name])).join(','))].join('\r\n')
}
function saveCsv(text, name) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const RULE_TABS = ['First come (current)', 'Ranked book']
const RANKED_TABS = {
  Holdings: ['holdings', 'Present holdings'],
  'Ranked list': ['ranking', 'Qualified stocks, ranked'],
  Performance: ['metrics', 'Ranked book vs first come and benchmarks'],
  Rebalances: ['rebalances', 'Month-end decisions'],
  Trades: ['trades', 'Ranked-book trades'],
  Monthly: ['monthly', 'Monthly portfolio'],
}
function RankedBook({ report, params, setParams, rerun, busy }) {
  const rk = report.ranked
  const [section, setSection] = useState('Holdings')
  const [chart, setChart] = useState('Growth')
  if (!rk) return <Panel title="Ranked book" hint="Not included in this result.">
    <div className="empty">This result came from an older app version. Run the backtest again to calculate the Ranked book.</div></Panel>
  if (rk.error) return <div className="notice error" role="alert">The Ranked book could not be calculated: {rk.error}</div>
  const s = rk.settings
  const col = name => Object.fromEntries((rk.metrics || []).map(row => [row.Metric, row[name]]))
  const m = col('Ranked book'), fc = col('First come (current)')
  const changed = +params.rk_buffer !== s.requestedBuffer || +params.rk_rebalance !== s.rebalance ||
    (s.force !== undefined && !!params.rk_force !== s.force)
  const put = (key, value) => setParams(old => ({ ...old, [key]: +value }))
  const rows = rk.holdings || []
  const stocks = rows.filter(row => row.Symbol !== 'CASH').length
  const cash = rows.find(row => row.Symbol === 'CASH')
  const hints = {
    Holdings: `Positions at the end of ${monthLabel(report.last)}: ${stocks} ${stocks === 1 ? 'stock' : 'stocks'}` +
      (cash ? `, cash ${pct(Math.max(cash.Weight, 0))}` : '') + `. ${rk.common} of them are also held by the first-come portfolio. ` +
      (rk.rebalanceNow ? 'This month-end was a rebalance month; the Ranked list shows the trades for the next open.'
        : `Holdings ranked below ${s.buffer} are sold at the ${monthLabel(rk.nextRebalance)} rebalance, unless their trend breaks first.`),
    'Ranked list': `Every qualified stock at the end of ${monthLabel(report.last)}, best first. Action is what the rule does at the next open: Sell (trend exit, or rank at a rebalance), Buy (a free slot), Hold, or Watch.`,
    Rebalances: 'What the rule sold and bought at each month-end. Rebalance months are the same for every start date.',
  }
  const [tableKey, title] = RANKED_TABS[section]
  const fileTag = `${report.index} ${report.first} to ${report.last}`
  const csvActions = section === 'Ranked list' && <div className="panel-actions csv-actions">
    <button type="button" className="secondary-button" disabled={!(rk.ranking || []).length}
      onClick={() => saveCsv(qualifiedCsv(rk.ranking, rk.qualifiedNames, report.last), `Ranked book qualified ${report.index} ${report.last}.csv`)}
      title={`Download the qualified stocks at the end of ${monthLabel(report.last)} as a CSV file`}><ArrowDownToLine size={16}/>CSV · this month</button>
    <button type="button" className="secondary-button" disabled={!(rk.qualified || []).length}
      onClick={() => saveCsv(qualifiedCsv(rk.qualified, rk.qualifiedNames), `Ranked book qualified ${fileTag} all months.csv`)}
      title="Download the qualified list at every month-end of the backtest (one row per stock per month) as a CSV file">
      <ArrowDownToLine size={16}/>CSV · all months</button>
  </div>
  return <>
    <div className="section-header"><div><h2>Ranked book</h2>
      <p>{monthLabel(report.first)} – {monthLabel(report.last)} · {s.rebalanceName} · hold while ranked in the top {s.buffer}{s.force ? ' · mandatory 30% rebalance' : ''}</p></div></div>
    <div className="notice"><CircleHelp size={16}/><span>Same signals, exits, costs and position size as the first-come backtest. The difference:
      every stock whose buy signal is still alive (no month-end close below the EMA{params.exit_ext ? ` or above ${params.exit_ext}× EMA` : ''} since)
      is ranked by close ÷ 12-month low. At each rebalance, holdings ranked below the top {s.buffer} are sold and the best-ranked stocks fill
      the free slots; slots freed by an exit are refilled every month.{s.force ? ' With the mandatory 30% rebalance, if fewer than 30% of the slots are being sold at a rebalance, the worst-ranked holdings are also sold to make it 30%, and replaced from the top of the ranking.' : ''} This makes results almost independent of the start month
      (Research → “Making the strategy start-date-proof”).</span></div>
    <div className="ranked-controls">
      <Field label="Rebalance"><Select value={String(params.rk_rebalance ?? 3)} change={value => put('rk_rebalance', value)}>
        <option value="1">Monthly (every month-end)</option><option value="3">Quarterly (Jan, Apr, Jul, Oct)</option><option value="6">Half-yearly (Jan, Jul)</option></Select></Field>
      <Field label="Hold while ranked in the top"><Select value={String(params.rk_buffer ?? 25)} change={value => put('rk_buffer', value)}>
        {[10, 12, 15, 20, 25, 30].map(n => <option key={n} value={n}>{n}</option>)}</Select></Field>
      <Field label="Mandatory 30% rebalance"><Select value={params.rk_force === false ? 'off' : 'on'}
        change={value => setParams(old => ({ ...old, rk_force: value === 'on' }))}>
        <option value="on">On: replace at least 30% of slots</option><option value="off">Off</option></Select></Field>
      <button type="button" className="primary" disabled={!!busy || !changed} onClick={rerun}><Play size={15} fill="currentColor"/>{busy === 'backtest' ? 'Running…' : 'Recalculate'}</button>
      <small>{changed ? 'Settings changed: recalculate to update this tab (the first-come results are recalculated too, unchanged).' : 'Default: quarterly, top 25, mandatory 30% rebalance on.'}</small>
    </div>
    {s.buffer !== s.requestedBuffer && <div className="notice"><CircleHelp size={16}/>The hold buffer cannot be smaller than the number of slots, so top {s.buffer} was used.</div>}
    <div className="metrics">
      <Card icon={ChartNoAxesCombined} label="Total return" value={pct(m['Total return'])} note={'First come: ' + pct(fc['Total return'])}/>
      <Card icon={ArrowUpRight} label="CAGR" value={pct(m.CAGR)} note={'First come: ' + pct(fc.CAGR)}/>
      <Card icon={Activity} label="Max drawdown" value={pct(m['Max drawdown'])} note={'First come: ' + pct(fc['Max drawdown'])} tone="amber"/>
      <Card icon={CalendarDays} label="Next rebalance" value={monthLabel(rk.nextRebalance)} note={rk.rebalanceNow ? monthLabel(report.last) + ' was a rebalance month' : 'At that month-end close'} tone="slate"/>
    </div>
    <Panel title={{ Growth: `Growth of ${CUR}100`, Drawdown: 'Drawdown' }[chart]} hint="Ranked book against the first-come strategy and benchmarks" action={<Tabs options={['Growth', 'Drawdown']} value={chart} change={setChart}/>}>
      <Plot rows={rk[chart.toLowerCase()]} palette={RANKED_COLORS} tick={chart === 'Growth' ? rupee : pct}/>
    </Panel>
    <div className="analysis"><div className="analysis-nav" aria-label="Ranked book report">{Object.keys(RANKED_TABS).map(label =>
      <button type="button" key={label} className={section === label ? 'active' : ''} aria-pressed={section === label} onClick={() => setSection(label)}>{label}</button>)}</div>
      {section === 'Monthly' ? <MonthlyResults growth={rk.growth} monthly={rk.monthly} held={rk.held} slots={params.slots}
        series="Ranked book"/> : <Panel title={title} hint={hints[section]} action={csvActions || undefined}><Table rows={rk[tableKey]}/></Panel>}
    </div>
    <details className="panel details"><summary>Trade statistics (Ranked book)</summary><Table rows={rk.tradeMetrics}/></details>
  </>
}

function App() {
  const [mode, setMode] = useState('screener')
  const [config, setConfig] = useState({ indices: INDEXES, latest: '' })
  const [draft, setDraft] = useState(() => ({ index: 'Nifty Total Market', signal: '', first: '2025-01', last: '', bench: 'TRI',
    excludeLenders: true, excludeFinancials: false, ...loadLenderLists() }))
  const [params, setParams] = useState(DEFAULTS)
  const [holdings, setHoldings] = useState('')
  const [settings, setSettings] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [results, setResults] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const update = patch => setDraft(old => ({ ...old, ...patch }))
  const report = results[mode]
  const onScreener = mode === 'screener'
  const onRules = mode === 'rules'
  const onResearch = mode === 'research'
  const onInfo = onRules || onResearch          // pages without the run controls
  const usMarket = US_INDEXES.includes(draft.index)
  CUR = report?.currency || currencyOf(draft.index)

  useEffect(() => {
    if (!streamlitRequest) {
      setError('Open this dashboard with streamlit run app.py.')
      return
    }
    streamlitRequest('config').then(data => {
      setConfig(data)
      setParams(data.params)
      update({ signal: data.latest, last: data.latest })
    })
  }, [])
  useEffect(() => {
    const close = event => { if (event.key === 'Escape') { setSettings(false); setMobileNav(false) } }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  const [screenRanked, setScreenRanked] = useState(false)   // Screener: Buy setup → Ranked book (Setup B)
  async function submit(event) {
    event?.preventDefault()
    if (busy || !streamlitRequest) return
    setError('')
    if (!onScreener && (!draft.first || !draft.last || draft.first >= draft.last)) {
      setError('The first signal month must be before the final valuation month.')
      return
    }
    setBusy(mode)
    try {
      const result = await streamlitRequest('run', { ...draft, params, holdings, mode, rankedBook: onScreener && screenRanked })
      setResults(previous => ({ ...previous, [mode]: result }))
      if (draft.refresh) update({ refresh: false })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy('')
    }
  }
  async function requestChart(symbol, signalMonth, emaSpan) {
    setBusy('chart')
    setError('')
    try {
      return await streamlitRequest('chart', { symbol, index: report?.index || draft.index, signal: signalMonth || draft.signal, emaSpan: emaSpan ?? params.ema_span })
    } catch (failure) {
      setError(failure.message)
      return null
    } finally {
      setBusy('')
    }
  }
  async function download(kind) {
    setBusy('export')
    setError('')
    try {
      const body = kind === 'screener'
        ? { kind, report: { candidates: report.candidates.filter(row => row.Status === 'SIGNAL') } }
        : { report }
      const { xlsx } = await streamlitRequest('export', body)
      const data = Uint8Array.from(atob(xlsx), character => character.charCodeAt(0))
      const url = URL.createObjectURL(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
      const link = document.createElement('a')
      link.href = url
      link.download = kind === 'screener'
        ? `EMA Reclaim Lab Signals ${report.index} ${report.month}.xlsx`
        : 'EMA Reclaim Lab Backtest.xlsx'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy('')
    }
  }
  const switchMode = value => { setMode(value); setError(''); setMobileNav(false) }
  const openSettings = () => { setSettings(true); setMobileNav(false) }
  return <div className="shell">
    {mobileNav && <button type="button" className="nav-shade" aria-label="Close navigation" onClick={() => setMobileNav(false)}/>}
    <aside className={'sidebar ' + (mobileNav ? 'shown' : '')}>
      <div className="brand"><div className="brand-icon"><ChartNoAxesCombined size={22} strokeWidth={2.3}/></div><strong>EMA Reclaim Lab</strong></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <button type="button" className={onScreener ? 'selected' : ''} onClick={() => switchMode('screener')}><ScanSearch size={19}/>Screener<ArrowRight className="nav-arrow" size={15}/></button>
        <button type="button" className={mode === 'backtest' ? 'selected' : ''} onClick={() => switchMode('backtest')}><BarChart3 size={19}/>Backtest<ArrowRight className="nav-arrow" size={15}/></button>
        <button type="button" className={onRules ? 'selected' : ''} onClick={() => switchMode('rules')}><BookOpenText size={19}/>Rules<ArrowRight className="nav-arrow" size={15}/></button>
        <button type="button" className={onResearch ? 'selected' : ''} onClick={() => switchMode('research')}><FlaskConical size={19}/>Research<ArrowRight className="nav-arrow" size={15}/></button>
      </nav>
      <div className="nav-label secondary">CONFIGURATION</div>
      <nav><button type="button" onClick={openSettings}><Settings2 size={19}/>Strategy settings</button></nav>
      <div className="sidebar-foot"><div className="exchange-icon"><Activity size={17}/></div><div><strong>{usMarket ? 'US equities' : 'NSE equities'}</strong><small>Monthly signals</small></div></div>
    </aside>
    <main>
      <header className="topbar"><div className="breadcrumb">
        <button type="button" className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={20}/></button>
        <span>Workspace</span><span className="slash">/</span><strong>{onScreener ? 'Screener' : onRules ? 'Rules' : onResearch ? 'Research' : 'Backtest'}</strong>
      </div><button type="button" className="secondary-button small" onClick={openSettings}><Settings2 size={16}/>Settings</button></header>
      <div className="content">
        <section className="hero">
          <div className="hero-copy"><h1>{onScreener ? 'EMA signal screener' : onRules ? 'Rules & logic' : onResearch ? 'Research' : 'Strategy backtest'}</h1>
            <p>{onScreener ? `Find monthly EMA reclaims and pullback reversals across ${usMarket ? 'US' : 'NSE'} equities.` : onRules ? 'How the screener and backtest decide, with your current settings.' : onResearch ? 'What testing has shown about this strategy, question by question, with the data.' : 'Measure how monthly signals translate into a slot-based portfolio.'}</p>
          </div>
          <div className="hero-mark" aria-hidden="true"><ChartNoAxesCombined size={144} strokeWidth={.75}/></div>
          <div className="hero-badge"><CalendarDays size={16}/><span>Latest completed month<strong>{monthLabel(config.latest)}</strong></span></div>
        </section>
        {!onInfo && <form className="controls ema-controls" onSubmit={submit}>
          <Field label="Stock universe"><Select value={draft.index} change={index => update({index})}><optgroup label="India · NSE">{config.indices.filter(index => !US_INDEXES.includes(index)).map(index => <option key={index}>{index}</option>)}</optgroup>
            <optgroup label="United States">{config.indices.filter(index => US_INDEXES.includes(index)).map(index => <option key={index}>{index}</option>)}</optgroup></Select></Field>
          <Field label="Buy setup"><Select value={onScreener && screenRanked ? 'RB' : params.setups} change={value => {
            const ranked = onScreener && value === 'RB'
            setScreenRanked(ranked)
            setParams(old => ({...old, setups: ranked ? 'B' : value}))
          }}><option value="B">B · Pullback reversal</option><option value="A">A · EMA reclaim</option><option value="A+B">Both setups</option>
            {onScreener && <option value="RB">Ranked book (Setup B)</option>}</Select></Field>
          {onScreener ? <Field label="Signal month"><input type="month" required value={draft.signal} onChange={event => update({signal:event.target.value})}/></Field> : <>
            <Field label="First signal month"><input type="month" required value={draft.first} onChange={event => update({first:event.target.value})}/></Field>
            <Field label="Final valuation month"><input type="month" required value={draft.last} max={config.latest} onChange={event => update({last:event.target.value})}/></Field>
          </>}
          <button className="primary run" type="submit" disabled={!!busy || !config.latest}><Play size={15} fill="currentColor"/>{busy === mode ? 'Running…' : onScreener ? 'Run screener' : 'Run backtest'}</button>
          {draft.csvName && <div className="attached"><FileSpreadsheet size={15}/>{draft.csvName}</div>}
          {draft.historyName && <div className="attached"><FileSpreadsheet size={15}/>Constituent history · {draft.historyName}</div>}
        </form>}
        {!!busy && !['export','chart'].includes(busy) && <div className="notice" role="status"><Activity size={17}/>Fetching market data and calculating results. The first load can take a few minutes.</div>}
        {error && <div className="notice error" role="alert">{error}</div>}
        {report && <div className="report-meta"><Filter size={15}/><strong>{report.index}</strong><span>{report.covered} / {report.constituents} stocks covered</span><span>Prices to {report.asOf}</span><span>{report.source.startsWith('http') ? (report.market === 'US' ? 'Constituent list (Wikipedia, via GitHub)' : 'NSE constituent list') : report.source}</span></div>}
        {report?.notices.map(message => <div key={message} className="notice"><CircleHelp size={16}/>{message}</div>)}
        {report && <LenderNote lenders={report.lenders}/>}
        {onResearch
          ? <Research/>
          : onRules
          ? <Rules params={params} defaults={config.params} indices={config.indices} bench={draft.bench}/>
          : onScreener
          ? <Screener report={report} holdings={holdings} setHoldings={setHoldings} busy={busy} scan={() => submit()} requestChart={requestChart}
              download={() => download('screener')} exporting={busy === 'export'}/>
          : <Backtest report={report} download={() => download('backtest')} exporting={busy === 'export'}
              params={params} setParams={setParams} rerun={() => submit()} busy={busy}/>}
        <footer><span>EMA Reclaim Lab</span><span>Signals and portfolio research</span></footer>
      </div>
    </main>
    {settings && <Settings close={() => setSettings(false)} draft={draft} update={update} params={params} setParams={setParams}/>}
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
