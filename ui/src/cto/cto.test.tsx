import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import AidlcTeamApp from '../main'
import { GateDialog } from '../board/Header'
import { SignOff } from '../board/SignOff'
import { parseView, searchOf } from '../nav'
import { apiCalls, navigations, setApiRoutes } from '../test/stubs/app-sdk'
import { clone, finishedBoard, multiRunBoard, runningBoard } from '../test/fixtures'
import type { Delivery } from '../types'
import { CtoView } from './CtoView'
import { segAt } from './stream'
import { ctoData, ctoFlow } from './testdata'

const API = '/api/apps/agent-rd-team'

function routes(data = ctoData()) {
  setApiRoutes({ [`GET ${API}/cto`]: () => clone(data), [`GET ${API}/cto/flow*`]: () => clone(ctoFlow()), [`GET ${API}/board*`]: () => clone(runningBoard()) })
}

describe('the CTO view and the board, both ways', () => {
  test('the app opens on the CTO view; its three views are tabs of one bar that stays where it is', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    expect(await screen.findByTestId('cto-more')).toHaveTextContent('1.3×')
    expect(screen.getByTestId('cto-fast')).toHaveTextContent('30 天 → 7 天')
    expect(screen.getByText(/2 筆來自實際執行（實測）/)).toBeInTheDocument()
    const bar = screen.getByTestId('kt-appbar')
    expect(within(bar).getByRole('tab', { name: 'CTO 檢視' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1) // the app's name, once
    await user.click(within(bar).getByRole('tab', { name: '團隊看板' }))
    expect(window.location.search).toBe('?view=board')
    expect(await screen.findByTestId('kt-run-status')).toBeInTheDocument()
    expect(screen.getByTestId('kt-appbar')).toBe(bar) // the same bar, not a second one
    expect(within(bar).getByRole('tab', { name: '團隊看板' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: /CTO 檢視/ })).toBeNull()
    expect(screen.getAllByRole('button', { name: '投影模式' })).toHaveLength(1) // the app's, not one per view
    await user.click(within(bar).getByRole('tab', { name: '交付詳情' }))  // the delivery in hand: the board's run
    expect(window.location.search).toBe('?view=item&run=r1006a&from=board')  // ← 返回 團隊看板
    await user.click(within(bar).getByRole('tab', { name: 'CTO 檢視' }))
    expect(window.location.search).toBe('?hl=r1006a')
    expect(await screen.findByTestId('cto-more')).toBeInTheDocument()
  })

  test('Projection is the app’s: switching views keeps it on; Exit projection or Esc ends it', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    const bar = within(screen.getByTestId('kt-appbar'))
    await user.click(bar.getByRole('button', { name: '投影模式' }))
    expect(screen.getByTestId('kt-app')).toHaveClass('is-projection')
    expect(screen.getByTestId('cto-root')).toHaveClass('is-projection')
    await user.click(bar.getByRole('tab', { name: '團隊看板' }))
    expect(await screen.findByTestId('kt-root')).toHaveClass('is-projection')
    expect(screen.getByTestId('kt-app')).toHaveClass('is-projection')
    await user.click(bar.getByRole('tab', { name: 'CTO 檢視' }))
    expect(await screen.findByTestId('cto-root')).toHaveClass('is-projection')
    await user.keyboard('{Escape}')
    expect(screen.getByTestId('kt-app')).not.toHaveClass('is-projection')
    await user.click(bar.getByRole('button', { name: '投影模式' }))
    await user.click(bar.getByRole('button', { name: '退出投影模式' }))
    expect(screen.getByTestId('cto-root')).not.toHaveClass('is-projection')
  }, 15_000)

  test('every delivery shows its Issue and PR; one with a defect after it shipped says so', async () => {
    routes()
    render(<CtoView onOpen={() => {}} pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    const table = within(screen.getByRole('region', { name: '交付清單' })).getByRole('table')
    const row = within(table).getByText('Product spec comparison (refrigerators)').closest('tr') as HTMLElement
    expect(row).toHaveTextContent('LK-2790')
    expect(row).toHaveTextContent('LK-2790 商品部PR #2990')
    expect(row).toHaveTextContent('發佈後缺陷 1 · 修正於 LK-2801')
    expect(within(table).getByText('Black Friday appliance sale page').closest('tr')).toHaveTextContent('PR #5123')
    expect(screen.getByTestId('cto-live-card')).toHaveTextContent('電子商務 · LK-4130')
  })

  test('a run of this app waiting at its gate is a card that opens the board at that gate', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    const card = await screen.findByTestId('cto-live-card')
    expect(card).toHaveTextContent('發佈關卡')
    expect(card).toHaveTextContent('The independent review has a verdict; waiting for the owner to decide')
    await user.click(within(card).getByRole('button', { name: '前往核准 ↗' }))
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1020gate', gate: 'compliance', from: 'cto' })
    await waitFor(() => expect(apiCalls.some((c) => c.path === `${API}/board?run=r1020gate`)).toBe(true))
  })

  test('a delivered measured delivery opens its Delivery detail: four numbers, the value stream, what people decided; each opens the board there', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    const flow = await screen.findByRole('region', { name: '需求流程' })
    await user.click(within(flow).getByRole('button', { name: /Black Friday appliance sale page/ }))
    expect(parseView(window.location.search)).toEqual({ kind: 'item', run: 'r1013f04d', from: 'cto' })
    expect(await screen.findByTestId('item-cycle')).toHaveTextContent('17 分鐘')
    const item = screen.getByTestId('item-root')
    expect(within(item).getByRole('article', { name: '時間分配' })).toHaveTextContent('8 分鐘代理工作 · 等待核准 9 分鐘 (3 關卡)')
    expect(within(item).getByRole('article', { name: '更穩定' })).toHaveTextContent('檢查有 37/37')
    expect(within(item).getByRole('article', { name: '更穩定' })).toHaveTextContent('退回 1次：人工 1 · 審查 0 · 檢查 0')
    expect(within(item).getByTestId('cto-item-risk')).toHaveTextContent('攔下的風險： Price-adjustment refund above the $42,000 approval limit $29.0k (發佈 關卡）↗')
    const decided = within(item).getByRole('region', { name: '負責人的決策' })
    expect(decided).toHaveTextContent('已退回 發佈Price-adjustment refund $68,000, above $42,000 needs CFO approval')
    await user.click(within(decided).getAllByRole('button', { name: '看板 · 重播到當時 ↗' })[1])
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1013f04d', gate: 'compliance', at: 731, from: 'item' })
  })

  test('each segment and moment of the value stream opens the board at that phase or gate, at that moment', async () => {
    const user = userEvent.setup()
    routes()
    window.history.replaceState(null, '', '/apps/agent-rd-team?view=item&run=r1013f04d')
    render(<AidlcTeamApp pollMs={60_000} />)
    const stream = await screen.findByTestId('item-stream')
    await user.click(within(stream).getByRole('button', { name: /^建置/ }))
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1013f04d', phase: 'construction', at: 260, from: 'item' })
  })

  test('a moment of the value stream and its PR open the board too', async () => {
    const user = userEvent.setup()
    routes()
    window.history.replaceState(null, '', '/apps/agent-rd-team?view=item&run=r1013f04d')
    render(<AidlcTeamApp pollMs={60_000} />)
    const stream = await screen.findByTestId('item-stream')
    await user.click(within(stream).getByRole('button', { name: /已退回 發佈：在看板重播到這個時間點/ }))
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1013f04d', role: 'compliance', at: 731, from: 'item' })
  })

  test('a simulated delivery says it has no run, and offers the similar measured delivery', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    const table = within(await screen.findByRole('region', { name: '交付清單' })).getByRole('table')
    await user.click(within(table).getByText('Product spec comparison (refrigerators)'))
    expect(parseView(window.location.search)).toEqual({ kind: 'item', issue: 'LK-2790', from: 'cto' })
    expect(await screen.findByText('模擬交付沒有執行記錄。只有實際執行的交付有詳細步驟。')).toBeInTheDocument()
    const twin = screen.getByTestId('item-twin')
    expect(twin).toHaveTextContent('Black Friday appliance sale page')
    expect(screen.getByRole('article', { name: '更穩定' })).toHaveTextContent('發佈後缺陷 1:LK-2801')
    await user.click(within(twin).getByRole('button', { name: '查看價值流 ↗' }))
    expect(parseView(window.location.search)).toEqual({ kind: 'item', run: 'r1013f04d' })
  })

  test('the CTO view picks out the delivery it comes back to; its checks and signature open the board', async () => {
    const user = userEvent.setup()
    routes()
    window.history.replaceState(null, '', '/apps/agent-rd-team?hl=LK-2790')
    render(<AidlcTeamApp pollMs={60_000} />)
    const table = within(await screen.findByRole('region', { name: '交付清單' })).getByRole('table')
    await waitFor(() => expect(within(table).getByText('Product spec comparison (refrigerators)').closest('tr')).toHaveClass('is-hl'))
    await user.click(within(table).getByRole('button', { name: '檢查有 37/37 項通過 ↗' }))
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1013f04d', focus: 'tests', from: 'cto' })
  })

  test('a column of Requirement flow opens that phase on the board; Weekly releases and Faster filter the ledger', async () => {
    const user = userEvent.setup()
    routes()
    const opened: unknown[] = []
    render(<CtoView onOpen={(e) => opened.push(e)} pollMs={60_000} />)
    const flow = await screen.findByRole('region', { name: '需求流程' })
    await user.click(within(flow).getByRole('button', { name: /^建置 ↗/ }))
    expect(opened).toEqual([{ run: 'r1013f04d', phase: 'construction', pick: 'latest' }])  // no run of this app is in Construction now
    await user.click(within(screen.getByRole('article', { name: '更快' })).getByLabelText('中型：查看此規模的交付'))
    expect(screen.getByTestId('cto-ledger-count')).toHaveTextContent('3 筆')
    await user.click(screen.getByRole('button', { name: '取消依規模篩選' }))
    expect(screen.getByTestId('cto-ledger-count')).toHaveTextContent('5 筆')
    await user.click(within(screen.getByRole('region', { name: '每週發佈' })).getAllByLabelText(/該週起日 .*：查看這週的交付/)[3])  // before AI-DLC: 06-01 and 06-02
    expect(screen.getByRole('button', { name: '取消依週篩選' })).toBeInTheDocument()
    expect(screen.getByTestId('cto-ledger-count')).toHaveTextContent('2 筆')
  }, 40_000)

  test('the sign-off sheet and Delivery detail go both ways', async () => {
    const user = userEvent.setup()
    const run = clone(finishedBoard()).run!
    run.signoff = { by: 'R&D lead', note: '', at: run.ended_at ?? 0, tests: '37/37' }
    const onItem = vi.fn()
    render(<SignOff run={run} onCto={() => {}} onItem={onItem} />)
    await user.click(screen.getByRole('button', { name: '交付詳情 ↗' }))
    expect(onItem).toHaveBeenCalled()
  })

  test('a measured row’s ▶ Replay ↗ opens its replay, not its Delivery detail', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    const table = within(await screen.findByRole('region', { name: '交付清單' })).getByRole('table')
    await user.click(within(table).getAllByRole('button', { name: '▶ 重播 ↗' })[0])
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1013f04d', replay: 30, from: 'cto' })
  })

  test('a business line filters every number, the kanban and the ledger', async () => {
    const user = userEvent.setup()
    routes()
    render(<CtoView onOpen={() => {}} pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    expect(screen.getByTestId('cto-ledger-count')).toHaveTextContent('5 筆')
    await user.click(screen.getByRole('button', { name: /^供應鏈/ }))
    expect(screen.getByTestId('cto-more')).toHaveTextContent('1.0×')
    expect(screen.getByTestId('cto-ledger-count')).toHaveTextContent('1 筆')
    expect(screen.getByTestId('cto-flow-stats')).toHaveTextContent('進行中 1·代理執行中 1·等待核准 0·待處理 0')
    await user.click(screen.getByRole('button', { name: /^電子商務/ }))
    expect(screen.getByTestId('cto-flow-stats')).toHaveTextContent('等待核准 1')
  })

  test('the ledger downloads as CSV, as filtered', async () => {
    const user = userEvent.setup()
    routes()
    const made: Blob[] = []
    URL.createObjectURL = vi.fn((b: Blob) => (made.push(b), 'blob:cto')) as unknown as typeof URL.createObjectURL
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<CtoView onOpen={() => {}} pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    await user.click(screen.getByRole('button', { name: '僅實測' }))
    await user.click(screen.getByText('下載 ▾'))
    await user.click(screen.getByRole('button', { name: '交付清單（CSV，套用目前篩選條件）' }))
    expect(click).toHaveBeenCalled()
    const text = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsText(made[0]) })
    expect(text).toContain('r1013f04d')
    expect(text.split('\r\n')[0]).toContain('Issue,Raised by,Issue created,Release date')
    expect(text).toContain('LK-4127,Operations,2026-10-19')
    expect(screen.getByRole('status')).toHaveTextContent('已匯出 2 筆 (所有業務線 · 僅實測)')
  })

  test('a run signed off since the last look is just now, on the kanban and in the ledger', async () => {
    let calls = 0
    setApiRoutes({
      [`GET ${API}/cto`]: () => {
        const d = ctoData()
        if (++calls > 1) d.items.unshift({ ...d.items[0], t: 'Black Friday store sale', real: 'r1020gate', ship: '2026-10-20' })
        return d
      },
    })
    render(<CtoView onOpen={() => {}} pollMs={30} />)
    await screen.findByTestId('cto-more')
    await waitFor(() => expect(screen.getAllByText('剛剛').length).toBeGreaterThanOrEqual(2))
    expect(screen.getByText(/3 筆來自實際執行/)).toBeInTheDocument()
  })

  test('the URL carries the view and the way into the board; anything else is the CTO view', () => {
    expect(parseView('')).toEqual({ kind: 'cto' })
    expect(parseView('?view=board&run=r1013f04d&replay=30&focus=signoff&gate=compliance')).toEqual({ kind: 'board', run: 'r1013f04d', gate: 'compliance', replay: 30, focus: 'signoff' })
    expect(parseView('?view=board&run=../x&replay=7&gate=Bad Role&new=promo')).toEqual({ kind: 'board', new: 'promo' })
    expect(searchOf({ kind: 'board', run: 'r1020gate', gate: 'compliance' })).toBe('?view=board&run=r1020gate&gate=compliance')
    expect(searchOf({ kind: 'cto' })).toBe('')
  })
})

