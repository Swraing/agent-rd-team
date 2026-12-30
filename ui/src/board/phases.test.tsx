/** v2 board: AI-DLC phase bands, the orchestrator, the gates card, and a person's gate answered from the graph. */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { TeamPage } from '../main'
import { apiCalls, setApiRoutes } from '../test/stubs/app-sdk'
import { aidlcBoard } from '../test/fixtures'

const BOARD = 'GET /api/apps/agent-rd-team/board*'

afterEach(() => vi.restoreAllMocks())

describe('a phased team', () => {
  test('phases left to right, the orchestrator, the grey operation phase, and the gates card', async () => {
    setApiRoutes({ [BOARD]: () => aidlcBoard() })
    render(<TeamPage pollMs={60_000} />)
    const graph = await screen.findByTestId('kt-graph')
    expect(within(graph).getByTestId('kt-orch')).toBeInTheDocument()
    for (const p of ['構想', '啟動', '建置', 'Review gate', '營運']) expect(graph.textContent).toContain(p)
    expect(graph.textContent).toContain('本輪未執行')
    expect(graph.textContent).toContain('2.1 Reverse engineering')
    const gates = screen.getByTestId('kt-gates')
    expect(gates.textContent).toContain('40/82')
    expect(screen.getByText('本輪使用的資源')).toBeInTheDocument()
    expect(screen.queryByTestId('kt-saving')).toBeNull()
  })

  test('a gate waits for the person: 核准 Scope posts the answer with the note', async () => {
    const user = userEvent.setup()
    setApiRoutes({ [BOARD]: () => aidlcBoard(true), 'POST /api/apps/agent-rd-team/runs/*': () => ({ ok: true }) })
    render(<TeamPage pollMs={60_000} />)
    const gate = await screen.findByTestId('kt-gate')
    await user.click(within(gate).getByRole('button', { name: /核准 Scope/ }))
    const dialog = await screen.findByTestId('kt-gate-dialog') // in the page: the desktop app has no window.prompt
    await user.type(within(dialog).getByLabelText('意見'), 'Skip STORE-4 this time')
    await user.click(within(dialog).getByRole('button', { name: '確認核准' }))
    await waitFor(() =>
      expect(apiCalls.find((c) => c.method === 'POST')).toMatchObject({ path: expect.stringMatching(/\/runs\/[^/]+\/gate$/), body: { role: 'scope', decision: 'approve', note: 'Skip STORE-4 this time' } }),
    )
  })
})

