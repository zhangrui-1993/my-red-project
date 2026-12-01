/** 大女主四维：决断、韧性、格局、感召 */
export type DimensionKey = 'decision' | 'resilience' | 'vision' | 'influence'

/** 选项字母 */
export type OptionKey = 'A' | 'B' | 'C' | 'D'

/** 单个选项：每题独立撰写，score 越大越接近该维度的「大女主特质」 */
export interface Option {
  key: OptionKey
  label: string
  /** 1–4，越大该特质越鲜明 */
  score: number
  /** 选项副文案：补一层语气 */
  hint: string
  /** 选中后弹出的即时吐槽 */
  quip: string
}

/** 单道情境题 */
export interface Question {
  id: number
  dim: DimensionKey
  /** 场景标签 */
  scene: string
  /** 场景 emoji */
  icon: string
  text: string
  /** 题目下方的小情境 */
  lead: string
  options: Option[]
}

/** 维度定义与分档解读 */
export interface Dimension {
  key: DimensionKey
  name: string
  icon: string
  intro: string
  high: string
  mid: string
  low: string
  /** 结果关键词 */
  keyword: string
}

/** 一位古代奇女子的人设档案 */
export interface Woman {
  id: string
  name: string
  era: string
  /** 人设称号 */
  title: string
  icon: string
  badge: string
  traits: string[]
  /** 一句话成就 */
  achievement: string
  /** 具体成就 */
  achievements: string[]
  /** 决断 / 韧性 / 格局 / 感召 四个维度的典型值（0–100） */
  profile: [number, number, number, number]
  /** 人设签名 */
  signature: string
  /** 高光时刻 */
  quote: string
  /** 名场面回放：3 条具体画面 */
  scenes: string[]
  /** 旁人视角 */
  teammate: string
  /** 暗面提醒 */
  darkSide: string
  /** 大女主之路三步 */
  path: [string, string, string]
}

/** 单维得分结果 */
export interface DimensionScore {
  key: DimensionKey
  name: string
  icon: string
  value: number
  text: string
}

export interface Match {
  woman: Woman
  distance: number
  similarity: number
}

/** 完整测试结果 */
export interface TestResult {
  /** 大女主指数：四维平均 */
  index: number
  /** 与匹配人物的相似指数 */
  similarity: number
  woman: Woman
  runnerUp: Match
  dims: DimensionScore[]
  dominant: DimensionScore
  weakest: DimensionScore
  keywords: string[]
  verdict: string
}

/** 步骤 */
export type TestStep = 'intro' | 'quiz' | 'loading' | 'result'