describe('the board side of it', () => {
  const proposal: Delivery = { name: 'Black Friday appliance sale page', kind: 'New feature', size: 'Medium', line: 'E-commerce', why: 'The official store sale campaign page', confirmed: false }

  test('approving the planner’s gate confirms its delivery tag, as proposed or changed', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn(async () => {})
    render(<GateDialog label="Requirements" decision="approve" delivery={proposal} onConfirm={onConfirm} onCancel={() => {}} />)
    const box = screen.getByTestId('kt-gate-delivery')
    expect(box).toHaveTextContent('交付標籤（建議：The official store sale campaign page）')
    await user.selectOptions(within(box).getByLabelText('規模'), 'Large')
    await user.click(screen.getByRole('button', { name: '確認核准' }))
    expect(onConfirm).toHaveBeenCalledWith('', { name: 'Black Friday appliance sale page', kind: 'New feature', size: 'Large', line: 'E-commerce' })
  })

  test('sending the gate back asks nothing about labels', () => {
    render(<GateDialog label="Requirements" decision="revise" delivery={proposal} onConfirm={async () => {}} onCancel={() => {}} />)
    expect(screen.queryByTestId('kt-gate-delivery')).toBeNull()
  })

  test('a signed sign-off sheet says the delivery is in the CTO view, and goes there', async () => {
    const user = userEvent.setup()
    const run = clone(finishedBoard()).run!
    run.signoff = { by: 'R&D lead', note: '', at: run.ended_at ?? 0, tests: '37/37' }
    const onCto = vi.fn()
    render(<SignOff run={run} onCto={onCto} />)
    await user.click(screen.getByRole('button', { name: '已納入 CTO 檢視 ↗' }))
    expect(onCto).toHaveBeenCalled()
  })

  test('the sign-off sheet and the top bar carry the run’s Issue and PR: Waiting to merge until the signature, then merged into main', () => {
    const run = clone(finishedBoard()).run!
    run.issue = { id: 'LK-4127', kind: 'Requirement', reporter: 'Operations', created_at: run.started_at }
    run.pr = { number: 5123, head: `team/${run.id}/run`, base: 'main', state: 'open', opened_at: run.ended_at ?? 0, merged_at: null, merged_by: null,
      sha: '', files: 12, added: 340, removed: 8, checks: '37/37', review: 'The review says it can be merged' }
    const { rerender } = render(<SignOff run={run} onSign={async () => {}} />)
    expect(screen.getByTestId('kt-sign-pr')).toHaveTextContent(`Issue LK-4127 (需求 · 提出者 營運部) → PR #5123: team/${run.id}/run → main · 等待合併：簽核後併入 main`)
    run.signoff = { by: 'R&D lead', note: '', at: run.ended_at ?? 0, tests: '37/37' }
    run.pr = { ...run.pr, state: 'merged', sha: 'a1b2c3d' }
    rerender(<SignOff run={clone(run)} />)
    expect(screen.getByTestId('kt-sign-pr')).toHaveTextContent('已併入 main（a1b2c3d）')
    rerender(<SignOff run={{ ...clone(run), imported: { from: 'MacBook' }, pr: { ...run.pr, state: 'signed', sha: '' } }} />)
    expect(screen.getByTestId('kt-sign-pr')).toHaveTextContent('此輪執行從其他電腦匯入，這裡沒有程式碼儲存庫，因此未在這裡合併。')
  })
})

