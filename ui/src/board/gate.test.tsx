import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { RoutePick, RouteRole } from '../types'
import { GateDialog, TeamPick } from './Header'

test('Fill in the preset comment puts the demo note in, and Confirm approval sends what is in the box', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn(async () => {})
  render(<GateDialog label="Plan" decision="approve" preset="Approved. Show Only N left when stock is below 5." onConfirm={onConfirm} onCancel={() => {}} />)
  await user.click(screen.getByRole('button', { name: '帶入預設意見' }))
  expect(screen.getByLabelText('意見')).toHaveValue('Approved. Show Only N left when stock is below 5.')
  expect(screen.queryByRole('button', { name: '帶入預設意見' })).toBeNull()
  await user.click(screen.getByRole('button', { name: '確認核准' }))
  expect(onConfirm).toHaveBeenCalledWith('Approved. Show Only N left when stock is below 5.')
})

test('a review gate shows the review, and Send back fills in its own preset (who is sent back, and why)', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn(async () => {})
  const back = 'Sent back on the risk notes.\nSend back: Frontend #2. Add one line about data use to the draw records page.'
  render(<GateDialog label="Compliance" decision="revise" preset={back} report="ready to deliver: 2 non-blocking risk notes" onConfirm={onConfirm} onCancel={() => {}} />)
  expect(screen.getByText(/ready to deliver: 2 non-blocking risk notes/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '帶入預設意見' }))
  await user.click(screen.getByRole('button', { name: '確認退回' }))
  expect(onConfirm).toHaveBeenCalledWith(back.trim())
})

test('over a review that still says changes needed, approving is overruling it: it takes a reason', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn(async () => {})
  render(<GateDialog label="Release" decision="approve" overrule report="changes needed：F-1 price-adjustment refund above 300,000" onConfirm={onConfirm} onCancel={() => {}} />)
  expect(screen.getByText('仍要核准 Release')).toBeInTheDocument()
  expect(screen.getByText('審查仍要求修改：')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '確認推翻審查並核准' }))
  expect(onConfirm).not.toHaveBeenCalled()
  expect(screen.getByRole('alert')).toHaveTextContent('如要推翻審查結果，請填寫理由。')
  await user.type(screen.getByLabelText('意見'), 'I accept the risk; finance reviews after the campaign')
  await user.click(screen.getByRole('button', { name: '確認推翻審查並核准' }))
  expect(onConfirm).toHaveBeenCalledWith('I accept the risk; finance reviews after the campaign')
})

test('sending it back over such a review needs no note: the members the review named do one more round', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn(async () => {})
  render(<GateDialog label="Release" decision="revise" overrule report="changes needed：F-1" onConfirm={onConfirm} onCancel={() => {}} />)
  expect(screen.getByText('退回 Release 再做一輪')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '確認退回' }))
  expect(onConfirm).toHaveBeenCalledWith('')
})

test('a gate shows the documents of its stage, and in a discussion what each side said and whether it changed its documents', async () => {
  const user = userEvent.setup()
  const onOpen = vi.fn()
  render(<GateDialog label="Build start" who="Requirements" decision="discuss" outputs={[{ key: 'architect', title: 'Architect', icon: 'architect', onOpen }, { key: 'pm', title: 'Requirements', icon: 'pm', onOpen }]}
    talk={[{ who: 'person', text: 'Why are the interfaces not paginated?', at: 1, changed: null }, { who: 'agent', text: 'There are only 20 products; changed to pagination.', at: 2, changed: true }]} onConfirm={async () => {}} onCancel={() => {}} />)
  expect(screen.getByText('討論 Build start')).toBeInTheDocument()
  expect(screen.getByText(/Requirements 會回覆/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /Architect ↗/ }))
  expect(onOpen).toHaveBeenCalled()
  const talk = screen.getByTestId('kt-gate-talk')
  expect(within(talk).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['你Why are the interfaces not paginated?', 'RequirementsThere are only 20 products; changed to pagination.（已修改文件）'])
  expect(screen.queryByRole('button', { name: '帶入預設意見' })).toBeNull()
})

