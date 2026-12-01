import { DIMENSIONS, DIM_KEYWORDS, LEVELS, MAX_TOTAL, MIN_TOTAL, OPTIONS, QUESTIONS } from './data'
import type { DimensionScore, TestResult } from './types'

const MIN_SCORE = OPTIONS[0].score
const MAX_SCORE = OPTIONS[OPTIONS.length - 1].score

/**
 * 根据每题得分计算完整结果。
 * @param scores 长度 15 的数组，元素为 1–4 分；缺省按最低分处理
 */
export function calcResult(scores: number[]): TestResult {
  const total = scores.reduce((sum, value) => sum + value, 0)
  const index = Math.round(((total - MIN_TOTAL) / (MAX_TOTAL - MIN_TOTAL)) * 100)
  const level = LEVELS.find((item) => total <= item.max) ?? LEVELS[LEVELS.length - 1]

  const dims: DimensionScore[] = DIMENSIONS.map((dim) => {
    const list = QUESTIONS.filter((q) => q.dim === dim.key)
    const sum = list.reduce((acc, q) => acc + (scores[q.id - 1] ?? MIN_SCORE), 0)
    const avg = sum / list.length
    const value = Math.round((avg / MAX_SCORE) * 100)
    const text = value >= 70 ? dim.high : value >= 45 ? dim.mid : dim.low
    return { key: dim.key, name: dim.name, value, text }
  })

  const ranked = [...dims].sort((a, b) => b.value - a.value)
  const keywords = [
    DIM_KEYWORDS[ranked[0].key][0],
    DIM_KEYWORDS[ranked[1].key][0],
    DIM_KEYWORDS[ranked[ranked.length - 1].key][1],
  ]

  return { total, index, level, dims, keywords, dominant: ranked[0] }
}

/** 可粘贴到聊天框的纯文本结果 */
export function buildShareText(result: TestResult): string {
  const dims = result.dims.map((d) => `${d.name} ${d.value}%`).join(' / ')
  return [
    '恋爱脑程度测试｜我的安全感报告',
    `恋爱脑指数 ${result.index}% · ${result.level.name}（${result.level.badge}）`,
    result.level.slogan,
    '',
    dims,
    '',
    `「${result.level.quote}」`,
    '—— 15 题看清你的安全感',
  ].join('\n')
}