describe('moving between the three views', () => {
  const ledgerOf = () => within(screen.getByRole('region', { name: '交付清單' })).getByRole('table')

  test('a move to another view is a history entry: back returns to the CTO view with its filters and the row left from', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    await user.click(screen.getByRole('button', { name: /^電子商務/ }))
    await user.click(within(screen.getByRole('region', { name: '交付清單' })).getByRole('button', { name: '新功能' }))
    expect(window.location.search).toBe('?line=0&kind=feat')  // a filter rewrites the entry
    const length = window.history.length
    await user.click(within(ledgerOf()).getByText('Product spec comparison (refrigerators)'))
    expect(parseView(window.location.search)).toEqual({ kind: 'item', issue: 'LK-2790', from: 'cto' })
    expect(window.history.length).toBe(length + 1)  // the move is a new entry
    expect(navigations).toEqual(['/apps/agent-rd-team?view=item&issue=LK-2790&from=cto'])  // made by the host's router (its ← → know about it)
    expect((window.history.state as { ktDepth?: number }).ktDepth).toBe(1)
    window.history.back()
    await waitFor(() => expect(window.location.search).toBe('?line=0&kind=feat&hl=LK-2790'))
    expect(await screen.findByTestId('cto-ledger-count')).toHaveTextContent('3 筆')
    await waitFor(() => expect(within(ledgerOf()).getByText('Product spec comparison (refrigerators)').closest('tr')).toHaveClass('is-hl'))
    window.history.forward()
    await waitFor(() => expect(window.location.search).toBe('?view=item&issue=LK-2790&from=cto'))
    expect(await screen.findByTestId('item-root')).toBeInTheDocument()
  })

  test('the breadcrumb back to the CTO view brings back the filters it was left with', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    await user.click(screen.getByRole('button', { name: /^電子商務/ }))
    await user.click(within(ledgerOf()).getByText('Product spec comparison (refrigerators)'))
    await user.click(await screen.findByRole('button', { name: 'CTO 檢視' }))
    expect(parseView(window.location.search)).toEqual({ kind: 'cto', line: 0, hl: 'LK-2790' })
    expect(await screen.findByTestId('cto-ledger-count')).toHaveTextContent('3 筆')
  })

  test('a row not under the filters it comes back to: they are relaxed, and the page says so', async () => {
    routes()
    window.history.replaceState(null, '', '/apps/agent-rd-team?line=3&hl=LK-2790')  // Supply chain, but the spec comparison is E-commerce
    render(<AidlcTeamApp pollMs={60_000} />)
    expect(await screen.findByText('這筆交付不在原先的篩選範圍內，目前已顯示所有業務線與類型。')).toBeInTheDocument()
    await waitFor(() => expect(within(ledgerOf()).getByText('Product spec comparison (refrigerators)').closest('tr')).toHaveClass('is-hl'))
  })

  test('a ledger row opens with the keyboard', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    await screen.findByTestId('cto-more')
    within(ledgerOf()).getByText('Product spec comparison (refrigerators)').closest('tr')!.focus()
    await user.keyboard('{Enter}')
    expect(parseView(window.location.search)).toEqual({ kind: 'item', issue: 'LK-2790', from: 'cto' })
  })

  test('the run picked in the board picker is what the URL says; See each member usage opens the lanes', async () => {
    const user = userEvent.setup()
    setApiRoutes({ [`GET ${API}/cto`]: () => clone(ctoData()), [`GET ${API}/cto/flow*`]: () => clone(ctoFlow()),
      [`GET ${API}/board*`]: (_b: unknown, path: string) => multiRunBoard(new URL(path, 'http://x').searchParams.get('run')) })
    window.history.replaceState(null, '', '/apps/agent-rd-team?view=board&run=r1006a')
    render(<AidlcTeamApp pollMs={60_000} />)
    await user.selectOptions(await screen.findByRole('combobox', { name: '選擇執行項目' }), 'r1005z')
    expect(window.location.search).toBe('?view=board&run=r1005z')
    window.history.replaceState(null, '', '/apps/agent-rd-team?view=item&run=r1013f04d')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await user.click(await screen.findByRole('button', { name: '查看各成員用量 ↗' }))
    expect(parseView(window.location.search)).toEqual({ kind: 'board', run: 'r1013f04d', focus: 'lanes', from: 'item' })
  })

  test('a moment between two segments (or rounded down) picks out the next one', () => {
    const segs = [{ from: 55.3, to: 90.6 }, { from: 91.4, to: 260.8 }] as unknown as Parameters<typeof segAt>[0]
    expect([segAt(segs, 60), segAt(segs, 91), segAt(segs, 300), segAt(segs, undefined)]).toEqual([0, 1, -1, -1])
  })

  test('back on Delivery detail at a moment of the board: that segment of the value stream is picked out', async () => {
    routes()
    window.history.replaceState(null, '', '/apps/agent-rd-team?view=item&run=r1013f04d&at=300')
    render(<AidlcTeamApp pollMs={60_000} />)
    const stream = await screen.findByTestId('item-stream')
    const picked = stream.querySelector('[data-hl="true"]')
    expect(picked?.textContent).toContain('建置')
    expect(screen.getByTestId('item-at')).toHaveTextContent('5:00 在團隊看板上屬於「建置」，以外框標示')
  })

  test('Delivery detail opened from the board has its way back there, beside its actions', async () => {
    const user = userEvent.setup()
    routes()
    window.history.replaceState(null, '', '/apps/agent-rd-team?view=board&run=r1006a')
    render(<AidlcTeamApp pollMs={60_000} />)
    await screen.findByTestId('kt-graph')
    await user.click(screen.getByRole('tab', { name: '交付詳情' }))
    await user.click(await screen.findByRole('button', { name: '← 返回 團隊看板' }))
    await waitFor(() => expect(window.location.search).toBe('?view=board&run=r1006a'))
  })
})