test('the proposal at the Requirements gate says whom it leaves out this run', () => {
  render(<GateDialog label="Requirements" decision="approve" split={[{ key: 'backend1', title: 'Backend development #1', icon: 'backend', assignment: 'Price engine' }]} skips={[{ key: 'motion', title: 'Motion designer', why: 'This time only prices change; the page does not move' }]} onConfirm={async () => {}} onCancel={() => {}} />)
  const out = screen.getByTestId('kt-gate-skips')
  expect(within(out).getByText(/本輪不參與： This time only prices change; the page does not move/)).toBeInTheDocument()
  expect(within(out).getByText(/這些成員和他們負責的檢查都會略過/)).toBeInTheDocument()
})

test('the start form says an optional post whose member is not on Crew sits the run out; another is stood in for', () => {
  const role = (key: string, title: string, member: string, extra: Partial<RouteRole> = {}): RouteRole =>
    ({ key, title, phase: 'construction', stage: '3.5 Code generation', aidlc_agent: member, member, icon: key, assignment: '', gate: false, on_crew: false, ...extra })
  const pick = {
    team: { file: 'team-promo.json', name: 'Larkspur Outfitters R&D team · Black Friday sale', scope: 'mvp', keywords: [], priority: 35, fallback: false, official_stages: null, needs_source: false, starter: 'starters/mall', source: null,
      roles: [role('motion', 'Motion designer', 'larkspur-motion-agent', { optional: true }), role('tester', 'Test engineer', 'aidlc-quality-agent')], agents: [], stages: [], extra_stages: [], extra_note: '' },
    matched: ['Black Friday'], why: '', others: [], roster: [], teams: [],
  } as RoutePick
  render(<TeamPick pick={pick} />)
  expect(screen.getByTestId('kt-pick-unhired')).toHaveTextContent('Motion designer 尚未加入 Crew，本輪不參與（請先將 larkspur-motion-agent 加入 Crew Agents，再將需求交給團隊）')
  expect(screen.getByText(/Test engineer 尚未加入團隊/)).toHaveTextContent('若未新增，輪到該角色時會暫停等待')
})

const LESSONS = [
  { key: 'A', text: 'Mask all personal data; do not wait for review to send it back' },
  { key: 'B', text: 'Write interfaces.md first, then touch the frontend' },
]

test('a multiple-choice question is ticked, not picked: the ticked keys go with Approve', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn(async () => {})
  const questions = [{ id: '1', q: 'Which lessons should be kept?', options: LESSONS, recommend: '', why: 'Not ticked, not recorded', multi: true }]
  render(<GateDialog label="Lessons" decision="approve" questions={questions} onConfirm={onConfirm} onCancel={() => {}} />)
  const boxes = within(screen.getByTestId('kt-gate-questions')).getAllByRole('checkbox')
  expect(boxes).toHaveLength(2)
  expect(boxes.every((b) => !(b as HTMLInputElement).checked)).toBe(true) // nothing is ticked for the person
  expect(screen.getByText(/未勾選就不會記錄/)).toBeInTheDocument()
  expect(screen.queryByRole('radio')).toBeNull() // no Other, no recommendation: a tick is all there is
  await user.click(screen.getByRole('checkbox', { name: /A\. Mask all personal data/ }))
  expect(screen.getByText(/1 項已選/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '確認核准' }))
  expect(onConfirm).toHaveBeenCalledWith('', undefined, { '1': { choice: '', text: '', choices: ['A'] } })
})

test('ticking a box again takes the tick back, and ticking none approves with none', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn(async () => {})
  const questions = [{ id: '1', q: 'Which lessons should be kept?', options: LESSONS, recommend: '', why: '', multi: true }]
  render(<GateDialog label="Lessons" decision="approve" questions={questions} onConfirm={onConfirm} onCancel={() => {}} />)
  const b = screen.getByRole('checkbox', { name: /B\. Write interfaces.md first/ })
  await user.click(b)
  await user.click(b)
  expect(b).not.toBeChecked()
  await user.click(screen.getByRole('button', { name: '確認核准' }))
  expect(onConfirm).toHaveBeenCalledWith('', undefined, { '1': { choice: '', text: '', choices: [] } })
})
