/**
 * The top of the board: the run's title and status, the run picker, the actions (start a new run, Stop
 * after a confirmation, Follow, Projection), and the live counters: tests passed/total, the wall clock against
 * the serial estimate (what one agent doing everything would take) with the saving, roles done,
 * KiroCrew's sub-agent lanes, credits. Also the start form (here and in the empty state) and the
 * empty state itself: an introduction to the 8-role team.
 */
import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import type { Board, Delivery, GateDecision, GateQuestion, ModelChoice, RoutePick, RunDetail, TalkLine, TestWall } from '../types'
import { AIDLC_AGENTS, FINISHED, deliveryLabel, issueKind, expertsOf, officialOf, LIVE, PHASES, WORKING, aidlcUse, fmtAgo, fmtClock, fmtCredits, fmtSpan, isRunActive, laneMeta, runMeta, saving } from './format'
import { useChangeCount, useServerNow, useSinceSnapshot, useTween } from './hooks'
import { groupByAc } from './TestWall'
import { errorText } from './useBoard'
import { RoleIcon } from './RoleIcon'
import { MarkdownRenderer } from '@kirocrew/app-sdk/ui'

// ---------------------------------------------------------------------------------------------
// the top bar
// ---------------------------------------------------------------------------------------------

export interface TopBarProps {
  board: Board | null
  run: RunDetail | null
  projection: boolean
  follow: boolean
  startOpen: boolean
  onSelect: (id: string) => void
  /** Projection (the page's own; inside the app the app bar has it) */
  onProjection?: () => void
  onFollow: () => void
  onStart: () => void
  onStop: () => void
  /** Retry every failed role of the run. */
  onRetry?: () => void
  /** Folder: where the run's code is on this Mac. */
  onFolder?: () => void
  folderOpen?: boolean
  /** Outputs / Open site: the drawer with each role's deliverables, or the finished product. */
  onOutputs?: (target: { role: string; tab?: 'site' | null }) => void
  /** Clean up sessions: delete the Kiro Crew sessions earlier runs opened (none while a run is going). */
  onHide?: (run: string) => void
  onCleanup?: () => void
  /** Replay: play a finished run again from its record; while it plays the write actions are hidden. */
  onReplay?: () => void
  replaying?: boolean
  /** inside the app: the app bar carries its name and Projection */
  inApp?: boolean
  /** this run's Delivery detail (its name and Issue open it) */
  onItem?: (e: { run: string }) => void
}

/** What the PR says on the board: Waiting to merge until a person signs the run off, then merged into main here (or signed only, imported). */
export const PR_STATE: Record<string, string> = { open: '等待合併', merged: '已合併', signed: '已簽核' }

export function TopBar({ board, run, projection, follow, startOpen, onSelect, onProjection, onFollow, onStart, onStop, onOutputs, onRetry, onFolder, onCleanup, onHide, onReplay, inApp = false, onItem, replaying = false, folderOpen = false }: TopBarProps) {
  const failed = run ? run.roles.filter((l) => l.status === 'failed') : []
  const meta = run ? runMeta(run.status) : null
  const runs = board?.runs ?? []
  return (
    <header className="kt-top">
      <div className="kt-title">
        {!inApp && <h1>Agent R&amp;D Team</h1>}
        {run && meta && (
          <>
            {onItem ? (
              <button type="button" className="kt-run-title kt-run-link" onClick={() => onItem({ run: run.id })} title={`交付詳情：週期、時間分配、成本、品質、價值流（${run.requirement || run.title})`}>
                {run.delivery?.name || run.title}
              </button>
            ) : (
              <span className="kt-run-title" title={run.requirement || run.title}>{run.delivery?.name || run.title}</span>
            )}
            {run.issue && (onItem ? (
              <button type="button" className="kt-pill tone-info kt-mono kt-pill-btn" data-testid="kt-issue" onClick={() => onItem({ run: run.id })} title={`Issue ${run.issue.id} · ${issueKind(run.issue.kind)} · 提出者 ${deliveryLabel(run.issue.reporter)} · 交付詳情`}>
                {run.issue.id}
              </button>
            ) : (
              <span className="kt-pill tone-info kt-mono" data-testid="kt-issue" title={`Issue ${run.issue.id} · ${issueKind(run.issue.kind)} · 提出者 ${deliveryLabel(run.issue.reporter)}`}>
                {run.issue.id}
              </span>
            ))}
            <span className={`kt-pill tone-${meta.tone}${meta.active ? ' is-live' : ''}`} data-testid="kt-run-status">
              <i aria-hidden="true">{meta.active ? '●' : run.status === 'done' ? '✔' : run.status === 'failed' ? '✕' : '■'}</i>
              {meta.label}
            </span>
            {run.imported && (
              <span className="kt-pill tone-info" title={`此輪執行在「${run.imported.from}」上完成。已匯入供查看與重播，程式碼和工作階段仍留在原本那台 Mac。`}>
                已匯入 · {run.imported.from}
              </span>
            )}
            {!projection && run.pr ? (
              <span className="kt-run-meta kt-mono" data-testid="kt-pr" title={`${run.pr.files} 個檔案 · +${run.pr.added} −${run.pr.removed} · 檢查 ${run.pr.checks}${run.pr.review ? ` · ${run.pr.review}` : ''}`}>
                PR #{run.pr.number} · {run.pr.head} → {run.pr.base} · {PR_STATE[run.pr.state]}
              </span>
            ) : (
              !projection && !run.imported && (
                <span className="kt-run-meta kt-mono" title={run.repo}>
                  {run.branch} ← {run.base}
                </span>
              )
            )}
          </>
        )}
      </div>
      <div className="kt-actions">
        {!projection && runs.length > 1 && run && (
          <select className="kt-select" aria-label="選擇執行項目" value={run.id} onChange={(e) => onSelect(e.target.value)}>
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name || r.title}{r.issue ? ` (${r.issue})` : ''} · {r.imported ? '已匯入 · ' : ''}{runMeta(r.status).label} · 測試 {r.tests.passed}/{r.tests.total}
              </option>
            ))}
          </select>
        )}
        {!projection && !replaying && run && onHide && !isRunActive(run.status) && (
          <button type="button" className="kt-btn kt-btn-icon" onClick={() => onHide(run.id)} title="從清單移除此輪執行。記錄和程式碼會保留在這台 Mac。" aria-label="從清單移除此輪執行">
            🗑
          </button>
        )}
        {run && onReplay && !replaying && !isRunActive(run.status) && run.events.length > 0 && (
          <button type="button" className="kt-btn" onClick={onReplay} title="依記錄重播此輪執行，查看各角色的工作、退回記錄與測試結果。不會呼叫代理或扣除點數。">
            ▶ 重播
          </button>
        )}
        {!projection && !replaying && board && (board.runs.length > 0 || run) && (
          <button type="button" className="kt-btn is-primary" aria-expanded={startOpen} onClick={onStart}>
            新需求
          </button>
        )}
        {!projection && !replaying && run && isRunActive(run.status) && (
          <button type="button" className="kt-btn is-danger" onClick={onStop}>
            停止
          </button>
        )}
        {!projection && !replaying && onCleanup && board && board.runs.length > 0 && !board.runs.some((r) => isRunActive(r.status)) && (
          <button type="button" className="kt-btn" onClick={onCleanup} title="從 Kiro Crew 側邊欄清除已完成的工作階段。記錄、程式碼及已簽核項目的工作階段會保留，以便重播。">
            清理已完成的工作階段
          </button>
        )}
        {!projection && !replaying && !run?.imported && onRetry && failed.length > 0 && (
          <button type="button" className="kt-btn is-danger is-solid" onClick={onRetry} title={`讓失敗的角色再試一輪： ${failed.map((l) => l.title).join(', ')}`}>
            ↻ 重試 {failed.length} 個失敗角色
          </button>
        )}
        {!projection && run && !run.imported && onFolder && (
          <button type="button" className="kt-btn" aria-expanded={folderOpen} onClick={onFolder} title="查看專案所在的資料夾，並用 Finder 或 Kiro 開啟。">
            📁 資料夾
          </button>
        )}
        {run && onOutputs && run.roles.length > 0 && (
          <button type="button" className="kt-btn" onClick={() => onOutputs({ role: run.roles[0].key })} title="逐步查看每個角色的成果，包括文件、程式碼、回覆與操作記錄。">
            產出
          </button>
        )}
        {run && onOutputs && !run.imported && !isRunActive(run.status) && run.base && run.tests.total > 0 && (
          <button type="button" className="kt-btn" onClick={() => onOutputs({ role: 'run', tab: 'site' })} title="在這台裝置執行並預覽團隊建置的網站。">
            開啟網站
          </button>
        )}
        {run && (
          <button type="button" className="kt-btn" aria-pressed={follow} onClick={onFollow} title="自動捲動並放大最活躍的泳道。">
            跟隨
          </button>
        )}
        {run && onProjection && (
          <button type="button" className={`kt-btn${projection ? ' is-on' : ''}`} onClick={onProjection} title={projection ? '退出投影模式（Esc）' : '全螢幕、大字顯示，並隱藏操作按鈕'}>
            {projection ? '退出投影模式' : '投影模式'}
          </button>
        )}
      </div>
    </header>
  )
}