describe('a gate where the team offers Discuss and the role put questions to the person', () => {
  const asked = (gate: 'pending' | 'discussing' = 'pending') => {
    const b = aidlcBoard(true)
    const scope = b.run!.roles.find((l) => l.key === 'scope')!
    Object.assign(scope, {
      gate, can_discuss: true,
      questions: [
        { id: '1', q: 'How does the assistant communicate?', options: [{ key: 'A', text: 'In-house rules' }, { key: 'B', text: 'External LLM' }], recommend: 'A', why: 'Stays in the company' },
        { id: '2', q: 'Use Little Peach as the avatar?', options: [{ key: 'A', text: 'Use' }, { key: 'B', text: 'Do not use' }], recommend: 'B', why: '' },
      ],
      talk: [{ who: 'person', text: 'Why not for question 2?', at: 1, changed: null }, { who: 'agent', text: 'BR-4 does not list the avatar case.', at: 2, changed: false }],
    })
    b.run!.gate_discuss = true
    return b
  }

  test('Approve · Discuss · Send back under it; Discuss sends what the person asks, the gate stays', async () => {
    const user = userEvent.setup()
    setApiRoutes({ [BOARD]: () => asked(), 'POST /api/apps/agent-rd-team/runs/*': () => ({ ok: true }) })
    render(<TeamPage pollMs={60_000} />)
    const gate = await screen.findByTestId('kt-gate')
    expect(within(gate).getAllByRole('button').map((b) => b.textContent)).toEqual(['✓ 核准 Scope', '討論', '退回'])
    await user.click(within(gate).getByRole('button', { name: '討論' }))
    const dialog = await screen.findByTestId('kt-gate-dialog')
    expect(within(dialog).getByText('討論 Scope')).toBeInTheDocument()
    const talk = within(dialog).getByTestId('kt-gate-talk')
    expect(talk.textContent).toContain('你Why not for question 2?')
    expect(talk.textContent).toContain('BR-4 does not list the avatar case.')
    expect(within(dialog).queryByTestId('kt-gate-questions')).toBeNull() // the questions are answered when approving
    await user.click(within(dialog).getByRole('button', { name: '送出' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('請輸入想詢問或討論的內容')
    await user.type(within(dialog).getByLabelText('討論'), 'What if we use Little Peach?')
    await user.click(within(dialog).getByRole('button', { name: '送出' }))
    await waitFor(() => expect(apiCalls.find((c) => c.method === 'POST')).toMatchObject({ body: { role: 'scope', decision: 'discuss', note: 'What if we use Little Peach?' } }))
  })

  test('Approve answers each question: its recommendation picked first, another choice marked, Other needs words', async () => {
    const user = userEvent.setup()
    setApiRoutes({ [BOARD]: () => asked(), 'POST /api/apps/agent-rd-team/runs/*': () => ({ ok: true }) })
    render(<TeamPage pollMs={60_000} />)
    await user.click(within(await screen.findByTestId('kt-gate')).getByRole('button', { name: /核准 Scope/ }))
    const qs = within(await screen.findByTestId('kt-gate-dialog')).getByTestId('kt-gate-questions')
    const q1 = within(qs).getByRole('group', { name: '決策 1' })
    const q2 = within(qs).getByRole('group', { name: '決策 2' })
    expect(within(q1).getByRole('radio', { name: /A\. In-house rules/ })).toBeChecked()
    expect(within(q2).getByRole('radio', { name: /B\. Do not use/ })).toBeChecked()
    await user.click(within(q2).getByRole('radio', { name: /A\. Use/ }))
    expect(q2.textContent).toContain('與建議不同（B)')
    await user.click(within(q1).getByRole('radio', { name: '其他' }))
    await user.click(screen.getByRole('button', { name: '確認核准' }))
    expect(screen.getByRole('alert')).toHaveTextContent('決策 1 已選「其他」，請填寫你的決定')
    await user.type(within(q1).getByLabelText('決策 1：其他答案'), 'Rules first, evaluate next term')
    await user.click(screen.getByRole('button', { name: '確認核准' }))
    await waitFor(() => expect(apiCalls.find((c) => c.method === 'POST')).toMatchObject({
      body: { role: 'scope', decision: 'approve', answers: { 1: { choice: 'other', text: 'Rules first, evaluate next term' }, 2: { choice: 'A', text: '' } } },
    }))
  })

  test('while the role answers, the gate says so and offers nothing to click', async () => {
    setApiRoutes({ [BOARD]: () => asked('discussing') })
    render(<TeamPage pollMs={60_000} />)
    const gate = await screen.findByTestId('kt-gate')
    expect(gate.textContent).toBe('討論中 · 回覆中')
    expect(within(gate).queryByRole('button')).toBeNull()
  })
})

describe('The 14 official AI-DLC experts', () => {
  test('all 14 are shown, each in one of four states: at work, called, not its turn yet, not on this team', async () => {
    const { render: r, screen: s, within: w } = await import('@testing-library/react')
    const { ExpertStrip } = await import('./Header')
    const { aidlcBoard } = await import('../test/fixtures')
    const run = aidlcBoard(false).run!
    r(<ExpertStrip run={run} />)
    const strip = s.getByTestId('kt-experts')
    const items = w(strip).getAllByRole('listitem')
    expect(items).toHaveLength(14)
    const states = new Set(items.map((li) => li.getAttribute('data-state')))
    expect(states.has('none')).toBe(true) // e.g. AWS platform: no task on this team, shown greyed
    for (const li of items) expect(['執行中', '已派工', '待命', '未參與']).toContain(li.querySelector('small')?.textContent)
  })

  test("a company's own copies of the official experts are those experts; only a truly new one is custom", async () => {
    const { render: r, screen: s, within: w } = await import('@testing-library/react')
    const { ExpertStrip } = await import('./Header')
    const { officialOf } = await import('./format')
    const { aidlcBoard } = await import('../test/fixtures')
    expect([officialOf('luming-architect-agent'), officialOf('luming-motion-agent'), officialOf('aidlc-architect-agent')]).toEqual(['aidlc-architect-agent', '', 'aidlc-architect-agent'])
    const run = { ...aidlcBoard(false).run!, crew_members: ['luming-architect-agent', 'luming-operations-agent', 'luming-recruit-agent'] }
    r(<ExpertStrip run={run} />)
    const strip = s.getByTestId('kt-experts')
    const joined = w(strip).getAllByRole('listitem').filter((li) => li.getAttribute('data-state') === 'joined')
    expect(joined.map((li) => li.querySelector('b')?.textContent)).toEqual(['luming-recruit']) // on the page, nothing to do this time
    expect(strip.textContent).toContain('+ 1 位自訂成員')
  })
})
