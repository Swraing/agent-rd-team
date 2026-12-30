/**
 * Requirement flow: the kanban of what is in progress now, one card an Issue. Columns are the AI-DLC phases (Backlog → Ideation → Inception →
 * Construction → Operation → Delivered), lanes are Awaiting approval (a person's gate, the board's word and magenta for it) and Agent working; at most
 * two cards a cell. Every card opens its Delivery detail. A column's heading opens that phase on the Team board (the run going there,
 * else the newest measured delivery, its replay paused where the phase began); a lane's heading opens a gate or the agents at work.
 */
import { deliveryLabel } from '../board/format'
import { RoleIcon } from '../board/RoleIcon'
import { word } from './vocab'
import type { BoardEntry, ItemEntry } from '../nav'
import { itemOf } from '../nav'
import { daysBefore, fmt, inLine, md, mean, waited } from './metrics'
import type { CtoData, CtoItem, CtoWip } from './types'

const COLS: [string, string][] = [['Backlog', '已送出，等待團隊'], ['Ideation', '目的 · 限制 · 範圍'], ['Inception', '需求 · 設計 · 分工'], ['Construction', '程式碼 · 測試 · 獨立審查'], ['Operation', '部署 · 發佈 · 簽核'], ['Delivered', '最近 7 天 · 按一下可查看交付詳情']]

const STAGES = ['Ideation', 'Inception', 'Construction', 'Operation'] as const
/** a kanban column's AI-DLC phase on the board */

export const COL_PHASE: Record<string, string> = { Ideation: 'ideation', Inception: 'inception', Construction: 'construction', Operation: 'operation' }

/** a gate's icon on its card: the board's icon of the role that stops there */

const GATE_ICON: Record<string, string> = { 'Scope gate': 'scope', 'Requirements gate': 'pm', 'Plan gate': 'architect', 'Release gate': 'compliance', 'Security gate': 'security', 'Sign-off': 'sign', '範圍 gate': 'scope', '需求 gate': 'pm', '開始建置 gate': 'architect', '發佈 gate': 'compliance', '經驗回顧 gate': 'ops' }

export type FlowHandlers = {
  onOpen: (e: BoardEntry) => void
  onItem: (e: ItemEntry) => void
  /** Awaiting approval with no run of this app waiting: a measured delivery's first gate, at its moment */
  onGateOf: (run: string) => void
  onLedger: () => void
}

function Card({ w, lines, hl, h }: { w: CtoWip; lines: string[]; hl: string | null; h: FlowHandlers }) {
  const key = w.real ?? w.issue ?? ''
  const go: BoardEntry | null = w.live && w.real ? (w.state === 'wait' && w.role ? { run: w.real, gate: w.role } : { run: w.real }) : null
  const open = () => (w.real || w.issue) && h.onItem(itemOf(w))
  return (
    <div className={`cto-kcard cto-pick${go ? ` is-live is-${w.state}` : ''}${hl === key ? ' is-hl' : ''}`} data-key={key} data-testid={go ? 'cto-live-card' : undefined}
      role="button" tabIndex={0} title="交付詳情" onClick={open} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}>
      <div className="cto-ktop">
        {w.state === 'wait' ? (
          <>
            <span className="cto-gate"><RoleIcon role={w.role || GATE_ICON[w.gate ?? ''] || 'wait'} size={13} />{word(w.gate)}</span>
            <span>已等待 {waited(w.hours ?? 0)}</span>
          </>
        ) : w.state === 'agent' ? (
          <span>{w.members} 位成員 · {w.mins} 分鐘已使用</span>
        ) : (
          <>
            <span>等待團隊分派</span>
            <span>於 {w.mins} 分鐘前送出</span>
          </>
        )}
      </div>
      <div className="cto-ktitle" title={w.t}>{w.t}</div>
      {w.state === 'wait' && <div className="cto-kfocus">{w.focus}</div>}
      <div className="cto-kmeta" title={w.reporter ? `${w.issue ?? ''} · 提出者 ${deliveryLabel(w.reporter)}` : undefined}>
        {deliveryLabel(lines[w.line])}{w.issue ? ` · ${w.issue}` : ''}{w.pr ? ` · PR #${w.pr} 等待合併` : ''}{w.state === 'wait' ? ` · 等待 ${w.who}` : ''}
      </div>
      {go && (
        <button type="button" className="kt-btn is-small is-primary" onClick={(e) => { e.stopPropagation(); h.onOpen(go) }}>
          {w.state === 'wait' ? '前往核准 ↗' : '開啟 ↗'}
        </button>
      )}
    </div>
  )
}

