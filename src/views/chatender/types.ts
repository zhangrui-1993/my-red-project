/** 聊天终结者四个维度 */
export type DimensionKey = 'reply' | 'pause' | 'empathy' | 'redirect'

/** 选项字母 */
export type OptionKey = 'A' | 'B' | 'C' | 'D'

/** 单个选项：每题独立撰写，score 越大越像「聊天终结者」 */
export interface Option {
  key: OptionKey
  label: string
  /** 1–4，越大越「终结话题」 */
  score: number
  /** 选项副文案：补一层语气，避免四个选项干巴巴 */
  hint: string
  /** 选中后弹出的即时吐槽：让每次点击都有回应 */
  quip: string
}

/** 单道情境题 */
export interface Question {
  id: number
  dim: DimensionKey
  /** 场景标签，如「群聊现场」 */
  scene: string
  /** 场景 emoji */
  icon: string
  text: string
  /** 题目下方的小情境描述 */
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
}

/** 结果档位 */
export interface Level {
  /** 该档指数上限（含） */
  max: number
  name: string
  icon: string
  badge: string
  slogan: string
  /** 一句话人设 */
  persona: string
  desc: string[]
  quote: string
  /** 名场面回放：3 条具体画面 */
  scenes: string[]
  /** 队友视角的吐槽 */
  teammate: string
  /** 人设签名，可直接复制发朋友圈 */
  signature: string
  tips: string[]
}

/** 单维得分结果 */
export interface DimensionScore {
  key: DimensionKey
  name: string
  icon: string
  value: number
  text: string
}

/** 完整测试结果 */
export interface TestResult {
  total: number
  index: number
  level: Level
  dims: DimensionScore[]
  keywords: string[]
  dominant: DimensionScore
  weakest: DimensionScore
  /** 综合诊断：一句话说清「你为什么会把天聊死」 */
  verdict: string
  /** 聊天续航指数：越接近 100 越会聊天 */
  vitality: number
}

/** 步骤 */
export type TestStep = 'intro' | 'quiz' | 'loading' | 'result'