// ---------------------------------------------------------------------------------------------
// the counters
// ---------------------------------------------------------------------------------------------

const hue = (i: number) => (i * 47 + 200) % 360

export function Kpis({ run, reducedMotion, onRole }: { run: RunDetail; reducedMotion: boolean; onRole?: (key: string) => void }) {
  return (
    <div className="kt-kpis" role="group" aria-label="指標">
      <TestsKpi tests={run.tests} reducedMotion={reducedMotion} />
      {phased(run) ? <GatesKpi run={run} /> : <ParallelKpi run={run} reducedMotion={reducedMotion} />}
      <RolesKpi run={run} onRole={onRole} />
      <UsedKpi run={run} />
      <CreditsKpi credits={run.credits} reducedMotion={reducedMotion} />
    </div>
  )
}

function TestsKpi({ tests, reducedMotion }: { tests: TestWall; reducedMotion: boolean }) {
  const shown = Math.round(useTween(tests.passed, 900, reducedMotion))
  const pop = useChangeCount(tests.passed)
  const now = useServerNow()
  const green = tests.total > 0 && tests.failed === 0
  const cells = groupByAc(tests.cases).flatMap((g) => g.cases)
  return (
    <div className={`kt-kpi kt-kpi-tests${green ? ' is-green' : ''}`}>
      <div className="kt-kpi-label">通過的測試</div>
      <div className="kt-kpi-value" data-testid="kt-tests-counter" aria-label={`通過的測試 ${tests.passed}/${tests.total}`}>
        <span className={`kt-kpi-big${pop ? ' is-pop' : ''}`} key={pop}>
          {shown}
        </span>
        <span className="kt-kpi-of">/{tests.total}</span>
      </div>
      <div className="kt-segs" aria-hidden="true">
        {cells.map((c) => (
          <i key={c.id} className={`is-${c.status}`} title={c.name} />
        ))}
      </div>
      <div className="kt-kpi-note">
        {tests.total ? (green ? <b className="tone-ok">全部通過</b> : <b className="tone-bad">{tests.failed} 項失敗</b>) : '尚無測試'}
        {tests.at ? ` · 執行於 ${fmtAgo(now - tests.at)}` : ''}
      </div>
    </div>
  )
}

/** A team laid out by AI-DLC phase (team-aidlc.json): the board leads with the gates, not the time saved. */
const phased = (run: RunDetail) => run.roles.length > 0 && run.roles.every((l) => !!l.phase)

/** What this run's gates caught: the same checks first and now, and every round a gate sent work back. */
function GatesKpi({ run }: { run: RunDetail }) {
  const first = run.tests.history[0]
  const kinds = run.roles.flatMap((l) => l.kinds)
  const testBacks = kinds.filter((k) => k === 'fix').length
  const reviewBacks = run.review_rounds
  // a person's decisions at gates: each approval, and each time a person sent work back
  const people = run.roles.filter((l) => l.gate === 'approved').length + run.events.filter((e) => e.kind === 'bounce' && e.from === 'person').length
  return (
    <div className="kt-kpi kt-kpi-gates">
      <div className="kt-kpi-label">關卡記錄 · 依限制調整的輪次</div>
      <div className="kt-kpi-value" data-testid="kt-gates">
        {first ? (
          <span className="kt-gates-score">
            <span className="kt-kpi-mid">{first.passed}/{first.passed + first.failed}</span>
            <span className="kt-gates-arrow">→</span>
            <span className="kt-kpi-big">{run.tests.passed}</span>
            <span className="kt-kpi-of">/{run.tests.total}</span>
          </span>
        ) : (
          <span className="kt-kpi-mid">尚未執行檢查</span>
        )}
      </div>
      <div className="kt-gates-rows">
        <span className={testBacks ? 'is-hit' : ''}>檢查未過退回 <b>{testBacks}</b>×</span>
        <span className={reviewBacks ? 'is-hit' : ''}>審查退回 <b>{reviewBacks}</b> 輪</span>
        <span className={people ? 'is-hit' : ''}>人工決策 <b>{people}</b>×</span>
      </div>
    </div>
  )
}

