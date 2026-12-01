import { DIMENSIONS, QUESTIONS, WOMEN } from './data'
import type { DimensionScore, Match, TestResult } from './types'

const MIN_SCORE = 1
const MAX_SCORE = 4
const DIM_KEYS = ['decision', 'resilience', 'vision', 'influence'] as const

/** 把 1–4 的原始选项分换算成 0–100 的维度值 */
function toPercent(value: number): number {
  return Math.round(((value - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100)
}

function safeScore(scores: number[], id: number): number {
  const raw = scores[id - 1] ?? MIN_SCORE
  return Math.max(MIN_SCORE, Math.min(MAX_SCORE, raw || MIN_SCORE))
}

/** 根据 24 个答案计算大女主指数、四维档案与最像的奇女子 */
export function calcResult(scores: number[]): TestResult {
  const dims: DimensionScore[] = DIMENSIONS.map((dim) => {
    const list = QUESTIONS.filter((q) => q.dim === dim.key)
    const sum = list.reduce((acc, q) => acc + safeScore(scores, q.id), 0)
    const value = toPercent(sum / list.length)
    const text = value >= 70 ? dim.high : value >= 45 ? dim.mid : dim.low
    return { key: dim.key, name: dim.name, icon: dim.icon, value, text }
  })

  const index = Math.round(dims.reduce((sum, d) => sum + d.value, 0) / dims.length)
  const ranked = [...dims].sort((a, b) => b.value - a.value)
  const dominant = ranked[0]
  const weakest = ranked[ranked.length - 1]

  const matches: Match[] = WOMEN.map((woman) => {
    const squared = DIM_KEYS.reduce((sum, key, i) => {
      const mine = dims.find((d) => d.key === key)?.value ?? 50
      const delta = mine - woman.profile[i]
      return sum + delta * delta
    }, 0)
    const distance = Math.sqrt(squared / DIM_KEYS.length)
    const similarity = Math.max(42, Math.min(98, Math.round(100 - distance * 0.8)))
    return { woman, distance, similarity }
  }).sort((a, b) => a.distance - b.distance || b.similarity - a.similarity)

  const best = matches[0]
  const verdict = `你的「${dominant.name}」把大女主指数推到了 ${index}%，性格底色最像${best.woman.name}的「${best.woman.title}」；而「${weakest.name}」是你目前最短的那块板——补上它，你的路会宽一圈。`

  return {
    index,
    similarity: best.similarity,
    woman: best.woman,
    runnerUp: matches[1],
    dims,
    dominant,
    weakest,
    keywords: best.woman.traits.slice(0, 3),
    verdict,
  }
}

/** 可粘贴到聊天框的纯文本结果 */
export function buildShareText(result: TestResult): string {
  const dims = result.dims.map((d) => `${d.icon}${d.name} ${d.value}%`).join(' / ')
  return [
    '大女主之路｜我的奇女子档案',
    `大女主指数 ${result.index}% · 与${result.woman.name}相似 ${result.similarity}%（${result.woman.title}）`,
    `人设签名：${result.woman.signature}`,
    '',
    dims,
    '',
    `一句话诊断：${result.verdict}`,
    `她的成就：${result.woman.achievement}`,
    `我的下一步：${result.woman.path[0]}`,
    '—— 24 题对照 10 位古代奇女子',
    '娱乐向趣味测试，结果仅供参考，不构成心理诊断。',
  ].join('\n')
}
