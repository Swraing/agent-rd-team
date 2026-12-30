/**
 * Delivery detail: one delivery, between the CTO view (every delivery) and the Team board (how a run went). It answers what a CTO
 * asks of one delivery — how long it took against before, where the time went (agent or waiting for a person), what it
 * cost, whether quality held (checks, send-backs, defects after release), what people decided, and its Issue → PR —
 * and every one of them opens the board where it happened: a segment of the value stream at that phase and moment of the
 * run's replay, a decision at its gate, the checks on the test wall, the PR on the sign-off sheet.
 *
 * One look with the other two views: the board's title row (the delivery's name, its Issue and status pills), the CTO
 * view's cards (eyebrow, big number, a mini chart, the links at the foot), charts (stream.tsx, in the Weekly releases style, with
 * a table view) and tables, and the board's line icons for the roles and the moments.
 *
 * A run of this app (measured, or still going) has its value stream from `GET /cto/flow`; a delivery of the simulated history has
 * no run: the page says so and offers the similar measured delivery (the same business line and type, else the same type).
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAppApi } from '@kirocrew/app-sdk'
import { BOARD_CSS } from '../board/styles'
import { fmtClock, paths } from '../board/format'
import { RoleIcon } from '../board/RoleIcon'
import { errorText } from '../board/useBoard'
import type { BoardEntry, CtoEntry, ItemEntry } from '../nav'
import { MiniCycle, MiniSplit, fmtSec } from './charts'
import { deliveryLabel, issueKind } from '../board/format'
import { decisionLabel, segLabel, word } from './vocab'
import { KIND, SIZE, baseCycles, day1, md, money, waited } from './metrics'
import { StreamChart, VS_COLOR, VS_NAME, boardAt, markAt, segAt, segKind } from './stream'
import { CTO_CSS } from './styles'
import { KIT_CSS } from '../kit'
import type { CtoData, CtoFlow, CtoItem, CtoWip } from './types'

export { boardAt } from './stream'
export const ITEM_POLL_MS = 5000

/** The delivery the page is about, whether it was delivered (Delivery list) or is in progress (Requirement flow). */
export type Subject = { item?: CtoItem; wip?: CtoWip }

export function findSubject(data: CtoData, e: ItemEntry): Subject {
  if (e.run) return { item: data.items.find((i) => i.real === e.run), wip: data.wip.find((w) => w.real === e.run) }
  return { item: data.items.find((i) => i.issue === e.issue), wip: data.wip.find((w) => w.issue === e.issue) }
}

/** Similar measured delivery: a measured run like this delivery (same line and type, else same type, else same line, else the newest). */
export function similarReal(items: CtoItem[], x: { line: number; kind: string }): CtoItem | undefined {
  const reals = items.filter((i) => i.real)
  return reals.find((i) => i.line === x.line && i.kind === x.kind) ?? reals.find((i) => i.kind === x.kind) ?? reals.find((i) => i.line === x.line) ?? reals[0]
}

