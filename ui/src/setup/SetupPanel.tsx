/**
 * "Set up the example team": what a person sees right after installing the app. Two states:
 *
 *   not set up   the checklist (workspace, members, company rules) and one button that runs the backend's plan;
 *   set up       the example requirement and "Start the example delivery", plus a finished delivery to look at first
 *                (no model credits), until the person hides the panel.
 *
 * Everything it does is a call the backend planned (plan.ts); the page only runs them in order, as the owner.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAppApi } from '@kirocrew/app-sdk'
import { errorStatus, errorText } from '../board/useBoard'
import { SETUP_PATH, progressText, runPlan, type PlanFailure, type SetupData } from './plan'

const HIDE_KEY = 'agent-rd-team:setup-hidden'

const CSS = `
.kt-setup { margin: 12px 16px; padding: 16px 18px; border: 1px solid var(--border, #3a3640); border-radius: 14px;
  background: color-mix(in srgb, var(--accent, #8a63f2) 8%, var(--card, transparent)); color: var(--text, inherit); }
.kt-setup h2 { margin: 0 0 4px; font-size: 1.1em; }
.kt-setup p { margin: 4px 0; color: var(--muted, #938f9b); font-size: .93em; line-height: 1.45; }
.kt-setup ul { list-style: none; margin: 10px 0; padding: 0; display: grid; gap: 4px; }
.kt-setup li { display: flex; gap: 8px; align-items: baseline; font-size: .95em; }
.kt-setup li i { font-style: normal; width: 1.2em; text-align: center; }
.kt-setup li.is-done i { color: var(--kt-ok, #3ee08f); }
.kt-setup blockquote { margin: 8px 0; padding: 8px 12px; border-left: 3px solid var(--accent, #8a63f2); font-size: .93em; line-height: 1.45;
  background: color-mix(in srgb, var(--text, #dcdadf) 5%, transparent); border-radius: 0 8px 8px 0; }
.kt-setup .kt-setup-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 10px; }
.kt-setup button { appearance: none; font: inherit; font-weight: 650; padding: 7px 14px; border-radius: 10px; cursor: pointer;
  border: 1px solid var(--border, #3a3640); background: var(--card, transparent); color: inherit; }
.kt-setup button.is-primary { background: var(--accent, #8a63f2); border-color: var(--accent, #8a63f2); color: var(--accent-fg, #fff); }
.kt-setup button.is-link { border-color: transparent; background: none; font-weight: 500; color: var(--muted, #938f9b); text-decoration: underline; }
.kt-setup button:disabled { opacity: .6; cursor: progress; }
.kt-setup code { font-size: .9em; padding: 1px 6px; border-radius: 6px; background: color-mix(in srgb, var(--text, #dcdadf) 8%, transparent); }
.kt-setup .kt-setup-error { color: var(--kt-bad, #ff5d6c); font-size: .93em; margin-top: 8px; }
.kt-setup details { margin-top: 8px; font-size: .88em; color: var(--muted, #938f9b); }
`

type Props = { onOpenRun?: (rid: string) => void }

function hidden(): boolean {
  try {
    return localStorage.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

export function SetupPanel({ onOpenRun }: Props) {
  const api = useAppApi()
  const [data, setData] = useState<SetupData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState('')
  const [failure, setFailure] = useState<PlanFailure | null>(null)
  const [actionError, setActionError] = useState('')
  const [hide, setHide] = useState(hidden)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const load = useCallback(async () => {
    try {
      const d = await api.get<SetupData>(SETUP_PATH)
      if (alive.current) {
        setData(d)
        setLoadError('')
      }
    } catch (e) {
      // not the owner (401, 403), or a backend that has no setup yet (404): the panel is not for this page
      if (alive.current) setLoadError([401, 403, 404].includes(errorStatus(e)) ? '' : errorText(e))
    }
  }, [api])

  useEffect(() => {
    void load()
  }, [load])

  const setUp = async () => {
    if (!data) return
    setFailure(null)
    setActionError('')
    const steps = data.plan
    const failed = await runPlan(api, steps, (i, step) => alive.current && setBusy(progressText(i, steps.length, step)))
    if (!alive.current) return
    setBusy('')
    setFailure(failed)
    await load()
  }

  const startExample = async () => {
    if (!data) return
    setActionError('')
    setBusy('正在開始範例交付…')
    try {
      const r = await api.post<{ run: string }>('/api/apps/agent-rd-team/runs', { requirement: data.example.requirement, team: data.example.team })
      if (alive.current && r?.run) onOpenRun?.(r.run)
    } catch (e) {
      if (alive.current) setActionError(errorText(e))
    } finally {
      if (alive.current) setBusy('')
    }
  }

  const showSample = async () => {
    setActionError('')
    setBusy('正在載入交付範例…')
    try {
      const r = await api.post<{ run: string }>(`${SETUP_PATH}/sample`, {})
      await load()
      if (alive.current && r?.run) onOpenRun?.(r.run)
    } catch (e) {
      if (alive.current) setActionError(errorText(e))
    } finally {
      if (alive.current) setBusy('')
    }
  }

  const hideForGood = () => {
    try {
      localStorage.setItem(HIDE_KEY, '1')
    } catch {
      /* storage is off: it hides until the page is opened again */
    }
    setHide(true)
  }

  if (loadError) {
    return (
      <section className="kt-setup" data-testid="kt-setup">
        <style>{CSS}</style>
        <p className="kt-setup-error" role="alert">無法讀取設定狀態： {loadError}</p>
        <div className="kt-setup-row"><button type="button" onClick={() => void load()}>再試一次</button></div>
      </section>
    )
  }
  if (!data) return null
  const s = data.status
  if (s.ready && hide) return null

  if (!s.ready) {
    const members = s.members.created ?? 0
    const items: [string, boolean][] = [
      [`${s.workspace.name} 工作區`, s.workspace.done === true],
      [`${s.members.total} 位團隊成員（已新增${members} 位）`, s.members.done === true],
      [`公司規章（知識庫內有${s.knowledge.documents} 份文件）`, s.knowledge.done === true],
    ]
    return (
      <section className="kt-setup" data-testid="kt-setup">
        <style>{CSS}</style>
        <h2>設定範例團隊</h2>
        <p>Larkspur Outfitters 是一家虛構的戶外用品零售商，有自己的交付團隊及公司規章。按一下即可將團隊與規章加入 Kiro Crew，資料全程留在這台裝置。</p>
        <ul aria-label="範例所需項目">
          {items.map(([label, done]) => (
            <li key={label} className={done ? 'is-done' : ''}><i aria-hidden>{done ? '✓' : '○'}</i>{label}</li>
          ))}
        </ul>
        <div className="kt-setup-row">
          <button type="button" className="is-primary" disabled={!!busy} onClick={() => void setUp()}>設定範例團隊</button>
          {busy && <span role="status">{busy}</span>}
        </div>
        {failure && (
          <p className="kt-setup-error" role="alert">
            停在「{failure.step.label}」： {failure.message}。再按一次即可從這裡繼續。
          </p>
        )}
        {s.knowledge.state === 'error' && !failure && (
          <p className="kt-setup-error" role="alert">
            Kiro Crew 無法讀取規章文件。請前往「Knowledge base → Sources」查看原因。確認已登入 Kiro 後，再按一次按鈕。
          </p>
        )}
        {s.knowledge.registered === true && s.knowledge.items === 0 && s.knowledge.state !== 'error' && !failure && (
          <p data-testid="kt-setup-reading" role="status">
            規章文件已加入 Kiro Crew，尚未讀取。讀取約需一分鐘，並須登入 Kiro（Settings → Kiro account）。如果一直沒有文件，請登入後再按一次按鈕。
          </p>
        )}
        {s.problems.length > 0 && !failure && <p>無法讀取： {s.problems.join('; ')}。你仍可按設定按鈕。</p>}
        <details>
          <summary>新增項目</summary>
          <p>{data.disclosure}</p>
          <p>如果使用終端機，請執行 <code>{data.terminal}</code> （請在應用程式資料夾內執行）。</p>
        </details>
      </section>
    )
  }

  return (
    <section className="kt-setup" data-testid="kt-setup">
      <style>{CSS}</style>
      <h2>範例團隊已就緒</h2>
      <p>把這項需求交給團隊，看看它如何依照 Larkspur Outfitters 的規章交付。各關卡都由人員作出決定。</p>
      <blockquote data-testid="kt-setup-requirement">{data.example.requirement}</blockquote>
      <div className="kt-setup-row">
        <button type="button" className="is-primary" disabled={!!busy || !data.example.requirement} onClick={() => void startExample()}>開始範例交付</button>
        {!s.sample.done && s.sample.id && (
          <button type="button" disabled={!!busy} onClick={() => void showSample()}>先看已完成的交付（不扣點數）</button>
        )}
        <button type="button" className="is-link" onClick={hideForGood}>隱藏此區塊</button>
        {busy && <span role="status">{busy}</span>}
      </div>
      {actionError && <p className="kt-setup-error" role="alert">{actionError}</p>}
    </section>
  )
}