describe('More stable: the fourth outcome, defects after release and what was caught before it', () => {
  test('the card compares defects per 100 new apps and features, counts what measured runs caught, and opens the largest risk', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    expect(await screen.findByRole('heading', { name: '相同的 60 人：比較最近 12 週與導入 AI-DLC 前 12 週' })).toBeInTheDocument()
    const card = screen.getByRole('article', { name: '更穩定' })
    expect(within(card).getByTestId('cto-steady')).toHaveTextContent('0.0 → 50.0') // the test data: none before, 1 of 2 since
    expect(within(card).getByText('每 100 筆新應用程式與新功能的發佈後缺陷數')).toBeInTheDocument()
    expect(within(card).getByTestId('cto-caught')).toHaveTextContent('2 筆實測交付 在發佈前發現 3 項問題 ：檢查 2 · 審查 0 · 人工 1')
    await user.click(within(card).getByTestId('cto-risk'))
    expect(parseView(window.location.search)).toEqual({ kind: 'item', run: 'r1013f04d', at: 731, from: 'cto' })
  })

  test('its number filters the ledger to deliveries with defects after release, and the URL keeps the filter', async () => {
    const user = userEvent.setup()
    routes()
    render(<AidlcTeamApp pollMs={60_000} />)
    await user.click(await screen.findByTestId('cto-steady'))
    const ledger = screen.getByRole('region', { name: '交付清單' })
    expect(within(ledger).getByText('有發佈後缺陷')).toBeInTheDocument()
    expect(within(ledger).getByTestId('cto-ledger-count')).toHaveTextContent('1 筆')
    expect(within(ledger).getByText('Product spec comparison (refrigerators)')).toBeInTheDocument()
    await waitFor(() => expect(window.location.search).toContain('defect=1'))
    expect(parseView('?defect=1')).toEqual({ kind: 'cto', defects: true })
    expect(searchOf({ kind: 'cto', defects: true })).toBe('?defect=1')
    await user.click(within(ledger).getByRole('button', { name: '取消依發佈後缺陷篩選' }))
    expect(within(ledger).queryByText('有發佈後缺陷')).toBeNull()
  })

  test('a send-back can note the risk it keeps from going live; the preset fills it in; without one nothing extra is sent', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn(async () => undefined)
    const { unmount } = render(<GateDialog label="Release" decision="revise" preset="Sent back on the pre-release check. Send back: Backend #1" presetRisk={{ what: 'Price-adjustment refund above the $42,000 approval limit', amount: 29000 }} report="" onConfirm={onConfirm} onCancel={() => undefined} />)
    const risk = screen.getByTestId('kt-gate-risk')
    await user.click(screen.getByRole('button', { name: '帶入預設意見' }))
    expect(within(risk).getByLabelText('攔下的風險')).toHaveValue('Price-adjustment refund above the $42,000 approval limit')
    expect(within(risk).getByLabelText('金額（千美元）')).toHaveValue(29)
    await user.click(screen.getByRole('button', { name: '確認退回' }))
    expect(onConfirm).toHaveBeenCalledWith('Sent back on the pre-release check. Send back: Backend #1', undefined, undefined, { what: 'Price-adjustment refund above the $42,000 approval limit', amount: 29000 })
    unmount()
    const plain = vi.fn(async () => undefined)
    render(<GateDialog label="Requirements" decision="revise" onConfirm={plain} onCancel={() => undefined} />)
    await user.type(screen.getByLabelText('意見'), 'An acceptance criterion is missing')
    await user.click(screen.getByRole('button', { name: '確認退回' }))
    expect(plain).toHaveBeenCalledWith('An acceptance criterion is missing')
    expect(screen.queryByTestId('kt-gate-risk')).toBeInTheDocument() // Send back offers it…
  })

  test('approving offers no risk, and the sign-off sheet lists the risks people noted', () => {
    render(<GateDialog label="Requirements" decision="approve" onConfirm={async () => undefined} onCancel={() => undefined} />)
    expect(screen.queryByTestId('kt-gate-risk')).toBeNull() // …Approve does not: nothing was kept from going live
    const run = clone(finishedBoard()).run!
    run.risks = [{ what: 'Price-adjustment refund above the $42,000 approval limit', amount: 29000, gate: 'Release', role: 'compliance', at: 1 }]
    render(<SignOff run={run} />)
    expect(screen.getByTestId('kt-sign-risks')).toHaveTextContent('Price-adjustment refund above the $42,000 approval limit $29.0k （退回「 發佈 」時記錄）')
  })
})