const BACK_KINDS = new Set(['bounce', 'check', 'review'])
const PR_STATE: Record<string, string> = { open: '等待合併', merged: '已併入 main', signed: '已簽核' }
const localDay = (t: number) => {
  const d = new Date(t * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

type Props = {
  entry: ItemEntry
  onCto: (e: CtoEntry) => void
  onItem: (e: ItemEntry) => void
  onBoard: (e: BoardEntry) => void
  /** ← Back: back to the view it was opened from (its entry says from=…) */
  onBack?: () => void
  /** opened again by back or forward: the app puts the page back where it was left, so it does not scroll here */
  returning?: boolean
  projection?: boolean
  pollMs?: number
}

export function ItemView({ entry, onCto, onItem, onBoard, onBack, returning = false, projection = false, pollMs = ITEM_POLL_MS }: Props) {
  const api = useAppApi()
  const [data, setData] = useState<CtoData | null>(null)
  const [flow, setFlow] = useState<CtoFlow | null>(null)
  const [error, setError] = useState('')
  const [asTable, setAsTable] = useState(false)
  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const pull = async () => {
      try {
        const [d, f] = await Promise.all([api.get<CtoData>(paths.cto()), entry.run ? api.get<CtoFlow>(paths.ctoFlow(entry.run)) : Promise.resolve(null)])
        if (!alive) return
        setData(d)
        setFlow(f)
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
  }, [api, entry.run, entry.issue, pollMs])
  const base = useMemo(() => (data ? baseCycles(data.items) : null), [data])
  // back from the board at a moment: the value stream is where to look
  const looked = useRef(false)
  useEffect(() => {
    if (!flow || looked.current || entry.at === undefined || returning) return
    looked.current = true
    setTimeout(() => document.querySelector('[data-testid="item-root"] section[aria-label="價值流"]')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 80)
  }, [flow]) // eslint-disable-line react-hooks/exhaustive-deps
  // the tab with no delivery in hand: the newest measured delivery
  useEffect(() => {
    const newest = !entry.run && !entry.issue ? data?.items.find((i) => i.real) : undefined
    if (newest?.real) onItem({ run: newest.real })
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps

  const backBtn = onBack && <button type="button" className="kt-btn" onClick={onBack}>← 返回 {entry.from === 'board' ? '團隊看板' : 'CTO 檢視'}</button>
  const shell = (body: ReactNode) => (
    <div className={`kt-root cto-root cto-item${projection ? ' is-projection' : ''}`} data-testid="item-root">
      <style>{BOARD_CSS}</style>
      <style>{CTO_CSS}</style>
      <style>{KIT_CSS}</style>
      {body}
    </div>
  )
  if (!data || !base) return shell(<p className="cto-dim">{error ? `無法取得交付詳情： ${error}` : '正在讀取交付…'}</p>)
  const { item, wip } = findSubject(data, entry)
  const x = item ?? wip
  if (!x) {
    return shell(
      <>
        <div className="cto-top"><Crumb name="找不到交付" onCto={() => onCto({})} /><span className="cto-grow" />{backBtn}</div>
        <p className="cto-dim">這筆交付（{entry.run ?? entry.issue}）可能已從 CTO 檢視的清單移除。</p>
      </>,
    )
  }
  const M = data.meta
  const key = entry.run ?? entry.issue ?? ''
  const run = entry.run
  const real = !!item?.real
  const going = !item && !!wip?.live
  const twin = run ? undefined : similarReal(data.items, x)
  const cycle = item ? (item.mins != null ? `${item.mins} 分鐘` : `${day1(item.cyc)} 天`) : flow ? fmtSec(flow.end) : '—'
  const cycleDays = item ? (item.mins != null ? item.mins / 1440 : item.cyc) : flow ? flow.end / 86400 : 0
  const created = item?.created ?? (flow ? localDay(flow.issue.created_at) : undefined)
  const fix = (issue: string) => data.items.find((i) => i.issue === issue)
  const sizeName = `${word(SIZE[x.size])}`

  // where the time went: agent (less its rework), rework, waiting for a person
  const split = flow
    ? (['agent', 'rework', 'person'] as const).map((k) => ({ k, s: flow.segments.filter((g) => segKind(g) === k).reduce((a, g) => a + g.to - g.from, 0) }))
    : []
  const firstWait = flow?.segments.find((s) => s.who === 'person' && s.gate !== 'signoff')
  const firstBack = flow?.marks.find((m) => BACK_KINDS.has(m.kind))
  const sentBack = flow ? flow.sent_back.person + flow.sent_back.review + flow.sent_back.checks : 0
  const members = flow?.team.filter((m) => !m.skipped) ?? []
  const atSeg = flow?.segments[segAt(flow.segments, entry.at)]
  const toPart = (k: 'agent' | 'rework' | 'person') => (k === 'person' && firstWait ? onBoard(boardAt(run as string, firstWait)) : onBoard({ run, replay: 30 }))

  return shell(
    <>
      <div className="cto-top">
        <Crumb name={x.t} onCto={() => onCto({ hl: key })} />
        <span className="cto-grow" />
        <div className="cto-item-act cto-noprint">
          {going && wip?.state === 'wait' && wip.role && <button type="button" className="kt-btn is-primary" onClick={() => onBoard({ run, gate: wip.role })}>前往核准 ↗</button>}
          {run && <button type="button" className="kt-btn" onClick={() => onBoard({ run })}>在團隊看板查看 ↗</button>}
          {real && <button type="button" className="kt-btn" onClick={() => onBoard({ run, replay: 30 })}>▶ 重播 ↗</button>}
          {backBtn}
        </div>
      </div>
      <header className="cto-item-head">
        <h2 className="kt-run-title">{x.t}</h2>
        {x.issue && (
          <button type="button" className="kt-pill tone-info kt-mono kt-pill-btn" onClick={() => onCto({ hl: key })} title="在 CTO 檢視的交付清單找出此項目">{x.issue}</button>
        )}
        <span className={`kt-pill ${real ? 'tone-ok' : going ? 'tone-run is-live' : 'tone-idle'}`}>
          <i aria-hidden="true">{real ? '✔' : going ? '●' : '○'}</i>
          {real ? '實測' : going ? '進行中' : item ? '模擬' : '模擬 · 進行中'}
        </span>
        <span className="cto-org">{x.reporter ? `提出者 ${deliveryLabel(x.reporter)} · ` : ''}{deliveryLabel(M.lines[x.line])} · {word(KIND[x.kind])} · {sizeName}</span>
      </header>
      {wip && (
        <p className="cto-item-now" data-testid="item-now">
          {wip.state === 'wait' ? `目前：${word(wip.gate)}，已等待 ${waited(wip.hours ?? 0)}，${wip.focus ?? ''}` : wip.state === 'agent' ? `目前：代理工作中 · ${word(wip.col)} · ${wip.members} 位成員` : `目前在待處理清單， ${wip.mins} 分鐘前送出，正在等待團隊`}
        </p>
      )}

      <section className="cto-cards cto-item-cards" aria-label="本次交付的四項指標">
        <article className="cto-card" aria-label="週期">
          <div className="cto-eyebrow">週期</div>
          <div className="cto-value" data-testid="item-cycle">{cycle}</div>
          <div className="cto-desc">{created ? `Issue 建立於 ${md(created)}` : 'Issue 已建立'}{item ? ` → 已簽核 ${md(item.ship)}` : ' → 進行中'}</div>
          <MiniCycle size={sizeName} before={base[x.size]} days={cycleDays} now={cycle} />
          <div className="cto-legend">
            <span><i className="cto-dot" style={{ background: 'var(--deemph)' }} />導入前的同規模案例</span>
            <span><i className="cto-dot" style={{ background: 'var(--s4)' }} />本次</span>
          </div>
          <div className="cto-foot"><button type="button" className="cto-link" onClick={() => onCto({ at: 'fast' })}>CTO 檢視「更快」↗</button></div>
        </article>

        {flow ? (
          <article className="cto-card" aria-label="時間分配">
            <div className="cto-eyebrow">時間分配</div>
            <div className="cto-value">{fmtSec(flow.agent_s)}</div>
            <div className="cto-desc">代理工作 · 等待核准 {fmtSec(flow.person_s)} ({flow.gates} 關卡)</div>
            <MiniSplit total={fmtSec(flow.end)} parts={split.map(({ k, s }) => ({ label: VS_NAME[k], s, color: VS_COLOR[k], onPick: () => toPart(k) }))} />
            <div className="cto-legend">
              {split.filter((p) => p.s > 0).map(({ k, s }) => (
                <button type="button" key={k} onClick={() => toPart(k)} title={k === 'person' ? '前往看板的第一道關卡' : '在看板重播'}>
                  <i className="cto-sw" style={{ background: VS_COLOR[k] }} />{VS_NAME[k]}<b>{fmtSec(s)}</b>
                </button>
              ))}
            </div>
          </article>
        ) : (
          <article className="cto-card" aria-label="簽核">
            <div className="cto-eyebrow">簽核</div>
            <div className="cto-value">{item ? md(item.ship) : '—'}</div>
            <div className="cto-desc">{item?.signer ? `簽核人 ${item.signer}` : '尚未交付'}</div>
          </article>
        )}

        {flow ? (
          <article className="cto-card" aria-label="成本">
            <div className="cto-eyebrow">成本</div>
            <div className="cto-value">{flow.credits ?? '—'}<span className="cto-of">點數</span></div>
            <div className="cto-desc">{members.length} 位代理成員 · 人員作出 {flow.decisions.length} 項決策{item ? ' 及 1 次簽核' : ''}</div>
            <div className="cto-chips" aria-label="成員">
              {flow.team.map((m) => (
                <span key={m.key} className={`cto-chip${m.skipped ? ' is-idle' : ''}`} title={m.skipped ? `${m.title}：本輪未參與` : `${m.title}: ${m.credits} 點數`}>
                  <RoleIcon role={m.icon} size={16} />
                </span>
              ))}
            </div>
            <div className="cto-foot"><button type="button" className="cto-link" onClick={() => onBoard({ run, focus: 'lanes' })}>查看各成員用量 ↗</button></div>
          </article>
        ) : (
          <article className="cto-card" aria-label="Issue 與 PR">
            <div className="cto-eyebrow">Issue → PR</div>
            <div className="cto-value kt-mono">{x.issue ?? '—'}</div>
            <div className="cto-desc">{x.pr ? `PR #${x.pr} 已併入 main` : '尚無 PR'}</div>
          </article>
        )}

        <article className={`cto-card${flow && flow.tests.total ? (flow.tests.passed === flow.tests.total ? ' is-ok' : ' is-bad') : ''}`} aria-label="更穩定">
          <div className="cto-eyebrow">更穩定</div>
          {flow ? (
            <>
              <div className="cto-value">{flow.tests.passed}<span className="cto-of">/{flow.tests.total}</span></div>
              <div className="cto-desc">檢查有 {flow.tests.passed}/{flow.tests.total} 項通過 · {flow.tests.enterprise} 項由公司提供，代理無法修改</div>
              <button type="button" className="kt-segs cto-segs" aria-label="查看團隊看板測試牆的所有項目" onClick={() => onBoard({ run, focus: 'tests' })}>
                {Array.from({ length: flow.tests.total }, (_, i) => <i key={i} className={i < flow.tests.passed ? 'is-pass' : 'is-fail'} />)}
              </button>
              <div className="cto-legend">
                <button type="button" disabled={!firstBack} onClick={() => firstBack && onBoard(markAt(run as string, firstBack))} title={firstBack ? '重播看板到第一次退回' : undefined}>
                  <RoleIcon role="bounce" size={14} />退回 {sentBack}次：人工 {flow.sent_back.person} · 審查 {flow.sent_back.review} · 檢查 {flow.sent_back.checks}{firstBack ? ' ↗' : ''}
                </button>
              </div>
              {flow.risks.map((r, i) => (
                <div className="cto-legend" key={i}>
                  <button type="button" data-testid="cto-item-risk" onClick={() => onBoard({ run: run as string, ...(r.role ? { role: r.role } : {}), at: Math.round(r.at) })} title="在看板重播到這次退回">
                    攔下的風險： {r.what}{r.amount != null ? ` ${money(r.amount)}` : ''} ({word(r.gate)} 關卡）↗
                  </button>
                </div>
              ))}
            </>
          ) : (
            <div className="cto-value">{item?.origin ? '修正缺陷' : `${item?.defects?.length ?? 0}`}{!item?.origin && <span className="cto-of">發佈後缺陷</span>}</div>
          )}
          <Defects x={x} fix={fix} onItem={onItem} />
        </article>
      </section>

      <section className="cto-card" aria-label="價值流">
        <div className="cto-chart-head">
          <h3>價值流</h3>
          <span className="cto-dim">{flow ? `從建立 Issue 到 ${flow.marks.some((m) => m.kind === 'signoff') ? '簽核' : '現在'}: ${fmtSec(flow.end)} 共計 · 按一個區段或時間點可前往團隊看板上的對應步驟` : '模擬交付沒有執行記錄。只有實際執行的交付有詳細步驟。'}</span>
          <span className="cto-grow" />
          {flow && (
            <div className="cto-seg cto-noprint" role="group" aria-label="圖表或表格">
              <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>圖表</button>
              <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>表格</button>
            </div>
          )}
        </div>
        {flow && run ? (
          <>
            <div className="cto-legend">
              {(['agent', 'rework', 'person'] as const).map((k) => <span key={k}><i className="cto-sw" style={{ background: VS_COLOR[k] }} />{VS_NAME[k]}</span>)}
              <span className="cto-dim">· 角色列在方塊上方，重要時間點列在下方</span>
              {atSeg && entry.at !== undefined && <span className="kt-where-why" data-testid="item-at">{fmtClock(entry.at)} 在團隊看板上屬於「{segLabel(atSeg.label)}」，以外框標示</span>}
            </div>
            {asTable ? (
              <table className="cto-table">
                <thead><tr><th>時間</th><th>步驟</th><th>人員</th><th className="is-num">耗時</th><th>結論</th><th /></tr></thead>
                <tbody>
                  {flow.segments.map((s, i) => (
                    <tr key={`${s.from}-${s.label}`} className={i === segAt(flow.segments, entry.at) ? 'is-hl' : undefined}>
                      <td className="kt-mono">{fmtClock(s.from)}–{fmtClock(s.to)}</td>
                      <td><span className="cto-kind"><i className="cto-sw" style={{ background: VS_COLOR[segKind(s)] }} />{segLabel(s.label)}</span></td>
                      <td>{s.who === 'person' ? '負責人' : s.roles.map((k) => flow.titles[k] ?? k).join(', ')}</td>
                      <td className="is-num">{fmtSec(s.to - s.from)}</td>
                      <td>{decisionLabel(s.decision)}</td>
                      <td><button type="button" className="cto-link" onClick={() => onBoard(boardAt(run, s))}>看板 ↗</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <StreamChart flow={flow} run={run} onBoard={onBoard} hlAt={entry.at} />
            )}
          </>
        ) : (
          twin?.real && (
            <div className="cto-item-twinrow" data-testid="item-twin">
              <div>
                <div className="cto-eyebrow">相似的實測交付</div>
                <b>{twin.t}</b>
                <div className="cto-dim">{deliveryLabel(M.lines[twin.line])} · {word(KIND[twin.kind])} · {twin.mins} 分鐘 · 檢查有 {twin.tests} 項通過</div>
              </div>
              <button type="button" className="kt-btn is-primary" onClick={() => onItem({ run: twin.real as string })}>查看價值流 ↗</button>
              <button type="button" className="kt-btn" onClick={() => onBoard({ run: twin.real as string, replay: 30 })}>在團隊看板重播 ↗</button>
            </div>
          )
        )}
      </section>

      {flow && run && flow.decisions.length > 0 && (
        <section className="cto-card" aria-label="負責人的決策">
          <div className="cto-chart-head">
            <h3>負責人的決策</h3>
            <span className="cto-dim">{flow.decisions.length} · 每一筆都可在團隊看板重播到當時</span>
          </div>
          <table className="cto-table">
            <thead><tr><th>時間</th><th>決策</th><th>意見</th><th /></tr></thead>
            <tbody>
              {flow.decisions.map((d) => {
                const ok = d.gate.startsWith('Approved')
                return (
                  <tr key={`${d.at}-${d.gate}`}>
                    <td className="kt-mono cto-dim">{fmtClock(d.at)}</td>
                    <td><span className="cto-gatecell"><span className={`cto-chip is-small${ok ? '' : ' is-back'}`}><RoleIcon role={ok ? 'approved' : 'bounce'} size={14} /></span>{decisionLabel(d.gate)}</span></td>
                    <td>{decisionLabel(d.note)}</td>
                    <td><button type="button" className="cto-link" onClick={() => onBoard({ run, gate: d.role, at: Math.round(d.at) })}>看板 · 重播到當時 ↗</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      )}

      {flow && (
        <section className={`cto-card${flow.pr?.state === 'merged' ? ' is-ok' : ''}`} aria-label="Issue 與 PR">
          <div className="cto-chart-head">
            <h3>Issue → PR</h3>
            <span className="cto-dim">需求來源與程式碼併入 main 的方式</span>
          </div>
          <div className="cto-item-chain">
            <div className="cto-chainpart">
              <span className="cto-chip is-plain"><RoleIcon role="issue" size={16} /></span>
              <div>
                <b className="kt-mono">{x.issue ?? '—'}</b>
                <div className="cto-dim">{issueKind(flow.issue.kind)}{x.reporter ? ` · 提出者 ${deliveryLabel(x.reporter)}` : ''}{created ? ` · 建立於 ${md(created)}` : ''}</div>
              </div>
            </div>
            <span className="cto-item-arrow" aria-hidden="true">→</span>
            <div className="cto-chainpart">
              <span className={`cto-chip${flow.pr?.state === 'open' ? ' is-wait' : ''}`}><RoleIcon role={flow.pr?.state === 'merged' ? 'merge' : 'pr'} size={16} /></span>
              <div>
                {flow.pr ? (
                  <button type="button" className="cto-link kt-mono" onClick={() => onBoard({ run, focus: 'signoff' })}>PR #{flow.pr.number} ↗</button>
                ) : (
                  <b className="kt-mono">目前沒有</b>
                )}
                <div className="cto-dim">
                  {flow.pr ? `${flow.pr.head} → main · ${flow.pr.files} 個檔案 +${flow.pr.added} −${flow.pr.removed} · ${PR_STATE[flow.pr.state]}` : '交付後開啟，簽核時併入 main'}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      {error && <div className="kt-banner" role="status">無法更新交付詳情： {error}。目前顯示上次取得的資料。</div>}
    </>,
  )
}

function Crumb({ name, onCto }: { name: string; onCto: () => void }) {
  return (
    <nav className="kit-crumb" aria-label="目前位置">
      <button type="button" onClick={onCto}>CTO 檢視</button>
      <span aria-hidden="true">›</span>
      <b>{name}</b>
    </nav>
  )
}

function Defects({ x, fix, onItem }: { x: CtoItem | CtoWip; fix: (issue: string) => CtoItem | undefined; onItem: (e: ItemEntry) => void }) {
  const item = 'ship' in x ? x : null
  if (!item) return null
  if (item.origin) {
    return (
      <div className="cto-foot"><button type="button" className="cto-link" onClick={() => onItem({ issue: item.origin })}>修正此交付的發佈後缺陷： {item.origin} ↗</button></div>
    )
  }
  const ds = item.defects ?? []
  if (!ds.length) return <div className="cto-foot">發佈後缺陷 0</div>
  return (
    <div className="cto-foot cto-defect">
      發佈後缺陷 {ds.length}:
      {ds.map((d) => {
        const f = fix(d)
        return (
          <button type="button" key={d} className="cto-link" onClick={() => onItem(f?.real ? { run: f.real } : { issue: d })}>{d} ↗</button>
        )
      })}
    </div>
  )
}
