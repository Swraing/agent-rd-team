/**
 * CTO view: what AI-DLC delivered, for a CTO — one sentence and three numbers (More, Faster, Cheaper), the weekly releases,
 * Requirement flow (what is in progress now) and the Delivery list. Everything is computed from `GET /cto` (metrics.ts), every 5 s:
 * a run of this app shows up on the kanban as it goes and in the numbers once a person signs it off. Its buttons open
 * the Team board at the right place (onOpen, marked ↗); Download saves a PDF (the browser's print), the ledger as CSV, or an
 * offline page. Projection is the app's (AppBar.tsx): this view takes bigger type while it is on. Each delivery carries its
 * Issue and PR; a defect raised after something shipped links the two. The method notes are at the foot of the page (Method).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppApi } from '@kirocrew/app-sdk'
import { BOARD_CSS } from '../board/styles'
import { deliveryLabel, deliveryValue, paths } from '../board/format'
import { errorText } from '../board/useBoard'
import { itemOf, type BoardEntry, type CtoEntry, type CtoFilters, type ItemEntry } from '../nav'
import { boardAt } from './stream'
import { word } from './vocab'
import { MiniCheap, MiniFast, MiniMore, WeeklyChart, MiniSteady } from './charts'
import { Flow } from './Flow'
import { KIND, KINDS, KIND_VAR, SIZE, baseCycles, day1, fmt, kilo, ledger, ledgerCsv, md, metrics, ratioOf, weekly, money } from './metrics'
import { CTO_CSS } from './styles'
import { KIT_CSS } from '../kit'
import type { CtoData, CtoFlow, CtoItem, Kind, Size } from './types'

export const CTO_POLL_MS = 5000

function save(text: string, name: string, type: string): boolean {
  if (typeof URL.createObjectURL !== 'function') return false
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  document.body.append(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(a.href)
    a.remove()
  }, 0)
  return true
}

type Props = {
  onOpen: (e: BoardEntry) => void
  /** a delivery's Delivery detail */
  onItem?: (e: ItemEntry) => void
  /** the way in: its filters, a delivery to pick out, a part to scroll to */
  entry?: CtoEntry
  /** the filters changed (or the delivery picked out faded): the app rewrites the URL's entry */
  onState?: (f: CtoFilters) => void
  /** opened again by back or forward: the app puts the page back where it was left, so it does not scroll here */
  returning?: boolean
  pollMs?: number
  projection?: boolean
  onProjection?: (on: boolean) => void
}