/** The three layers this run stands on: Kiro Crew runs it, AI-DLC lends the experts, the company brings its rules. */
function UsedKpi({ run }: { run: RunDetail }) {
  const used = new Set(
    run.roles.filter((l) => l.status !== 'skipped').flatMap((l) => l.aidlc_agent.split(',').map((s) => s.trim()).filter(Boolean)),
  ) // the team's: the graph's roster shows which of them are already called
  const company = run.tests.cases.filter((c) => c.file.startsWith('tests/enterprise/')).length
  const written = run.tests.cases.length - company
  const agents = run.roles.filter((l) => l.attempt > 0 && l.status !== 'waiting' && l.status !== 'skipped').length
  return (
    <div className="kt-kpi kt-kpi-used">
      <div className="kt-kpi-label">本輪使用的資源</div>
      <div className="kt-used-row">
        <b>Kiro Crew</b> 平台 · 工作階段 ×{agents} · 核准 · 稽核
      </div>
      <div className="kt-used-row">
        <b>AI-DLC</b> 位專家 {AIDLC_AGENTS.filter((a) => used.has(a.key)).length}/14
        {used.size > AIDLC_AGENTS.filter((a) => used.has(a.key)).length ? ` + 自訂 ${used.size - AIDLC_AGENTS.filter((a) => used.has(a.key)).length}` : ''}
        <span className="kt-used-dots" aria-hidden="true">
          {AIDLC_AGENTS.map((a) => (
            <i key={a.key} className={used.has(a.key) ? 'is-on' : ''} title={`${a.name}${used.has(a.key) ? '：本輪有使用' : '：本輪未使用'}`} />
          ))}
        </span>
      </div>
      <div className="kt-used-row">
        <b>公司規範</b> {run.standards.length ? `${run.standards.filter((s) => s.kind === 'standard').length} 項適用 · ` : ''}公司檢查 {company} · 團隊撰寫 {written}
      </div>
    </div>
  )
}

function ParallelKpi({ run, reducedMotion }: { run: RunDetail; reducedMotion: boolean }) {
  const since = useSinceSnapshot()
  const wall = run.wall_s + (isRunActive(run.status) ? since : 0)
  const { saved_s, speedup } = saving({ wall_s: wall, serial_s: run.serial_s })
  const minutes = Math.round(useTween(saved_s / 60, 900, reducedMotion))
  const max = Math.max(wall, run.serial_s, 1)
  const segs = run.roles.filter((l) => l.active_s > 0)
  const segTotal = segs.reduce((a, l) => a + l.active_s, 0) || 1
  return (
    <div className="kt-kpi kt-kpi-par">
      <div className="kt-kpi-label">平行作業省下的時間 · 實際時間與單一代理依序作業的估算</div>
      <div className="kt-kpi-value" data-testid="kt-saving">
        {saved_s >= 60 ? (
          <span className="kt-saving">
            平行作業節省 <span className="kt-kpi-big">{minutes}</span> 分鐘
          </span>
        ) : (
          <span className="kt-kpi-mid">目前尚未省時</span>
        )}
        {speedup !== null && speedup > 1.05 && <span className="kt-speedup" title="依序作業的估算時間 ÷ 實際經過時間">×{speedup.toFixed(1)}</span>}
      </div>
      <div className="kt-bars">
        <div className="kt-bar-row">
          <span className="kt-bar-name">實際經過時間</span>
          <span className="kt-bar" title={`實際時間 ${fmtClock(wall)}`}>
            <i className="kt-bar-wall" style={{ width: `${(wall / max) * 100}%` }} />
          </span>
          <span className="kt-bar-val kt-mono">{fmtClock(wall)}</span>
        </div>
        <div className="kt-bar-row">
          <span className="kt-bar-name">依序作業估算</span>
          <span className="kt-bar is-segs" title={`將各角色的工時加總： ${fmtClock(run.serial_s)} (${fmtSpan(run.serial_s)})`}>
            {segs.map((l, i) => (
              <i key={l.key} className="kt-bar-seg" style={{ width: `${(l.active_s / segTotal) * (run.serial_s / max) * 100}%`, '--h': hue(i) } as CSSProperties} title={`${l.title} ${fmtClock(l.active_s)}`} />
            ))}
          </span>
          <span className="kt-bar-val kt-mono">{fmtClock(run.serial_s)}</span>
        </div>
      </div>
    </div>
  )
}

function RolesKpi({ run, onRole }: { run: RunDetail; onRole?: (key: string) => void }) {
  const done = run.roles.filter((l) => FINISHED.has(l.status)).length
  const working = run.roles.filter((l) => WORKING.has(l.status)).length
  const stuck = run.roles.filter((l) => LIVE.has(l.status) && !WORKING.has(l.status)).length
  const unmerged = run.roles.filter((l) => l.status === 'done' && l.writable.length > 0).length
  return (
    <div className="kt-kpi kt-kpi-roles">
      <div className="kt-kpi-label">已完成的角色</div>
      <div className="kt-kpi-value" data-testid="kt-roles-counter">
        <span className="kt-kpi-big">{done}</span>
        <span className="kt-kpi-of">/{run.roles.length}</span>
      </div>
      <div className="kt-role-dots">
        {run.roles.map((l) => (
          <button
            key={l.key}
            type="button"
            className={`kt-role-dot tone-${laneMeta(l).tone}${WORKING.has(l.status) ? ' is-working' : ''}`}
            title={`${l.title}: ${laneMeta(l).label} （按一下只顯示此角色）`}
            aria-label={`${l.title}: ${laneMeta(l).label}`}
            onClick={() => onRole?.(l.key)}
          >
            <RoleIcon role={l.icon || l.key} size={16} />
          </button>
        ))}
      </div>
      <div className="kt-kpi-note">
        {working ? <b className="tone-run">執行中 {working}</b> : '目前無角色執行中'}
        {stuck ? <b className="tone-warn"> · {stuck} 個角色停滯或等待你的處理</b> : null}
        {unmerged ? ` · ${unmerged} 等待合併` : ''}
      </div>
    </div>
  )
}

