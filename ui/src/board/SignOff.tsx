/**
 * Sign-off sheet: the right shift on the board, at the end of a run. Everything a person needs to sign for the release on one
 * card: the requirement, what people decided at the gates, what the machine checks said (by the company standard
 * they enforce), what the independent review concluded, where it is deployed, and what the agents did. Then the one
 * step no agent takes: a person signs (Signed off), and the board keeps who, when and what the checks said then. The
 * signature merges the run's PR (its run branch) into main.
 */
import { useState, type FormEvent } from 'react'
import type { RunDetail } from '../types'
import { CASE_GROUPS, caseGroup, deliveryLabel, fmtCredits, fmtSpan, issueKind } from './format'
import { RoleIcon } from './RoleIcon'
import { money } from '../cto/metrics'
import { word } from '../cto/vocab'

const SIGNER_KEY = 'agent-rd-team:signer'

/** Where the run's PR stands, in the sign-off sheet's words. */
export function prState(run: RunDetail): string {
  const pr = run.pr
  if (!pr) return ''
  if (pr.state === 'open') return '等待合併：簽核後併入 main'
  if (pr.state === 'merged') return `已併入 main（${pr.sha}）`
  return run.imported ? '已簽核。此輪執行從其他電腦匯入，這裡沒有程式碼儲存庫，因此未在這裡合併。' : '已簽核。執行期間 main 有新提交，因此無法直接合併。'
}

/** Older runs' event texts began with the Chinese word for "a person" (decoded at run time): it is dropped. */
const OLD_PERSON = new RegExp(String.raw`^\u4eba`)

