import { COMMON_TEXT, DIMENSIONS } from '@/data/constants'
import { PERSONAS, PERSONA_ORDER } from '@/data/personas'
import { QUESTIONS } from '@/data/questions'
import type { GenderPreference, SoulResult } from '@/types'

const GENDER_BY_PREF: Record<GenderPreference, '男' | '女' | null> = {
  female: '女',
  male: '男',
  any: null,
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** 把每道题的选择累加成人物得分 */
function tally(answers: (number | null)[]) {
  const scores: Record<string, number> = {}
  PERSONA_ORDER.forEach((key) => {
    scores[key] = 0
  })

  answers.forEach((answer, index) => {
    if (answer === null) return
    const option = QUESTIONS[index]?.options[answer]
    if (!option) return
    option.effects.forEach((effect) => {
      if (effect.persona in scores) scores[effect.persona] += effect.weight
    })
  })

  return PERSONA_ORDER.map((key) => [key, scores[key]] as [string, number]).sort((a, b) => b[1] - a[1])
}

/**
 * 根据作答结果计算人物匹配结果。
 * 与原始站点算法一致：先按偏好过滤候选池，再取前三名，
 * 契合度由第一名与全场第二名的分差占比换算，限制在 76% ~ 97%。
 */
export function buildResult(
  answers: (number | null)[],
  genderPref: GenderPreference,
): SoulResult | null {
  if (answers.some((answer) => answer === null)) return null

  const all = tally(answers)
  const wanted = GENDER_BY_PREF[genderPref]
  const pool = wanted ? all.filter(([key]) => PERSONAS[key].gender === wanted) : all.slice()

  const top = pool[0] ?? all[0]
  const backup = all.filter(([key]) => key !== top[0])
  const second = pool[1] ?? backup[0] ?? top
  const third = pool[2] ?? backup.find(([key]) => key !== second[0]) ?? second

  const primary = PERSONAS[top[0]]
  const secondPersona = PERSONAS[second[0]]
  const thirdPersona = PERSONAS[third[0]]

  const totalAll = all.reduce((sum, [, score]) => sum + score, 0)
  const leadRatio = (top[1] - (backup[0]?.[1] ?? top[1])) / (totalAll || 1)
  const match = clamp(Math.round(76 + leadRatio * 100), 76, 97)

  const dims = DIMENSIONS.map((label, index) => {
    const base = primary.dims[index]
    const bump = Math.round((secondPersona.dims[index] - base) * 0.14 + (thirdPersona.dims[index] - base) * 0.07)
    return { label, value: clamp(base + bump, 20, 100) }
  })

  const dominant = [...dims].sort((a, b) => b.value - a.value)[0].label
  const top3 = [...dims].sort((a, b) => b.value - a.value).slice(0, 3)
  const commonTitles = ['第一底色', '隐藏天赋', '长期优势']

  const subTitle =
    '你的历史人物匹配结果' +
    (genderPref === 'female' ? ' · 女性人物优先' : genderPref === 'male' ? ' · 男性人物优先' : '')

  const portrait =
    primary.portrait +
    ' 你的气质里还带着几分' +
    secondPersona.name +
    '的影子：' +
    secondPersona.tags.slice(0, 2).join('、') +
    '。当「' +
    primary.tags[0] +
    '」遇上「' +
    secondPersona.tags[0] +
    '」，你既' +
    primary.tags[1] +
    '，也不失' +
    secondPersona.tags[1] +
    '，这就是你最独特的组合。'

  const common = top3.map((point, index) => ({
    title: `${commonTitles[index]} · ${point.label}`,
    body: `${COMMON_TEXT[point.label]}这也是你与${primary.name}最接近的一层性格底色。`,
  }))

  const reality =
    primary.scenario +
    ' 放到今天：你适合' +
    primary.role +
    '。别人怀念你的，往往不是你做对了哪一步，而是你在场时大家都更稳。'

  const risk =
    '当「' +
    primary.tags[0] +
    '」被过度使用时，你可能会把它变成唯一答案。尤其在压力状态下，记得检查自己是否忽略了关系、节奏或新的证据。'

  return {
    primary,
    second: secondPersona,
    third: thirdPersona,
    match,
    dims,
    dominant: `主导维度：${dominant}`,
    subTitle,
    portrait,
    reality,
    risk,
    common,
    lines: [...primary.quotes],
  }
}
