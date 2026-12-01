/** 安全感五维度标识 */
export type DimensionKey = 'emotion' | 'confirm' | 'boundary' | 'loss' | 'depend'

/** 选项字母 */
export type OptionKey = 'A' | 'B' | 'C' | 'D'

/** 单道情境题 */
export interface Question {
  /** 题号，从 1 开始 */
  id: number
  text: string
  dim: DimensionKey
}

/** 答案选项（四档李克特量表，1–4 分） */
export interface Option {
  key: OptionKey
  label: string
  score: number
}

/** 维度定义与三档解读文案 */
export interface Dimension {
  key: DimensionKey
  name: string
  /** 结果页副标题：这一维在测什么 */
  intro: string
  /** ≥70 分 */
  high: string
  /** 45–69 分 */
  mid: string
  /** <45 分 */
  low: string
}

/** 结果档位 */
export interface Level {
  /** 该档最高总分（含） */
  max: number
  name: string
  badge: string
  slogan: string
  desc: string[]
  quote: string
  tips: string[]
}

/** 某一维的得分结果 */
export interface DimensionScore {
  key: DimensionKey
  name: string
  /** 0–100 */
  value: number
  /** 按分值取到的解读文案 */
  text: string
}

/** 完整测试结果 */
export interface TestResult {
  /** 原始总分 15–60 */
  total: number
  /** 恋爱脑指数 0–100 */
  index: number
  level: Level
  dims: DimensionScore[]
  keywords: string[]
  /** 得分最高的一维，用于一句话总结 */
  dominant: DimensionScore
}

/** 步骤 */
export type TestStep = 'intro' | 'quiz' | 'loading' | 'result'