function CreditsKpi({ credits, reducedMotion }: { credits: number | null; reducedMotion: boolean }) {
  const shown = useTween(credits ?? 0, 900, reducedMotion)
  return (
    <div className="kt-kpi kt-kpi-credits">
      <div className="kt-kpi-label">點數</div>
      <div className="kt-kpi-value">
        <span className="kt-kpi-big">{credits === null ? '—' : fmtCredits(shown)}</span>
      </div>
      <div className="kt-kpi-note">{credits === null ? 'Kiro Crew 尚未回報' : '這次執行的總用量'}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// start and stop
// ---------------------------------------------------------------------------------------------

export interface StartOptions {
  source?: string
  team?: string
  /** The model of the whole run (every role, one the team file gives its own model included); none: the team's own. */
  model?: string
}
export type StartFn = (requirement: string, opts?: StartOptions) => Promise<void>

/** A one-sentence requirement for tests and the preview page. */
export const DEMO_REQUIREMENT = '為山野咖啡建立 MVP 網路商店。顧客可依分類瀏覽商品、查看詳情、加入購物車並下單。'
export type PreviewFn = (requirement: string) => Promise<RoutePick>
/** The models Kiro Crew offers for the start form (an empty list when it cannot say). */
export type ModelsFn = () => Promise<ModelChoice[]>

/** One model in the model list: its name and Kiro's credit rate. */
export function modelLabel(m: ModelChoice): string {
  return m.rate != null ? `${m.name} · ${m.rate}倍點數` : m.name
}

/** Ready-made requirements at the example company Larkspur Outfitters (fictitious): one fills the requirement box. */
export const SCENARIOS: ReadonlyArray<{ label: string; hint: string; text: string }> = [
  { label: '黑色星期五 · 全店促銷', hint: 'Larkspur Outfitters 網路商店。從活動範本開始，由人員核准上線。', text: '黑色星期五（Black Friday）促銷：20 件商品打折，並提供滿額折抵。活動頁（campaign page）顯示倒數、參考價（reference price）與實際售價。營運人員可在後台設定活動並一鍵上線。' },
]

const TEAM_CHOICES: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'auto', label: '依需求自動選擇團隊（建議）' },
  { value: 'team-promo.json', label: 'Larkspur Outfitters · 黑色星期五促銷' },
  { value: 'team-aidlc.json', label: 'AI-DLC 專家團隊（13 個角色，適用各類新需求）' },
  { value: 'team-bugfix.json', label: '修正錯誤 · 雙人小組（須提供專案資料夾）' },
]

/** Team selection preview: the team the orchestrator picks for the requirement, the official AI-DLC scope it follows, and which of
 * the 14 official experts it calls (the others greyed). */
export function TeamPick({ pick }: { pick: RoutePick | null }) {
  if (!pick?.team) {
    return (
      <p className="kt-pick is-empty" data-testid="kt-pick">
        正在依照需求中的關鍵字選擇團隊…
      </p>
    )
  }
  const t = pick.team
  const used = new Set(t.agents.flatMap((a) => a.split(',').map((x) => x.trim())))
  const experts = expertsOf(t.roles)
  const absent = t.roles.filter((r) => r.on_crew === false)
  const kb = pick.knowledge
  const phases = PHASES.map((ph) => ({ ...ph, roles: t.roles.filter((r) => r.phase === ph.key) })).filter((ph) => ph.roles.length)
  return (
    <section className="kt-pick" aria-label="團隊選擇預覽" data-testid="kt-pick">
      <p className="kt-pick-team" title={pick.matched.length ? `依照需求中的「${pick.matched.join('", "')}」選擇` : '沒有符合的關鍵字，使用預設流程'}>
        <b>{t.name}</b> · {t.people?.length ? `${t.roles.length} ／ ${t.people.length} 位成員入選` : `${t.roles.length} 位成員`} · {pick.why}
      </p>
      <ol className="kt-pick-phases" aria-label="依 AI-DLC 階段">
        {phases.map((ph) => (
          <li key={ph.key}>
            <span className="kt-pick-phase">
              {ph.n} {ph.title}
            </span>
            {ph.roles.map((r) => (
              <span key={r.key} className={`kt-pick-role${r.on_crew === false ? ' is-absent' : ''}`} title={`${r.stage}${r.member ? ` · Crew 成員 ${r.member}` : ''}`}>
                <RoleIcon role={r.icon || r.key} size={16} />
                <span>
                  {r.title} 代理
                  {r.gate ? <em> · 人工審核</em> : null}
                  {r.assignment && <small>{r.assignment}</small>}
                </span>
              </span>
            ))}
          </li>
        ))}
      </ol>
      {t.official_stages ? (
        <p className="kt-dim">
          涵蓋 {t.stages.length} 個 AI-DLC {t.scope} 階段： {t.stages.join(', ')}
          {t.extra_stages.length > 0 && `，另含 ${t.extra_stages.join(', ')} (${t.extra_note})`}
        </p>
      ) : null}
      <div className="kt-pick-roster" aria-label="14 位 AI-DLC 官方專家及公司自訂成員">
        {experts.map((a) => (
          <span key={a.key} className={`kt-pick-agent${used.has(a.key) ? ' is-used' : ''}${a.custom ? ' is-custom' : ''}`} title={used.has(a.key) ? '本輪會分派任務' : '本輪不會分派任務'}>
            {a.name}
          </span>
        ))}
      </div>
      {absent.some((r) => r.optional) && (
        <p className="kt-warn" data-testid="kt-pick-unhired">
          <span title="選用角色。若交付需求時尚未加入 Crew Agents，這次執行會略過該角色，並保留範本內原有的內容。">
            {absent.filter((r) => r.optional).map((r) => r.title).join(', ')} 尚未加入 Crew，本輪不參與（請先將 {absent.filter((r) => r.optional).map((r) => r.member).join(', ')} 加入 Crew Agents，再將需求交給團隊）
          </span>
        </p>
      )}
      {absent.some((r) => !r.optional) && (
        <p className="kt-warn">
          <span title="輪到該角色時會暫停，新增成員後會自動繼續。">{absent.filter((r) => !r.optional).map((r) => r.title).join(', ')} 尚未加入團隊（請將 {absent.filter((r) => !r.optional).map((r) => r.member).join(', ')} 加入 Crew Agents。若未新增，輪到該角色時會暫停等待）</span>
        </p>
      )}
      {pick.standards && pick.standards.length > 0 && (
        <div className="kt-pick-std" aria-label="適用的公司規範">
          <b>適用規範：</b>
          {pick.standards.map((s) => (
            <span key={s.id} className={`kt-pick-agent is-used is-${s.kind}`} title={`${s.owner ? `${s.owner} · ` : ''}${s.why}`}>
              {s.kind === 'data' ? '資料：' : ''}{s.title}
            </span>
          ))}
        </div>
      )}
      {kb && (
        <p className={kb.present === false ? 'kt-warn' : 'kt-dim'}>
          知識庫「{kb.name}」： {kb.present === false ? `尚未連結，請將 ${kb.path || 'knowledge/larkspur'} 加入 Crew 側邊欄的 Knowledge base → Sources` : kb.present === null ? '讀取中' : `${kb.items ?? 0} 份文件${kb.status === 'synced' ? ' · 已同步' : ' · 建立索引中'}`}
        </p>
      )}
      {t.source && <p className="kt-dim">程式碼儲存庫： {t.source}</p>}
      {t.needs_source && !t.source && <p className="kt-warn">此團隊在既有專案上工作。請在下方輸入專案的程式碼資料夾。</p>}
    </section>
  )
}

/** How often the open form asks again who the team would be: a member added in Crew meanwhile (the service reads Crew's
 * members every 5 s) shows up in the preview without retyping the requirement. */
export const PREVIEW_REFRESH_MS = 5000