export function SignOff({ run, onSign, onCto, onItem }: { run: RunDetail; onSign?: (by: string, note: string) => Promise<void>; onCto?: () => void; onItem?: () => void }) {
  const [by, setBy] = useState(() => (typeof localStorage !== 'undefined' && localStorage.getItem(SIGNER_KEY)) || '')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const t = run.tests
  const groups = CASE_GROUPS.map((g, i) => {
    const cases = t.cases.filter((c) => caseGroup(c.ac) === i)
    return { ...g, total: cases.length, passed: cases.filter((c) => c.status === 'pass').length }
  }).filter((g) => g.total > 0)
  const over = run.overruled // a person approved over a review that still said changes needed
  const gates = run.roles.filter((l) => l.gate_label && run.gate_notes[l.key] && l.key !== over?.role)
  const sentBack = run.events.filter((e) => e.kind === 'bounce' && e.from === 'person')
  // in the order they were made: an approval sits where its "approved by a person" event is
  const approvedAt = (key: string) => Math.max(-1, ...run.events.filter((e) => e.kind === 'approved' && e.role === key).map((e) => e.seq))

  const decisions = [
    ...sentBack.map((e) => ({ seq: e.seq, key: `b${e.seq}`, back: true, text: e.text.replace(OLD_PERSON, '') })),
    ...gates.map((l) => ({ seq: approvedAt(l.key), key: l.key, back: false, text: `Approved ${l.gate_label}: ${run.gate_notes[l.key]}` })),
  ].sort((a, b) => (a.seq < 0 ? Infinity : a.seq) - (b.seq < 0 ? Infinity : b.seq))
  const review = run.roles.find((l) => l.writable.length === 0)
  const deployed = run.roles.find((l) => l.deployed)?.deployed ?? null
  const commits = run.roles.reduce((n, l) => n + l.commits.length, 0)
  const members = run.roles.filter((l) => l.status !== 'skipped')
  const green = t.total > 0 && t.failed === 0
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!onSign || !by.trim() || busy) return
    setBusy(true)
    setErr('')
    try {
      localStorage.setItem(SIGNER_KEY, by.trim())
      await onSign(by.trim(), note.trim())
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x))
    } finally {
      setBusy(false)
    }
  }
  return (
    <section id="kt-signoff" className={`kt-sign${run.signoff ? ' is-signed' : ''}`} aria-label="簽核單" data-testid="kt-sign">
      <header className="kt-sign-head">
        <h2>簽核單</h2>
        <p className="kt-dim">發佈前由負責人確認</p>
      </header>
      <dl className="kt-sign-grid">
        <div>
          <dt>需求</dt>
          <dd>{run.requirement || run.title}</dd>
        </div>
        {run.issue && (
          <div>
            <dt>Issue · PR</dt>
            <dd data-testid="kt-sign-pr">
              Issue {run.issue.id} ({issueKind(run.issue.kind)} · 提出者 {deliveryLabel(run.issue.reporter)})
              {run.pr ? ` → PR #${run.pr.number}: ${run.pr.head} → ${run.pr.base} · ${prState(run)}` : ''}
            </dd>
          </div>
        )}
        <div>
          <dt>人工決策</dt>
          <dd>
            {gates.length || sentBack.length || over ? (
              <ul>
                {decisions.map((d) => (
                  <li key={d.key} className={d.back ? 'kt-sign-back' : undefined}>
                    {d.text}
                  </li>
                ))}
                {over && (
                  <li className="kt-sign-back" data-testid="kt-sign-overruled">
                    推翻審查結論並核准 {run.roles.find((l) => l.key === over.role)?.gate_label || over.role}: {over.note}
                  </li>
                )}
              </ul>
            ) : (
              '（審核時未留下意見）'
            )}
          </dd>
        </div>
        {(run.risks ?? []).length > 0 && (
          <div>
            <dt>攔下的風險</dt>
            <dd data-testid="kt-sign-risks">
              <ul>
                {(run.risks ?? []).map((r, i) => (
                  <li key={i} className="kt-sign-back">
                    {r.what}{r.amount != null ? ` ${money(r.amount)}` : ''} （退回「 {word(r.gate)} 」時記錄）
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        <div>
          <dt>自動檢查</dt>
          <dd>
            <b className={green ? 'kt-ok' : 'kt-bad'}>
              {t.passed}/{t.total} 項通過
            </b>
            <ul className="kt-sign-groups">
              {groups.map((g) => (
                <li key={g.prefix} className={g.passed === g.total ? 'is-ok' : 'is-bad'}>
                  {g.label} {g.passed}/{g.total}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>獨立審查</dt>
          <dd>{review ? `${review.title} （使用獨立工作階段，只讀取變更）： ${review.summary || '尚無結論'}${over?.role === review.key ? ' （此結論已由人員推翻）' : ''}` : '此團隊沒有獨立審查'}</dd>
        </div>
        <div>
          <dt>部署</dt>
          <dd>
            {deployed ? (
              <a href={deployed.url} target="_blank" rel="noreferrer">
                {deployed.url}
              </a>
            ) : (
              '尚未部署'
            )}
          </dd>
        </div>
        <div>
          <dt>代理的工作</dt>
          <dd>
            {members.length} 位成員 · {commits} 次提交 · 工時 {fmtSpan(run.wall_s)} · {fmtCredits(run.credits)} 點數
          </dd>
        </div>
      </dl>
      {run.signoff ? (
        <p className="kt-sign-done" role="status">
          <RoleIcon role="sign" size={16} /> <b>{run.signoff.by}</b> 簽核於 {new Date(run.signoff.at * 1000).toLocaleString('en-US', { hour12: false })}
          {run.signoff.note ? `: ${run.signoff.note}` : ''} （簽核時的檢查 {run.signoff.tests})
          {onCto && (
            <button type="button" className="kt-btn is-primary kt-sign-cto" onClick={onCto} title="已簽核的交付會納入 CTO 檢視的交付清單、三張卡片與每週發佈統計。">
              已納入 CTO 檢視 ↗
            </button>
          )}
          {onItem && (
            <button type="button" className="kt-btn kt-sign-cto" onClick={onItem} title="查看這次交付的週期、時間分配、成本、品質和價值流。">
              交付詳情 ↗
            </button>
          )}
        </p>
      ) : run.sign_block ? (
        <p className="kt-sign-blocked" role="status" data-testid="kt-sign-blocked">
          {run.sign_block}
        </p>
      ) : onSign ? (
        <form className="kt-sign-form" onSubmit={submit}>
          <input aria-label="簽核人" placeholder="簽核人" value={by} onChange={(e) => setBy(e.target.value)} />
          <input aria-label="備註" placeholder="備註（選填），例如：已在預備環境確認" value={note} onChange={(e) => setNote(e.target.value)} />
          <button type="submit" className="kt-btn is-primary" disabled={busy || !by.trim()}>
            {busy ? '簽核中…' : green ? '簽核' : `${t.failed} 項檢查尚未通過，仍要簽核`}
          </button>
          {err && <span className="kt-error">{err}</span>}
        </form>
      ) : null}
    </section>
  )
}