export function CtoView({ onOpen, onItem = () => {}, onState, returning = false, entry, pollMs = CTO_POLL_MS, projection = false, onProjection }: Props) {
  const api = useAppApi()
  const [data, setData] = useState<CtoData | null>(null)
  const [error, setError] = useState('')
  const [line, setLine] = useState(entry?.line ?? -1)
  const [kind, setKind] = useState<Kind | 'all'>(entry?.type ?? 'all')
  const [realOnly, setRealOnly] = useState(!!entry?.real)
  const [size, setSize] = useState<Size | null>(entry?.size ?? null)
  const [week, setWeek] = useState<string | null>(entry?.week ?? null)
  const [defects, setDefects] = useState<boolean>(entry?.defects ?? false)
  const [hl, setHl] = useState<string | null>(null)
  const [limit, setLimit] = useState(12)
  const [perDay, setPerDay] = useState('')
  const [calcOpen, setCalcOpen] = useState(false)
  const [assumeOpen, setAssumeOpen] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [toast, setToast] = useState('')
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set())
  const seen = useRef<Set<string> | null>(null)
  const dlRef = useRef<HTMLDetailsElement>(null)
  const ledgerRef = useRef<HTMLElement>(null)

  // GET /cto now and every pollMs; a run signed off since the last poll is "just now"
  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const pull = async () => {
      try {
        const d = await api.get<CtoData>(paths.cto())
        if (!alive) return
        const reals = new Set(d.items.flatMap((i) => (i.real ? [i.real] : [])))
        if (seen.current) {
          const added = [...reals].filter((r) => !seen.current?.has(r))
          if (added.length) setFresh((f) => new Set([...f, ...added]))
        }
        seen.current = reals
        setData(d)
        setError('')
      } catch (e) {
        if (alive) setError(errorText(e))
      }
      if (alive) timer = setTimeout(() => void pull(), pollMs)
    }
    void pull()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [api, pollMs])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3600)
    return () => clearTimeout(t)
  }, [toast])

  // Projection is the app's; Esc here ends it (full screen ends on its own)
  useEffect(() => {
    if (!projection) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onProjection?.(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [projection, onProjection])

  // PDF: the browser's print of this view only, light, without the controls
  useEffect(() => {
    const before = () => setPrinting(true)
    const after = () => setPrinting(false)
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [])

  const base = useMemo(() => (data ? baseCycles(data.items) : { S: 0, M: 0, L: 0 }), [data])
  const m = useMemo(() => (data ? metrics(data, line, base) : null), [data, line, base])
  const weeks = useMemo(() => (data ? weekly(data.items, data.meta, line) : []), [data, line])
  const rows = useMemo(() => (data ? ledger(data.items, line, kind, realOnly, fresh, { size, week, defects }) : []), [data, line, kind, realOnly, fresh, size, week, defects])
  // the filters in the URL: a change rewrites the view's history entry (and drops the delivery picked out)
  const filters = (): CtoFilters => ({ ...(line >= 0 ? { line } : {}), ...(kind !== 'all' ? { type: kind } : {}), ...(size ? { size } : {}), ...(week ? { week } : {}), ...(realOnly ? { real: true } : {}), ...(defects ? { defects: true } : {}) })
  const now = useRef(filters)
  now.current = filters
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    onState?.(filters())
  }, [line, kind, realOnly, size, week, defects]) // eslint-disable-line react-hooks/exhaustive-deps
  // the way in: once the data is here, the delivery asked for is picked out — its ledger row under the filters it was left
  // with (they are relaxed, and the page says so, only when it is not under them), else its kanban card — or a part
  const entered = useRef(false)
  useEffect(() => {
    if (!data || entered.current || !entry) return
    entered.current = true
    const go = (sel: string, block: ScrollLogicalPosition = 'start') => void (returning || setTimeout(() => document.querySelector(sel)?.scrollIntoView?.({ behavior: 'smooth', block }), 80))
    if (entry.at) go(`[data-anchor="${entry.at}"]`)
    const key = entry.hl
    if (!key) return
    const is = (i: CtoItem) => i.real === key || i.issue === key
    setHl(key)
    setTimeout(() => {
      setHl(null)
      onState?.(now.current())  // the URL no longer picks it out: a reload does not jump to it again
    }, 6000)
    const under = ledger(data.items, line, kind, realOnly, fresh, { size, week, defects }).findIndex(is)
    if (under >= 0) {
      setLimit((n) => Math.max(n, under + 1))
      go(`[data-key="${key}"]`, 'center')
      return
    }
    const all = ledger(data.items, -1, 'all', false, fresh).findIndex(is)
    const before = all < 0 ? data.items.find(is) : undefined
    if (all >= 0 || before) {
      if (Object.keys(filters()).length) setToast('這筆交付不在原先的篩選範圍內，目前已顯示所有業務線與類型。')
      setLine(-1)
      setKind('all')
      setRealOnly(false)
      setSize(null)
      setDefects(false)
      setWeek(before ? (data.meta.weeks.filter((w) => w <= before.ship).pop() ?? null) : null)
      setLimit(Math.max(12, before ? 30 : all + 1))
      go(`[data-key="${key}"]`, 'center')
    } else if (data.wip.some((w) => w.real === key || w.issue === key)) {
      go(`[data-key="${key}"]`, 'center')
    }
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!data || !m) {
    return (
      <div className="kt-root cto-root" data-testid="cto-root">
        <style>{BOARD_CSS}</style>
        <style>{CTO_CSS}</style>
        <style>{KIT_CSS}</style>
        <p className="cto-dim">{error ? `無法取得 CTO 檢視的資料： ${error}` : '正在讀取交付資料…'}</p>
      </div>
    )
  }
  const M = data.meta
  const scopeName = line < 0 ? '所有業務線' : deliveryLabel(M.lines[line])
  const scope = line < 0 ? `研發中心 ${m.seats} 人 · ${M.lines.length} 條業務線` : `${deliveryLabel(M.lines[line])} · ${m.seats} 人`
  const st = m.steady
  const value = Number(perDay) > 0 ? `$${kilo(m.built.length * m.adv * Number(perDay))}` : '—'
  const pickKind = (k: Kind | 'all') => {
    setKind(k)
    setLimit(12)
  }
  const toLedger = () => ledgerRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  const reals = data.items.filter((i) => i.real).sort((a, b) => (a.ship < b.ship ? 1 : a.ship > b.ship ? -1 : 0))
  const latest = data.items.find((i) => i.real && (line < 0 || i.line === line)) ?? data.items.find((i) => i.real)
  // Awaiting approval, with no run of this app at a gate: the newest measured delivery's first gate, at its moment
  const gateOf = async (run: string) => {
    try {
      const f = await api.get<CtoFlow>(paths.ctoFlow(run))
      const s = f.segments.find((x) => x.who === 'person' && x.gate !== 'signoff')
      onOpen({ ...(s ? boardAt(run, s) : { run }), pick: 'latest' })
    } catch {
      onOpen({ run, pick: 'latest' })
    }
  }
  const item = (i: CtoItem) => onItem(itemOf(i))
  const stop = (f: () => void) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    f()
  }
  const download = async (what: 'pdf' | 'csv' | 'html') => {
    if (dlRef.current) dlRef.current.open = false
    if (what === 'pdf') {
      setPrinting(true)
      setTimeout(() => window.print(), 60)
    } else if (what === 'csv') {
      const all = ledger(data.items, line, kind, realOnly, fresh)
      if (save(ledgerCsv(all, M, base), `CTO-view-delivery-list-${line < 0 ? 'All business lines' : deliveryValue(M.lines[line])}-${M.today}.csv`, 'text/csv;charset=utf-8'))
        setToast(`已匯出 ${fmt(all.length)} 筆 (${scopeName}${kind === 'all' ? '' : ` · ${word(KIND[kind])}`}${realOnly ? ' · 僅實測' : ''})`)
    } else {
      try {
        const got = await api.get<{ name: string; html: string }>(paths.ctoOffline())
        if (save(got.html, got.name, 'text/html;charset=utf-8')) setToast('已下載離線版。資料為當下的快照，無須 Kiro Crew 即可開啟。')
      } catch (e) {
        setToast(`無法下載離線版： ${errorText(e)}`)
      }
    }
  }
  return (
    <div className={`kt-root cto-root${projection ? ' is-projection' : ''}${printing ? ' is-printing' : ''}`} data-testid="cto-root">
      <style>{BOARD_CSS}</style>
      <style>{CTO_CSS}</style>
      <style>{KIT_CSS}</style>
      <header className="cto-top">
        <span className="cto-tag" title="Larkspur Outfitters 是虛構公司。歷史交付資料依「假設」產生。標記為「實測」的交付是已簽核的實際執行項目，也包含從其他電腦匯入的記錄。">模擬公司 · {m.real} 筆實測</span>
        <span className="cto-org">{M.company ?? 'Larkspur Outfitters'} · {scope} · 導入 AI-DLC 後第 12 週</span>
        <span className="cto-grow" />
        <details className="cto-dl cto-noprint cto-noproj" ref={dlRef}>
          <summary className="kt-btn">下載 ▾</summary>
          <div className="cto-menu">
            <button type="button" onClick={() => void download('pdf')}>PDF（列印版，A4 橫向）</button>
            <button type="button" onClick={() => void download('csv')}>交付清單（CSV，套用目前篩選條件）</button>
            <button type="button" onClick={() => void download('html')}>離線版（HTML，無須 Crew 即可開啟）</button>
          </div>
        </details>
      </header>
      {error && <div className="kt-banner" role="status">無法更新 CTO 檢視： {error}。目前顯示上次取得的資料。</div>}

      <section className="cto-hero">
        <h2>相同的 {m.seats} 人：比較最近 12 週與導入 AI-DLC 前 12 週</h2>
        <p>模擬公司的歷史資料依下列假設產生 · 只計入已簽核的交付{m.real ? <> · <button type="button" className="cto-link" onClick={() => { setRealOnly(true); setLimit(12); toLedger() }} title="在交付清單中只顯示實測項目">{m.real} 筆來自實際執行（實測）</button></> : ' · 尚無實測'}</p>
        <p className="cto-honest">標記為「實測」的資料來自實際執行。 <button type="button" className="cto-link" onClick={() => { setAssumeOpen(true); setTimeout(() => document.querySelector('[data-anchor="assumptions"]')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 60) }}>查看假設 ▾</button></p>
        <div className="cto-print-only">Larkspur Outfitters · {scopeName} · 匯出時間 {new Date().toLocaleString('en-US', { hour12: false })} · 計算方式見頁尾</div>
      </section>

      <nav className="cto-lines" aria-label="業務線">
        {[-1, ...M.lines.map((_, i) => i)].map((li) => (
          <button type="button" key={li} aria-pressed={line === li} onClick={() => { setLine(li); setLimit(12) }}>
            <b>{li < 0 ? '全部' : deliveryLabel(M.lines[li])}</b>
            <span>交付量 {ratioOf(data.items, li).toFixed(1)}×</span>
          </button>
        ))}
      </nav>

      <section className="cto-cards">
        <article className={`cto-card${fresh.size ? ' cto-flash' : ''}`} key={`more-${fresh.size}`} aria-label="更多" data-anchor="more">
          <div className="cto-eyebrow">更多</div>
          <button type="button" className="cto-value cto-link-value" data-testid="cto-more" onClick={toLedger} title="查看交付清單">{m.ratio.toFixed(1)}×</button>
          <div className="cto-desc">交付量 · 同樣是 {m.seats} 人</div>
          <MiniMore m={m} />
          <div className="cto-legend">
            {KINDS.map((k) => (
              <button type="button" key={k} aria-pressed={kind === k} title={`${m.count(m.before, k)} 筆在前 12 週交付。按一下即可篩選下方的交付清單。`}
                onClick={() => { pickKind(kind === k ? 'all' : k); ledgerRef.current?.scrollIntoView({ behavior: 'smooth' }) }}>
                <i className="cto-sw" style={{ background: KIND_VAR[k] }} />{word(KIND[k])}<b>{fmt(m.count(m.agent, k))}</b>
              </button>
            ))}
          </div>
        </article>
        <article className="cto-card" aria-label="更快" data-anchor="fast">
          <div className="cto-eyebrow">更快</div>
          <button type="button" className="cto-value cto-link-value" data-testid="cto-fast" onClick={() => { setSize('L'); setLimit(12); toLedger() }} title="查看大型需求的交付">{day1(base.L)} 天 → {m.cycle('L') ? `${day1(m.cycle('L'))} 天` : '—'}</button>
          <div className="cto-desc">大型需求的交付週期 · 按一列可查看該規模的交付</div>
          <MiniFast m={m} base={base} onPick={(s) => { setSize(s); setLimit(12); toLedger() }} />
          <div className="cto-legend">
            <span><i className="cto-dot" style={{ background: 'var(--deemph)' }} />導入前</span>
            <span><i className="cto-dot" style={{ background: 'var(--s4)' }} />現在</span>
          </div>
          <div className="cto-foot">
            <span>新應用程式與新功能平均提早 {day1(m.adv)} 天上線</span>
            <button type="button" className="cto-link" onClick={() => setCalcOpen((v) => !v)}>{calcOpen ? '收合 ▾' : '估算效益 ▸'}</button>
          </div>
          {calcOpen && (
            <label className="cto-calc">
              每個項目每日毛利 $<input type="number" min={0} step={100} value={perDay} onChange={(e) => setPerDay(e.target.value)} placeholder="輸入金額" autoFocus />，估算效益為 <b data-testid="cto-value">{value}</b>
            </label>
          )}
        </article>
        <article className="cto-card" aria-label="更省" data-anchor="cheap">
          <div className="cto-eyebrow">更省</div>
          <div className="cto-value" data-testid="cto-cheap">−{Math.round((1 - m.unit / M.dayRate) * 100)}%</div>
          <div className="cto-desc">每人日的工作成本（估算方式見「假設」）</div>
          <MiniCheap m={m} meta={M} />
          <div className="cto-foot">
            <span>最近 12 週相當於省下 ${kilo(m.save)} 的研發支出</span>
            {latest?.real && <button type="button" className="cto-link" onClick={() => item(latest)} title={`${latest.t}：代理用量、人員工時與決策`}>查看一筆實測交付的用量 ↗</button>}
          </div>
        </article>
        <article className="cto-card" aria-label="更穩定" data-anchor="steady">
          <div className="cto-eyebrow">更穩定</div>
          <button type="button" className="cto-value cto-link-value" data-testid="cto-steady" onClick={() => { setDefects(true); setLimit(12); toLedger() }} title="查看發佈後發現缺陷的交付">{st.before.toFixed(1)} → {st.now.toFixed(1)}</button>
          <div className="cto-desc">每 100 筆新應用程式與新功能的發佈後缺陷數</div>
          <MiniSteady m={m} />
          <div className="cto-foot cto-foot-steady">
            <span data-testid="cto-caught">{st.reals ? `${st.reals} 筆實測交付 在發佈前發現 ${fmt(st.caughtAll)} 項問題 ：檢查 ${st.caught.checks} · 審查 ${st.caught.review} · 人工 ${st.caught.person}` : '發佈前發現的問題（僅計入實測交付）'}</span>
            {st.risks[0] && (
              <button type="button" className="cto-link" data-testid="cto-risk" onClick={() => onItem({ ...itemOf(st.risks[0].item), at: Math.round(st.risks[0].at) })} title={`${st.risks[0].item.t}：負責人退回時記於 ${word(st.risks[0].gate)} 關卡`}>
                攔下的風險： {st.risks[0].what}{st.risks[0].amount != null ? ` ${money(st.risks[0].amount)}` : ''} ↗
              </button>
            )}
          </div>
        </article>
      </section>

      <details className="cto-notes cto-assume" data-anchor="assumptions" data-testid="cto-assumptions" open={assumeOpen || printing || undefined} onToggle={(e) => setAssumeOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>數字採用的假設（模擬公司）</summary>
        <table>
          <thead><tr><th>假設</th><th>數值</th><th>用途</th></tr></thead>
          <tbody>
            <tr><td>公司</td><td>{M.company ?? 'Larkspur Outfitters'} （虛構）· {M.lines.length} 條業務線 × {M.peoplePerLine} 人 ＝ {M.lines.length * M.peoplePerLine}</td><td>用於計算交付量和成本的人數</td></tr>
            <tr><td>純人工作業</td><td>小型 {M.eq.S} · 中型 {M.eq.M} · 大型 {M.eq.L} 人日／每筆交付</td><td>供計算等效工作量及估算實測工作量</td></tr>
            <tr><td>與代理團隊合作</td><td>小型 {M.human.S} · 中型 {M.human.M} · 大型 {M.human.L} 人日／每筆交付（僅計人員工時）</td><td>供計算人員成本及估算實測工作量</td></tr>
            <tr><td>每人日成本</td><td>${fmt(M.dayRate)} ({M.currency ?? 'USD'}，含所有成本）</td><td>供比較導入前的人力成本與目前的人力部分</td></tr>
            <tr><td>代理訂閱席位</td><td>${M.seatUsdMonth} ／人／月 × {M.months} 個月（匯率 {M.fx})</td><td>計入代理訂閱成本</td></tr>
            <tr><td>交付量、週期及缺陷</td><td>使用固定亂數種子產生（scripts/cto_history.py）</td><td>用於展示交付量、速度、穩定性、每週圖表與模擬資料列。以上資料僅供展示。</td></tr>
            <tr><td>實測執行</td><td>{m.real} 筆至今</td><td>工時、點數、檢查與決策均來自實際執行。工作量估算採用上述假設。</td></tr>
          </tbody>
        </table>
      </details>

      <section className="cto-card cto-measured" aria-label="實測與估算比較" data-anchor="measured" data-testid="cto-measured">
        <h3>實測與估算比較</h3>
        {reals.length === 0 ? (
          <p className="cto-dim">
            尚無實測。請在團隊看板送出需求並完成簽核。這裡會顯示實際時間、點數和檢查結果，並比較純人工所需的估算工時。{' '}
            <button type="button" className="cto-link cto-noprint" onClick={() => onOpen({ new: 'promo' })}>新需求 ↗</button>
          </p>
        ) : (
          <>
            <table>
              <thead><tr><th>交付</th><th>實測：本輪執行</th><th>估算：純人工</th><th>估算：與代理團隊協作</th></tr></thead>
              <tbody>
                {reals.map((i) => (
                  <tr key={i.real}>
                    <td><button type="button" className="cto-link" onClick={() => item(i)}>{i.t}</button><div className="cto-was">{word(SIZE[i.size])} · {word(KIND[i.kind])}</div></td>
                    <td>{i.mins != null ? `${i.mins} 分鐘` : '—'} 執行時間 · {i.credits != null ? `${fmt(i.credits)} 點數` : '未記錄點數'}{i.tests ? ` · 檢查 ${i.tests}` : ''}{i.members ? ` · ${i.members} 位成員` : ''}</td>
                    <td className="cto-est">{M.eq[i.size]} 人日 ≈ ${fmt(M.eq[i.size] * M.dayRate)}</td>
                    <td className="cto-est">{M.human[i.size]} 人日 人員工時 ≈ ${fmt(M.human[i.size] * M.dayRate)}，另計本輪點數</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="cto-dim">左欄資料來自實際執行。兩個估算值皆依你在關卡確認的規模和上述假設計算。</p>
          </>
        )}
      </section>

      <WeeklyChart weeks={weeks} today={M.today} onWeek={(w) => { setWeek(w); setLimit(12); toLedger() }} />

      <Flow data={data} line={line} fresh={fresh} hl={hl} onOpen={onOpen} onItem={onItem} onGateOf={(r) => void gateOf(r)} onLedger={toLedger} />

      <section className="cto-card" ref={ledgerRef} aria-label="交付清單" data-anchor="ledger">
        <div className="cto-ledger-head">
          <h3>交付清單</h3>
          <div className="cto-seg cto-noprint" role="group" aria-label="類型">
            {(['all', ...KINDS] as (Kind | 'all')[]).map((k) => (
              <button type="button" key={k} aria-pressed={kind === k} onClick={() => pickKind(k)}>{k === 'all' ? '全部' : word(KIND[k])}</button>
            ))}
          </div>
          <button type="button" className={`kt-btn is-small cto-noprint${realOnly ? ' is-on' : ''}`} aria-pressed={realOnly} onClick={() => { setRealOnly((v) => !v); setLimit(12) }}>僅實測</button>
          {size && <span className="cto-filter">{word(SIZE[size])}<button type="button" aria-label="取消依規模篩選" onClick={() => setSize(null)}>✕</button></span>}
          {week && <span className="cto-filter">該週起日 {md(week)}<button type="button" aria-label="取消依週篩選" onClick={() => setWeek(null)}>✕</button></span>}
          {defects && <span className="cto-filter">有發佈後缺陷<button type="button" aria-label="取消依發佈後缺陷篩選" onClick={() => setDefects(false)}>✕</button></span>}
          <span className="cto-dim" data-testid="cto-ledger-count">{fmt(rows.length)} 筆{realOnly ? '' : '，實測優先'} · 按一列可查看交付詳情</span>
        </div>
        <table className="cto-table">
          <thead>
            <tr><th>交付</th><th>業務線</th><th>類型</th><th>規模</th><th>發佈日期</th><th>週期</th><th>簽核人</th><th>Issue · PR</th><th>來源</th></tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((i) => {
              const isFresh = !!i.real && fresh.has(i.real)
              return (
                <tr key={`${i.real ?? i.t}-${i.ship}`} data-key={i.real ?? i.issue} className={`cto-row-pick${i.real ? ' is-real' : ''}${isFresh ? ' is-new' : ''}${hl && hl === (i.real ?? i.issue) ? ' is-hl' : ''}`}
                  onClick={() => item(i)} title="交付詳情" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget && (e.preventDefault(), item(i))}>
                  <td>
                    <div>{i.t}</div>
                    {i.tests && (i.real ? <button type="button" className="cto-was cto-link" onClick={stop(() => onOpen({ run: i.real as string, focus: 'tests' }))} title="團隊看板上的測試牆">檢查有 {i.tests} 項通過 ↗</button> : <div className="cto-was">檢查有 {i.tests} 項通過</div>)}
                    {i.defects?.length ? (
                      <div className="cto-defect" title={`發佈後回報的缺陷： ${i.defects.join(', ')}`}>
                        發佈後缺陷 {i.defects.length} · 修正於{' '}
                        {i.defects.map((d) => <button type="button" key={d} className="cto-link" onClick={stop(() => onItem({ issue: d }))}>{d}</button>)}
                      </div>
                    ) : null}
                    {i.origin && <button type="button" className="cto-was cto-link" onClick={stop(() => onItem({ issue: i.origin }))}>修正此交付的發佈後缺陷： {i.origin}</button>}
                  </td>
                  <td>{M.lines[i.line]}</td>
                  <td><span className="cto-kind"><i className="cto-sw" style={{ background: KIND_VAR[i.kind] }} />{word(KIND[i.kind])}</span></td>
                  <td>{word(SIZE[i.size])}</td>
                  <td className="is-num">{isFresh ? '剛剛' : md(i.ship)}</td>
                  <td><div>{i.mins != null ? `${i.mins} 分鐘` : `${day1(i.cyc)} 天`}</div><div className="cto-was">導入前約 {day1(base[i.size])} 天</div></td>
                  <td>{i.real ? <button type="button" className="cto-link" onClick={stop(() => onOpen({ run: i.real as string, focus: 'signoff' }))} title="團隊看板上的簽核單">{i.signer} ↗</button> : i.signer}</td>
                  <td className="cto-ids">{i.issue ? <><div title={i.reporter ? `提出者 ${deliveryLabel(i.reporter)}${i.created ? `，建立於 ${md(i.created)}` : ''}` : undefined}><span className="kt-mono">{i.issue}</span>{i.reporter && <span className="cto-was"> {deliveryLabel(i.reporter)}</span>}</div>{i.pr ? <div className="cto-was kt-mono">PR #{i.pr}</div> : null}</> : '—'}</td>
                  <td>
                    <div className="cto-src">
                      {i.real ? (
                        <>
                          <span className="cto-tag is-real">實測</span>
                          <button type="button" className="kt-btn is-small cto-noprint" onClick={stop(() => onOpen({ run: i.real as string, replay: 30 }))}>▶ 重播 ↗</button>
                        </>
                      ) : (
                        <span className="cto-tag">模擬</span>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length > limit && (
          <button type="button" className="kt-btn is-small cto-noprint" style={{ marginTop: 10 }} onClick={() => setLimit((n) => n + 30)}>顯示更多（剩餘{fmt(rows.length - limit)} 筆）</button>
        )}
      </section>

      <details className="cto-notes" open={printing || undefined}>
        <summary>計算方式</summary>
        <ul>
          <li>模擬資料：導入 AI-DLC 前的交付，以及導入後的模擬交付，均依本頁上方的假設產生（使用固定亂數種子）。可用來展示頁面，無法評估團隊效率。只有實際執行且經人工簽核的交付才標為「實測」，實測旁的估算仍依假設計算。</li>
          <li>資料：Larkspur Outfitters 模擬研發中心（{M.lines.length} 條業務線，每條 {M.peoplePerLine} 人）在最近 12 週及導入 AI-DLC 前 12 週的交付記錄{m.real ? `，另有 ${m.real} 筆 已簽核的實際交付（含從其他電腦匯入的記錄），標為「實測」` : ''}。只計入已簽核的交付。</li>
          <li>更多：最近 12 週發佈的項目數 ÷ 前 12 週發佈的項目數。兩者的組織與人數相同。</li>
          <li>更快：交付週期＝發佈日期 − Issue 建立日期。「導入前」是導入 AI-DLC 前 12 週同等規模交付的平均週期。模擬歷史中的週期只是範例數值。</li>
          <li>更省：每人日工作成本＝（實際人日 × ${fmt(M.dayRate)} ＋代理訂閱費）÷ 完成的等效工作量。各規模的等效工作量：小型 {M.eq.S}、中型 {M.eq.M}、大型 {M.eq.L} 人日。代理協作期間的人力：小型 {M.human.S}、中型 {M.human.M}、大型 {M.human.L} 人日。代理訂閱費為每位每月 {M.seatUsdMonth} 美元，換算匯率為 {M.fx}。以上皆為假設，列在本頁上方與 docs/cto-view-data.md。</li>
          <li>更穩定：每 100 筆新應用程式與新功能的發佈後缺陷數。發佈後缺陷會另立修正交付，並連回原本的交付。實測交付還沒有發佈後觀察期，因此未納入這項比率。發佈前的問題數來自實測交付中，由檢查、獨立審查或人工審核退回的記錄。負責人可在關卡退回時填寫攔下的風險及金額。</li>
          <li>效益：輸入每個項目的每日毛利後，系統以「新應用程式與新功能數量 × 平均提早天數 × 每日毛利」估算。</li>
          <li>交付標籤（類型、規模、業務線）由第一道關卡的角色提議，再由負責人確認。</li>
          <li>Issue 與 PR：每次交付各有一筆 Issue（提出者與建立日期）和一筆併入 main 的 PR。實測交付以執行分支為 PR，待負責人簽核後合併。發佈後若回報缺陷，會另外建立修正交付，並與原交付互相連結。</li>
        </ul>
      </details>
      {toast && <div className="cto-toast" role="status">{toast}</div>}
    </div>
  )
}
