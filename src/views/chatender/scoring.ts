import { DIMENSIONS, DIM_KEYWORDS, LEVELS, QUESTIONS } from './data'
import type { DimensionScore, TestResult } from './types'

const MIN_SCORE = 1
const MAX_SCORE = 4
const MIN_TOTAL = QUESTIONS.length * MIN_SCORE
const MAX_TOTAL = QUESTIONS.length * MAX_SCORE

/** 根据每题得分计算完整结果；scores 元素为 1–4，缺省按最低分处理 */
export function calcResult(scores: number[]): TestResult {
  const total = scores.reduce((sum, value) => sum + value, 0)
  const index = Math.round(((total - MIN_TOTAL) / (MAX_TOTAL - MIN_TOTAL)) * 100)
  const level = LEVELS.find((item) => index <= item.max) ?? LEVELS[LEVELS.length - 1]

  const dims: DimensionScore[] = DIMENSIONS.map((dim) => {
    const list = QUESTIONS.filter((q) => q.dim === dim.key)
    const sum = list.reduce((acc, q) => acc + (scores[q.id - 1] ?? MIN_SCORE), 0)
    const avg = sum / list.length
    const value = Math.round(((avg - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100)
    const text = value >= 70 ? dim.high : value >= 45 ? dim.mid : dim.low
    return { key: dim.key, name: dim.name, icon: dim.icon, value, text }
  })

  const ranked = [...dims].sort((a, b) => b.value - a.value)
  const dominant = ranked[0]
  const weakest = ranked[ranked.length - 1]
  const keywords = [
    DIM_KEYWORDS[dominant.key][0],
    DIM_KEYWORDS[ranked[1].key][0],
    DIM_KEYWORDS[weakest.key][1],
  ]

  const verdictTail = index >= 70
    ? '好消息是，这不是性格缺陷，只是一套用顺手的聊天习惯。'
    : index >= 40
      ? '你的聊天风格有省电模式，也有在线的时候，属于看人下菜型。'
      : '你天生就知道怎么让对话继续往下走，这是很稀缺的能力。'
  const verdict = `你的「${dominant.name}」把终结指数拉到了 ${index}%，而「${weakest.name}」是你少数还能好好说话的地方。${verdictTail}`

  return {
    total,
    index,
    level,
    dims,
    keywords,
    dominant,
    weakest,
    verdict,
    vitality: 100 - index,
  }
}

/** 可粘贴到聊天框的纯文本结果 */
export function buildShareText(result: TestResult): string {
  const dims = result.dims.map((d) => `${d.icon}${d.name} ${d.value}%`).join(' / ')
  return [
    '聊天终结者指数｜我的聊天报告',
    `终结者指数 ${result.index}% · ${result.level.name}（${result.level.badge}）`,
    result.level.slogan,
    `人设：${result.level.persona}`,
    '',
    dims,
    '',
    `「${result.level.quote}」`,
    `签名：${result.level.signature}`,
    '',
    result.verdict,
    '—— 16 题看清你的聊天体质',
    '娱乐向趣味测试，结果仅供参考，不构成心理诊断。',
  ].join('\n')
}