function Cell({ list, lines, hl, h, wait, empty }: { list: CtoWip[]; lines: string[]; hl: string | null; h: FlowHandlers; wait?: boolean; empty?: string }) {
  return (
    <div className={`cto-cell${wait ? ' is-wait' : ''}`}>
      {list.length === 0 && empty && <div className="cto-kempty">{empty}</div>}
      {list.slice(0, 2).map((w, i) => <Card key={`${w.t}-${i}`} w={w} lines={lines} hl={hl} h={h} />)}
      {list.length > 2 && <div className="cto-kmore">+{list.length - 2} 筆</div>}
    </div>
  )
}

export function Flow({ data, line, fresh, hl = null, ...h }: { data: CtoData; line: number; fresh: ReadonlySet<string>; hl?: string | null } & FlowHandlers) {
  const M = data.meta
  const W = data.wip.filter(inLine(line))
  const waits = W.filter((w) => w.state === 'wait'), agents = W.filter((w) => w.state === 'agent'), pool = W.filter((w) => w.state === 'pool')
  const live = (a: CtoWip, b: CtoWip) => (b.live ? 1 : 0) - (a.live ? 1 : 0)
  const d7 = daysBefore(M.today, 6)
  const done = data.items.filter((i) => i.period === 'agent' && i.ship >= d7 && inLine(line)(i))
  const pin = (i: CtoItem) => (i.real && fresh.has(i.real) ? 0 : i.real ? 1 : 2)
  const shown = [...done].sort((a, b) => pin(a) - pin(b) || (a.ship < b.ship ? 1 : -1)).slice(0, 4)

  const count = (col: string) => (col === 'Backlog' ? pool.length : col === 'Delivered' ? done.length : W.filter((w) => w.col === col && w.state !== 'pool').length)
  const latest = data.items.find((i) => i.real && inLine(line)(i)) ?? data.items.find((i) => i.real)
  // a column's heading: that phase on the board, in the run of this app that is there now, else the newest measured delivery
  const openCol = (col: string) => {
    if (col === 'Backlog') return h.onOpen({ new: 'promo' })
    if (col === 'Delivered') return h.onLedger()
    const here = W.find((w) => w.live && w.real && w.col === col)
    const run = here?.real ?? latest?.real
    if (run) h.onOpen({ run, phase: COL_PHASE[col], ...(here ? {} : { pick: 'latest' as const }) })
  }
  const openWaits = () => {
    const here = [...waits].filter((w) => w.live && w.real && w.role).sort((a, b) => (b.hours ?? 0) - (a.hours ?? 0))[0]
    if (here) h.onOpen({ run: here.real as string, gate: here.role })
    else if (latest?.real) h.onGateOf(latest.real)
  }
  const openAgents = () => {
    const here = agents.find((w) => w.live && w.real)
    if (here) h.onOpen({ run: here.real as string })
    else if (latest?.real) h.onOpen({ run: latest.real, replay: 30, pick: 'latest' })
  }
  const colTitle = (col: string) =>
    col === 'Backlog' ? '在團隊看板提出新需求' : col === 'Delivered' ? '查看下方的交付清單' : `在團隊看板查看「${word(col)}」步驟（${W.some((w) => w.live && w.col === col) ? '目前這輪執行' : '最近一次實測交付'})`
  return (
    <section className="cto-card cto-flow" aria-label="需求流程" data-anchor="flow">
      <div className="cto-flow-head">
        <span className="cto-live" aria-hidden="true" />
        <h3>需求流程</h3>
        <span className="cto-dim">即時資料來自 Kiro Crew，每 5 秒更新。按卡片可查看交付詳情，按欄名可到團隊看板查看該步驟。</span>
        <span className="cto-grow" />
        <button type="button" className="kt-btn is-small cto-noprint cto-noproj" onClick={() => h.onOpen({ new: 'promo' })} title="在團隊看板送出新需求（已帶入黑色星期五促銷範例）">新需求 ↗</button>
      </div>
      <div className="cto-stats" data-testid="cto-flow-stats">
        進行中 {fmt(waits.length + agents.length)}<span>·</span>代理執行中 {fmt(agents.length)}<span>·</span>等待核准 {fmt(waits.length)}<span>·</span>待處理 {fmt(pool.length)}
      </div>
      <div className="cto-dim">
        等待核准的項目平均已等待 {waited(mean(waits.map((w) => w.hours ?? 0)))} ；代理每輪平均用時 {M.realAvgMins} 分鐘（實測）。
      </div>
      <div className="cto-kanban" role="table" aria-label="需求流程看板">
        <div />
        {COLS.map(([name, sub]) => (
          <div className="cto-kb-h" key={name}>
            <button type="button" onClick={() => openCol(name)} title={colTitle(name)}>
              <div><b>{word(name)}{name !== 'Delivered' ? ' ↗' : ''}</b><span className="cto-n">{fmt(count(name))}</span></div>
              <div className="cto-st">{sub}</div>
            </button>
          </div>
        ))}
        <div className="cto-lane is-wait"><button type="button" onClick={openWaits} title="前往團隊看板上等待核准的關卡"><RoleIcon role="wait" size={15} />等待核准 ↗</button></div>
        <div className="cto-cell is-span">
          {[...pool].sort((a, b) => (a.mins ?? 0) - (b.mins ?? 0)).slice(0, 2).map((w, i) => <Card key={i} w={w} lines={M.lines} hl={hl} h={h} />)}
          {pool.length > 2 && <div className="cto-kmore">+{pool.length - 2} 筆</div>}
        </div>
        {STAGES.map((col) => (
          <Cell key={`w-${col}`} wait lines={M.lines} hl={hl} h={h} list={waits.filter((w) => w.col === col).sort((a, b) => live(a, b) || (b.hours ?? 0) - (a.hours ?? 0))}
            empty={col === 'Construction' ? '此階段無人工關卡。檢查失敗時會自動退回代理。' : '目前沒有'} />
        ))}
        <div className="cto-cell is-span">
          {shown.map((i) => {
            const key = i.real ?? i.issue ?? i.t
            return (
              <button type="button" key={`${key}-${i.ship}`} data-key={key} className={`cto-kcard${i.real ? ' is-real' : ''}${i.real && fresh.has(i.real) ? ' is-new' : ''}${hl === key ? ' is-hl' : ''}`}
                title="交付詳情" onClick={() => h.onItem(itemOf(i))}>
                <span className="cto-ktop">
                  <span>{i.real && fresh.has(i.real) ? '剛剛' : md(i.ship)}</span>
                  {i.real ? <span className="cto-tag is-real">實測</span> : <span>模擬</span>}
                </span>
                <span className="cto-ktitle">{i.t}</span>
                <span className="cto-kmeta">{deliveryLabel(M.lines[i.line])} · {i.mins != null ? `${i.mins} 分鐘` : `${Math.round(i.cyc * 10) / 10} 天`}</span>
              </button>
            )
          })}
          {done.length > shown.length && <button type="button" className="cto-kmore cto-link" onClick={h.onLedger}>+{fmt(done.length - shown.length)} 筆（見下方交付清單）</button>}
        </div>
        <div className="cto-lane"><button type="button" onClick={openAgents} title="在團隊看板查看代理正在做的事">代理執行中 ↗</button></div>
        {STAGES.map((col) => (
          <Cell key={`a-${col}`} lines={M.lines} hl={hl} h={h} list={agents.filter((w) => w.col === col).sort((a, b) => live(a, b) || (b.mins ?? 0) - (a.mins ?? 0))} />
        ))}
      </div>
    </section>
  )
}
