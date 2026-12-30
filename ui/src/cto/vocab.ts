/** Localized display labels for the CTO view's English API and saved records. */
const LABEL: Readonly<Record<string, string>> = {
  Backlog: '待處理',
  'New app': '新應用程式',
  'New feature': '新功能',
  Fix: '修正',
  Small: '小型',
  Medium: '中型',
  Large: '大型',
  Ideation: '構想',
  Inception: '啟動',
  Construction: '建置',
  Operation: '營運',
  Delivered: '已交付',
  Scope: '範圍',
  Requirements: '需求',
  Plan: '計畫',
  'Build start': '開始建置',
  Release: '發佈',
  Lessons: '經驗回顧',
  Security: '安全',
  'Sign-off': '簽核',
  Approved: '已核准',
  'Sent back': '已退回',
  Signed: '已簽核',
  'Awaiting approval': '等待核准',
  'Agent working': '代理執行中',
  'Set up repository': '建立儲存庫',
  Rework: '重做',
  'Deployed locally': '已部署至本機',
  'No further comment': '無其他意見',
  'One more round': '再做一輪',
}

export function word(text: string | null | undefined): string {
  if (!text) return ''
  if (Object.hasOwn(LABEL, text)) return LABEL[text]
  const [lead, rest] = text.split(' · ', 2)
  if (lead === 'Awaiting approval' && rest) return `等待核准 · ${word(rest)}`
  if (text.endsWith(': awaiting approval')) return `${word(text.slice(0, -': awaiting approval'.length))}：等待核准`
  if (text.endsWith(' gate')) return `${word(text.slice(0, -' gate'.length))}關卡`
  for (const verb of ['Approved', 'Sent back']) {
    if (text.startsWith(`${verb} `)) return `${LABEL[verb]} ${word(text.slice(verb.length + 1))}`
  }
  return text
}

export const segLabel = word
export const decisionLabel = word
