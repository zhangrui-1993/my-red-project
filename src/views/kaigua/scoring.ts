import { DIMENSIONS, QUESTIONS, TIERS } from './data'
import type { DimensionKey, DimensionScore, TestResult, Tier } from './types'

const MIN_SCORE = 1
const MAX_SCORE = 4
const TIER_ORDER = [...TIERS].sort((a, b) => b.min - a.min)

/** 按维度缓存题目，避免每次计算重复过滤 */
const QUESTIONS_BY_DIM: Record<DimensionKey, typeof QUESTIONS> = {
  drive: QUESTIONS.filter((q) => q.dim === 'drive'),
  radar: QUESTIONS.filter((q) => q.dim === 'radar'),
  bounce: QUESTIONS.filter((q) => q.dim === 'bounce'),
  leverage: QUESTIONS.filter((q) => q.dim === 'leverage'),
}

/** 把 1–4 的原始选项分换算成 0–100 的引擎值 */
function toPercent(value: number): number {
  return Math.round(((value - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100)
}

function safeScore(scores: number[], id: number): number {
  const raw = scores[id - 1] ?? MIN_SCORE
  return Math.max(MIN_SCORE, Math.min(MAX_SCORE, raw || MIN_SCORE))
}

/** 根据 10 个答案计算开挂指数、四维引擎与开挂年龄档位 */
export function calcResult(scores: number[]): TestResult {
  const dims: DimensionScore[] = DIMENSIONS.map((dim) => {
    const list = QUESTIONS_BY_DIM[dim.key]
    const sum = list.reduce((acc, q) => acc + safeScore(scores, q.id), 0)
    const value = toPercent(sum / list.length)
    const text = value >= 70 ? dim.high : value >= 45 ? dim.mid : dim.low
    return { key: dim.key, name: dim.name, icon: dim.icon, value, text }
  })

  const index = Math.round(dims.reduce((sum, d) => sum + d.value, 0) / dims.length)
  const ranked = [...dims].sort((a, b) => b.value - a.value)
  const dominant = ranked[0]
  const weakest = ranked[ranked.length - 1]
  const tier = TIER_ORDER.find((t) => index >= t.min) ?? TIERS[TIERS.length - 1]

  const verdict = `你的「${dominant.name}」把开挂指数推到了 ${index}%，在${tier.age}前后最有希望进入加速带；而「${weakest.name}」是你目前最短的一块板——补上它，你的开挂时刻可以再提前一点。`

  return { index, tier, dims, dominant, weakest, verdict }
}

/** 可粘贴到聊天框的纯文本结果 */
export function buildShareText(result: TestResult): string {
  const dims = result.dims.map((d) => `${d.icon}${d.name} ${d.value}%`).join(' / ')
  const tier: Tier = result.tier
  return [
    '你的人生开挂在几岁？',
    `开挂年龄：${tier.name}（${tier.title}）`,
    `开挂指数 ${result.index}% · 主导引擎「${result.dominant.name}」`,
    `人设签名：${tier.signature}`,
    '',
    dims,
    '',
    `一句话诊断：${result.verdict}`,
    `体质解读：${tier.constitution}`,
    `下一步：${tier.tips[0]}`,
    '—— 10 题对照 5 档人生加速时刻',
    '娱乐向趣味测试，结果仅供参考，不构成心理诊断。',
  ].join('\n')
}