export function StartForm({ onStart, onCancel, preview, models, refreshMs = PREVIEW_REFRESH_MS }: { onStart: StartFn; onCancel?: () => void; preview?: PreviewFn; models?: ModelsFn; refreshMs?: number }) {
  const [text, setText] = useState(SCENARIOS[0].text)
  const [source, setSource] = useState('')
  const [team, setTeam] = useState('auto')
  const [model, setModel] = useState('') // '': the team file's models
  const [choices, setChoices] = useState<ModelChoice[]>([])
  useEffect(() => {
    if (!models) return
    let alive = true
    models()
      .then((m) => alive && setChoices(m))
      .catch(() => alive && setChoices([]))
    return () => {
      alive = false
    }
  }, [models])
  const [pick, setPick] = useState<RoutePick | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!preview || team !== 'auto') return
    const t = setInterval(() => setTick((n) => n + 1), refreshMs)
    return () => clearInterval(t)
  }, [preview, team, refreshMs])
  useEffect(() => {
    if (!preview || team !== 'auto') return
    let alive = true
    const t = setTimeout(() => {
      preview(text)
        .then((p) => alive && setPick(p))
        .catch(() => alive && setPick(null))
    }, 250)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [preview, team, text, tick])
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setErr('')
    try {
      const src = source.trim()
      const t = team === 'team.json' ? undefined : team // the app's default team file needs no name
      await onStart(text.trim(), { ...(src ? { source: src } : {}), ...(t ? { team: t } : {}), ...(model ? { model } : {}) })
    } catch (x) {
      setErr(errorText(x))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="kt-start" onSubmit={submit} aria-label="將需求交給代理團隊">
      <div className="kt-scenarios" role="group" aria-label="需求範例">
        {SCENARIOS.map((s) => (
          <button key={s.label} type="button" className={`kt-scenario${text === s.text ? ' is-on' : ''}`} onClick={() => setText(s.text)} title={s.hint}>
            <b>{s.label}</b>
            <small>{s.hint}</small>
          </button>
        ))}
      </div>
      <label htmlFor="kt-req">提供給代理團隊的需求</label>
      <p className="kt-dim kt-req-hint">一句話即可。系統會依需求選擇團隊，再由該團隊擬定範圍、驗收條件與分工。經你核准後才會繼續。</p>
      <textarea id="kt-req" value={text} rows={3} onChange={(e) => setText(e.target.value)} placeholder={SCENARIOS[0].text} />
      {preview && team === 'auto' && <TeamPick pick={pick} />}
      {choices.length > 0 && (
        <label className="kt-start-field kt-start-model">
          <span>模型（本輪的所有角色共用）</span>
          <select value={model} onChange={(e) => setModel(e.target.value)} title={choices.find((c) => c.id === model)?.description || '使用團隊檔指定的模型'}>
            <option value="">團隊預設</option>
            {choices.map((c) => (
              <option key={c.id} value={c.id} title={c.description}>
                {modelLabel(c)}
              </option>
            ))}
          </select>
          {model && choices.find((c) => c.id === model)?.description && <small className="kt-dim">{choices.find((c) => c.id === model)?.description}</small>}
        </label>
      )}
      <details className="kt-start-more" open={team !== 'auto' || !!source}>
      <summary>進階選項</summary>
      <div className="kt-start-row">
        <label className="kt-start-field">
          <span>既有專案的程式碼資料夾。修正錯誤或接手既有產品時使用，開新專案時留空。</span>
          <input type="text" value={source} onChange={(e) => setSource(e.target.value)} placeholder="資料夾的絕對路徑，例如 /Users/you/workplace/agent-rd-team/runs/r1009abcd/wt/_run" />
        </label>
        <label className="kt-start-field is-narrow">
          <span>團隊</span>
          <select value={team} onChange={(e) => setTeam(e.target.value)}>
            {TEAM_CHOICES.filter((c) => preview || c.value !== 'auto').map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      </details>
      <div className="kt-start-actions">
        <button type="submit" className="kt-btn is-primary" disabled={busy}>
          {busy ? '正在交給團隊…' : '交給團隊'}
        </button>
        {onCancel && (
          <button type="button" className="kt-btn" onClick={onCancel}>
            取消
          </button>
        )}
        <span className="kt-dim">依 AI-DLC 流程執行。你先核准需求與分工，交付前還須通過公司檢查與獨立審查。</span>
      </div>
      {err && (
        <p className="kt-error" role="alert">
          {err}
        </p>
      )}
    </form>
  )
}

export function StopConfirm({ run, onConfirm, onCancel }: { run: RunDetail; onConfirm: () => Promise<void>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const live = run.roles.filter((l) => LIVE.has(l.status) || l.status === 'queued').length
  const confirm = async () => {
    setBusy(true)
    setErr('')
    try {
      await onConfirm()
    } catch (x) {
      setErr(errorText(x))
      setBusy(false)
    }
  }
  return (
    <div className="kt-confirm" role="alertdialog" aria-labelledby="kt-stop-title" aria-describedby="kt-stop-desc">
      <strong id="kt-stop-title">停止「{run.title}」？</strong>
      <span id="kt-stop-desc">{live ? `${live} 個執行中或排程中的代理將停止，尚未開始的角色也不會收到任務。` : '尚未開始的角色不會收到任務。'}</span>
      <span className="kt-confirm-actions">
        <button type="button" className="kt-btn is-danger is-solid" onClick={confirm} disabled={busy}>
          {busy ? '停止中…' : '確認停止'}
        </button>
        <button type="button" className="kt-btn" onClick={onCancel} autoFocus>
          取消
        </button>
      </span>
      {err && (
        <p className="kt-error" role="alert">
          {err}
        </p>
      )}
    </div>
  )
}

/** Delivery tag as the person confirms them at the gate of the role that proposed them (they count on the CTO view). */
export type DeliveryPick = Pick<Delivery, 'name' | 'kind' | 'size' | 'line'>

const DELIVERY_KINDS: Delivery['kind'][] = ['New app', 'New feature', 'Fix']
const DELIVERY_SIZES: Delivery['size'][] = ['Small', 'Medium', 'Large']
const DELIVERY_LINES: Delivery['line'][] = ['E-commerce', 'Mobile app', 'CRM', 'Supply chain', 'Internal systems']

/** A person at a gate, inside the page (the desktop app has no window.prompt): approve with an optional note for
 * everyone after it, or send it back with what to change. *skips*: the optional members the proposal leaves out (they
 * sit the run out once approved). *overrule*: a review that still says "changes needed" with its rounds used up: approving it is
 * overruling the review (a reason is required), sending it back is one more round as the review says. */
/** The person's choice for each question of a gate, by question id (sent with Approve). */
export type GateAnswers = Record<string, { choice: string; text: string; choices?: string[] }>
/** Risk stopped, sent with Send back: what the send-back keeps from going live, the amount in USD (or none). */
export type GateRisk = { what: string; amount: number | null }

/** A gate: Approve (with an answer for each question the role put to the person), Discuss (it answers; the gate stays open),
 * or Send back. What was said in a discussion so far is shown in all three; at a writing role's gate, the stage's documents too. */
export function GateDialog({ label, who = '', decision, preset, presetRisk, split, skips, report, onReport, overrule = false, delivery, questions = [], talk = [], outputs = [], onConfirm, onCancel }: {
  label: string; who?: string; decision: GateDecision; preset?: string; presetRisk?: GateRisk | null; split?: { key: string; title: string; icon: string; assignment: string }[]
  skips?: { key: string; title: string; why: string }[]; report?: string; onReport?: () => void; overrule?: boolean; delivery?: Delivery
  questions?: GateQuestion[]; talk?: TalkLine[]; outputs?: { key: string; title: string; icon: string; onOpen: () => void }[]
  onConfirm: (note: string, delivery?: DeliveryPick, answers?: GateAnswers, risk?: GateRisk) => Promise<void>; onCancel: () => void
}) {
  const [note, setNote] = useState('')
  const [risk, setRisk] = useState({ what: '', k: '' }) // Send back: what it keeps from going live, the amount in thousands of USD
  const [pick, setPick] = useState<DeliveryPick | null>(delivery ? { name: delivery.name, kind: delivery.kind, size: delivery.size, line: delivery.line } : null)
  const [answers, setAnswers] = useState<GateAnswers>(() => Object.fromEntries(questions.map((q) => [q.id, q.multi ? { choice: '', text: '', choices: [] } : { choice: q.recommend || q.options[0]?.key || '', text: '' }])))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const approve = decision === 'approve'
  const discuss = decision === 'discuss'
  const asking = approve && questions.length > 0
  const back = !approve && !discuss
  const riskOut = (): GateRisk | undefined => {
    const what = risk.what.trim(), k = Number(risk.k)
    return back && (what || k > 0) ? { what, amount: k > 0 ? Math.round(k * 1e3) : null } : undefined
  }
  const answer = (id: string, a: Partial<{ choice: string; text: string }>) => setAnswers((x) => ({ ...x, [id]: { ...x[id], ...a } }))
  const tick = (id: string, key: string) =>
    setAnswers((x) => {
      const now = x[id]?.choices ?? []
      return { ...x, [id]: { ...x[id], choice: '', text: '', choices: now.includes(key) ? now.filter((k) => k !== key) : [...now, key] } }
    })
  const confirm = async () => {
    if (overrule && approve && !note.trim()) {
      setErr('審查仍要求修改。如要推翻審查結果，請填寫理由。')
      return
    }
    if (discuss && !note.trim()) {
      setErr('請輸入想詢問或討論的內容')
      return
    }
    if (!approve && !discuss && !overrule && !note.trim()) {
      setErr('退回時請說明要改什麼')
      return
    }
    const blank = asking ? questions.find((q) => !q.multi && answers[q.id]?.choice === 'other' && !answers[q.id].text.trim()) : undefined
    if (blank) {
      setErr(`決策 ${blank.id} 已選「其他」，請填寫你的決定`)
      return
    }
    setBusy(true)
    setErr('')
    try {
      const r = riskOut()
      await (asking ? onConfirm(note.trim(), pick ?? undefined, answers) : approve && pick ? onConfirm(note.trim(), pick) : r ? onConfirm(note.trim(), undefined, undefined, r) : onConfirm(note.trim()))
    } catch (x) {
      setErr(errorText(x))
      setBusy(false)
    }
  }
  const title = discuss ? `討論 ${label}` : overrule ? (approve ? `仍要核准 ${label}` : `退回 ${label} 再做一輪`) : approve ? `核准 ${label}` : `退回 ${label}`
  const lead = discuss
    ? `請輸入想詢問或討論的內容。 ${who || '該角色'} 會回覆，並在需要時更新自己的文件。關卡會保持開啟，討論完畢後可核准或退回。`
    : overrule ? (approve ? '審查仍要求修改，且已用完退回次數。如果核准，就會推翻審查結論並部署。請填寫理由，理由會列入簽核單。' : '依審查意見再做一輪。如果你沒有指定退回對象，系統會交給審查點名的成員，並一併轉交你的意見。若意見有衝突，以你的為準。完成修改後會再審查，然後回到這道關卡。')
      : report !== undefined ? (approve ? '核准後就會部署。你的意見會列入簽核單。' : '請說明退回給誰，以及要改什麼（例如 "Send back: Frontend #2"）。完成修改後會再審查，然後回到這道關卡。')
        : approve ? (asking ? '核准後，系統會依這份分工展開下一階段。請選擇每題的答案（預設為建議答案）。之後的每個代理都會收到你的決定及意見。' : '核准後，系統會依這份分工展開下一階段。你可在此留下意見，之後的每個代理都會收到。')
          : '請說明要改什麼。代理會依你的意見修改，再交由你核准。'
  return (
    <div className={`kt-confirm kt-gate-dialog${approve ? ' is-approve' : ''}${discuss ? ' is-discuss' : ''}`} role="dialog" aria-labelledby="kt-gate-title" data-testid="kt-gate-dialog">
      <strong id="kt-gate-title">{title}</strong>
      <span>{lead}</span>
      {outputs.length > 0 && (
        <p className="kt-gate-docs" data-testid="kt-gate-docs">
          <span className="kt-dim">這個階段的產出：</span>
          {outputs.map((o) => (
            <button key={o.key} type="button" className="kt-chip-link" onClick={o.onOpen}>
              <RoleIcon role={o.icon || o.key} size={13} /> {o.title} ↗
            </button>
          ))}
        </p>
      )}
      {asking && (
        <div className="kt-gate-questions" data-testid="kt-gate-questions">
          {questions.map((q) => {
            const a = answers[q.id] ?? { choice: '', text: '' }
            const differs = !!q.recommend && a.choice !== q.recommend
            if (q.multi) {
              const ticked = a.choices ?? []
              return (
                <fieldset key={q.id} className="kt-gate-q" aria-label={`決策 ${q.id}`}>
                  <legend>
                    <b>決策 {q.id}</b> {q.q}
                  </legend>
                  {q.options.map((o) => (
                    <label key={o.key} className={ticked.includes(o.key) ? 'is-picked' : undefined}>
                      <input type="checkbox" name={`q-${q.id}`} checked={ticked.includes(o.key)} onChange={() => tick(q.id, o.key)} />
                      <span>
                        {o.key}. {o.text}
                      </span>
                    </label>
                  ))}
                  <span className="kt-dim">
                    {ticked.length ? `${ticked.length} 項已選` : '未勾選就不會記錄'}
                    {q.why && `; ${q.why}`}
                  </span>
                </fieldset>
              )
            }
            return (
              <fieldset key={q.id} className="kt-gate-q" aria-label={`決策 ${q.id}`}>
                <legend>
                  <b>決策 {q.id}</b> {q.q}
                </legend>
                {q.options.map((o) => (
                  <label key={o.key} className={a.choice === o.key ? 'is-picked' : undefined}>
                    <input type="radio" name={`q-${q.id}`} checked={a.choice === o.key} onChange={() => answer(q.id, { choice: o.key })} />
                    <span>
                      {o.key}. {o.text}
                      {o.key === q.recommend && <em className="kt-gate-rec">建議</em>}
                    </span>
                  </label>
                ))}
                <label className={a.choice === 'other' ? 'is-picked' : undefined}>
                  <input type="radio" name={`q-${q.id}`} checked={a.choice === 'other'} onChange={() => answer(q.id, { choice: 'other' })} />
                  <span>其他</span>
                  {a.choice === 'other' && <input className="kt-gate-other" aria-label={`決策 ${q.id}：其他答案`} value={a.text} maxLength={300} onChange={(e) => answer(q.id, { text: e.target.value })} placeholder="寫下你的決定" />}
                </label>
                {(q.why || differs) && (
                  <span className="kt-dim">
                    {q.why && `建議理由： ${q.why}`}
                    {differs && <b className="kt-gate-differs">{q.why ? '; ' : ''}與建議不同（{q.recommend})</b>}
                  </span>
                )}
              </fieldset>
            )
          })}
        </div>
      )}
      {talk.length > 0 && (
        <ol className="kt-gate-talk" aria-label="討論記錄" data-testid="kt-gate-talk">
          {talk.map((t, i) => (
            <li key={i} className={t.who === 'person' ? 'is-person' : 'is-agent'}>
              <b>{t.who === 'person' ? '你' : who || '代理'}</b>
              <div className="kt-gate-talk-text">{t.who === 'agent' ? <MarkdownRenderer content={t.text} /> : t.text}{t.changed ? <em className="kt-dim">（已修改文件）</em> : null}</div>
            </li>
          ))}
        </ol>
      )}
      {report !== undefined && !discuss && (
        <div className="kt-gate-report">
          <b>{overrule ? '審查仍要求修改： ' : '審查結論： '}</b>
          {report || '（尚無結論）'}
          {onReport && (
            <button type="button" className="kt-btn" onClick={onReport}>
              查看完整審查報告
            </button>
          )}
        </div>
      )}
      {split && split.length > 0 && !discuss && (
        <ul className="kt-gate-split" aria-label="分工提案">
          {split.map((m) => (
            <li key={m.key}>
              <RoleIcon role={m.icon || m.key} size={14} /> <b>{m.title}</b> {m.assignment}
            </li>
          ))}
        </ul>
      )}
      {skips && skips.length > 0 && !discuss && (
        <ul className="kt-gate-split is-out" aria-label="本輪不參與的成員" data-testid="kt-gate-skips">
          {skips.map((m) => (
            <li key={m.key}>
              <RoleIcon role={m.key} size={14} /> <b>{m.title}</b> 本輪不參與： {m.why}
            </li>
          ))}
          <li className="kt-dim">核准後，這些成員和他們負責的檢查都會略過。若要保留，請退回並指名要留下誰。</li>
        </ul>
      )}
      {approve && pick && delivery && (
        <fieldset className="kt-gate-delivery" data-testid="kt-gate-delivery">
          <legend title="簽核後會在 CTO 檢視中統計這些標籤。">交付標籤{delivery.why ? `（建議：${delivery.why}）` : ''}</legend>
          <input aria-label="交付名稱" value={pick.name} maxLength={20} onChange={(e) => setPick({ ...pick, name: e.target.value })} />
          <select aria-label="類型" value={pick.kind} onChange={(e) => setPick({ ...pick, kind: e.target.value as Delivery['kind'] })}>
            {DELIVERY_KINDS.map((k) => <option key={k} value={k}>{deliveryLabel(k)}</option>)}
          </select>
          <select aria-label="規模" value={pick.size} onChange={(e) => setPick({ ...pick, size: e.target.value as Delivery['size'] })}>
            {DELIVERY_SIZES.map((k) => <option key={k} value={k}>{deliveryLabel(k)}</option>)}
          </select>
          <select aria-label="業務線" value={pick.line} onChange={(e) => setPick({ ...pick, line: e.target.value as Delivery['line'] })}>
            {DELIVERY_LINES.map((k) => <option key={k} value={k}>{deliveryLabel(k)}</option>)}
          </select>
        </fieldset>
      )}
      {back && (
        <fieldset className="kt-gate-delivery kt-gate-risk" data-testid="kt-gate-risk">
          <legend title="納入 CTO 檢視的「更穩定」，也會記在簽核單。">攔下的風險（選填）</legend>
          <input aria-label="攔下的風險" className="kt-gate-what" value={risk.what} maxLength={60} onChange={(e) => setRisk({ ...risk, what: e.target.value })} placeholder="例如：補差價退款超過核准上限" />
          <label>
            金額 <input aria-label="金額（千美元）" className="kt-gate-amount" type="number" min={0} step={0.1} value={risk.k} onChange={(e) => setRisk({ ...risk, k: e.target.value })} placeholder="選填" /> × 1,000 美元
          </label>
        </fieldset>
      )}
      <textarea className="kt-gate-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={discuss ? '例如：第 2 題為什麼建議選 B？改選 A 會有什麼影響？' : overrule && approve ? '例如：我接受風險，預留 39,000 美元補差價，活動結束後由財務審查。' : approve ? '例如：新增一條業務規則' : '例如：少了一項驗收條件'} autoFocus aria-label={discuss ? '討論' : '意見'} />
      <span className="kt-confirm-actions">
        {preset && note !== preset && !discuss && (
          <button type="button" className="kt-btn" onClick={() => { setNote(preset); if (back && presetRisk) setRisk({ what: presetRisk.what, k: presetRisk.amount != null ? String(presetRisk.amount / 1e3) : '' }) }} title={preset}>
            帶入預設意見
          </button>
        )}
        <button type="button" className={`kt-btn is-solid${approve || discuss ? ' is-primary' : ' is-danger'}`} onClick={confirm} disabled={busy}>
          {busy ? '送出中…' : discuss ? '送出' : overrule && approve ? '確認推翻審查並核准' : approve ? '確認核准' : '確認退回'}
        </button>
        <button type="button" className="kt-btn" onClick={onCancel}>
          取消
        </button>
      </span>
      {err && (
        <p className="kt-error" role="alert">
          {err}
        </p>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// the empty state
// ---------------------------------------------------------------------------------------------

/** The AI-DLC expert team (team/team-aidlc.json): the official AI-DLC domain experts, left to right by dependency; those in the same column run in parallel. */
const TEAM_INTRO: Array<{ phase: string; title: string; roles: Array<Array<{ key: string; title: string; does: string }>> }> = [
  {
    phase: '1 構想',
    title: '一句話需求 → 範圍清單',
    roles: [
      [
        { key: 'intent', title: '目的', does: '給誰用、為什麼做、如何判斷成功' },
        { key: 'feasibility', title: '限制', does: '依公司規範與商店要求檢查' },
      ],
      [{ key: 'scope', title: '範圍', does: '交由人員核准' }],
    ],
  },
  {
    phase: '2 啟動',
    title: '了解系統、定義介面、安排分工，再交由人員核准',
    roles: [
      [{ key: 'architect', title: '架構', does: '分析既有系統、介面與分工' }],
      [{ key: 'designer', title: '介面設計', does: '沿用既有樣式' }],
      [{ key: 'pm', title: '需求', does: '彙整驗收條件後交由人員核准' }],
    ],
  },
  {
    phase: '3 建置',
    title: '先寫檢查，再寫程式碼',
    roles: [
      [
        { key: 'compliance', title: '合規與安全', does: '把規範轉成檢查，先確認檢查會失敗' },
        { key: 'tester', title: '測試', does: '保護現有功能' },
      ],
      [
        { key: 'backend', title: '後端', does: '' },
        { key: 'frontend', title: '網頁', does: '' },
        { key: 'mobile', title: 'Android', does: '' },
        { key: 'ops', title: '營運', does: '' },
      ],
    ],
  },
  { phase: '✓ 審查關卡', title: '獨立、唯讀的審查，有需修改之處就退回', roles: [[{ key: 'reviewer', title: '審查', does: '最多退回兩輪，再交由人員處理' }]] },
]

export function EmptyStart({ onStart, preview, models }: { onStart: StartFn; preview?: PreviewFn; models?: ModelsFn }) {
  return (
    <section className="kt-empty" data-testid="kt-empty" aria-label="尚無執行項目">
      <div className="kt-empty-hero">
        <h2>開發成本持續下降，好產品依然稀少</h2>
        <p>
          AI 可以在幾天內把好點子做成能展示的成果。要讓整間公司用得上、能上架，還符合公司規範，才是真正的挑戰。這個代理團隊從一句話需求開始，依循 AWS AI-DLC 的構想、啟動、建置與審查關卡。系統先依需求關鍵字挑選團隊，沿用 AI-DLC 選定範圍的方式。各角色都是 AI-DLC 定義的領域專家，在 Kiro Crew 中以個別工作階段或子代理運作，只接收必要的背景資訊。統籌程式依團隊設定排程、派工、合併、執行檢查及退回工作。人員核准範圍，程式判定檢查結果，交付則須經獨立審查。
        </p>
        <p className="kt-empty-punch">產品須逐關驗收，才能順利交付。</p>
      </div>
      <ol className="kt-team-intro is-phased" aria-label="從左至右依 AI-DLC 階段排列的團隊">
        {TEAM_INTRO.map((ph) => (
          <li key={ph.phase} className="kt-intro-phase">
            <div className="kt-intro-phase-head">
              <b>{ph.phase}</b>
              <span>{ph.title}</span>
            </div>
            <div className="kt-intro-phase-body">
              {ph.roles.map((stage, i) => (
                <div key={i} className="kt-intro-stage">
                  {stage.length > 1 && <span className="kt-intro-par">平行 ×{stage.length}</span>}
                  {stage.map((r) => (
                    <div key={r.key} className="kt-intro-role">
                      <RoleIcon role={r.key} size={26} className="kt-intro-emoji" />
                      <span className="kt-intro-name">
                        <b>{r.title}</b>
                        <small className="kt-intro-agent">代理</small>
                      </span>
                      <span className="kt-intro-does">{r.does}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <StartForm onStart={onStart} preview={preview} models={models} />
    </section>
  )
}

// ---------------------------------------------------------------------------------------------
// AI-DLC's 14 official experts
// ---------------------------------------------------------------------------------------------

const EXPERT_STATE = {
  busy: { label: '執行中', hint: '這個角色的代理正在工作' },
  used: { label: '已派工', hint: '系統已將任務交給它' },
  team: { label: '待命', hint: '這個角色有任務，還沒輪到它' },
  none: { label: '未參與', hint: '本輪沒有交給這個角色的任務' },
  absent: { label: '未加入 Crew', hint: '團隊需要此角色。請從 Agents 頁面用同名範本將它加入 Crew Agents。新增前會先用同名範本代替。' },
} as const

/** All 14 experts AWS AI-DLC defines, in four states: at work, called, on the team but not its turn yet, or not on
 * this team at all (greyed, shown anyway: the orchestrator picked a team without it). */
export function ExpertStrip({ run }: { run: RunDetail }) {
  const { team, used, busy } = aidlcUse(run.roles)
  const experts = expertsOf(run.roles)
  const custom = experts.filter((a) => a.custom).length
  const members = run.crew_members ? new Set(run.crew_members) : null
  const of = (key: string) => run.roles.filter((l) => l.status !== 'skipped' && l.aidlc_agent.split(',').map((x) => x.trim()).includes(key))
  // a member added to the team's Agents page that no role here calls on: shown too, as on the team with nothing to do
  // (a company's own copy of an official expert, like luming-architect-agent, is that expert: not an extra)
  const extra = (run.crew_members ?? []).filter((m) => !experts.some((a) => a.key === m) && !officialOf(m) && !run.roles.some((l) => l.member === m))
  return (
    <section className="kt-experts" aria-label="14 位 AI-DLC 官方專家" data-testid="kt-experts">
      <span className="kt-experts-title">
        14 位 AI-DLC 官方專家{custom + extra.length ? ` + ${custom + extra.length} 位自訂成員` : ''} · 本輪使用 {team.size} 位
      </span>
      <ul className="kt-experts-list">
        {experts.map((a) => {
          const lanes = of(a.key)
          // a role whose Crew member is not on the Agents page (not added yet): its session boots the template instead
          const absent = members !== null && lanes.some((l) => l.member && !members.has(l.member))
          const state = busy.has(a.key) ? 'busy' : used.has(a.key) ? 'used' : team.has(a.key) ? (absent ? 'absent' : 'team') : 'none'
          const n = lanes.length
          const who = lanes.map((l) => l.title).join(', ')
          return (
            <li key={a.key} className={`kt-expert is-${state}${a.custom ? ' is-custom' : ''}`} data-state={state} title={`${a.name} (${a.key}): ${EXPERT_STATE[state].hint}${who ? `；本輪： ${who}` : ''}`}>
              <b>
                {a.name}
                {n > 1 ? ` ×${n}` : ''}
              </b>
              <small>{a.custom && state === 'none' ? '自訂' : EXPERT_STATE[state].label}</small>
            </li>
          )
        })}
        {extra.map((m) => (
          <li key={m} className="kt-expert is-none is-custom is-joined" data-state="joined" title={`${m}：已加入 Crew Agents，本次需求沒有它的任務`}>
            <b>{m.replace(/-agent$/, '')}</b>
            <small>已加入 Crew</small>
          </li>
        ))}
      </ul>
    </section>
  )
}
