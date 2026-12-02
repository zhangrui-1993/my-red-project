/** 开挂四个加速引擎：自驱、嗅觉、反弹、借力 */
export type DimensionKey = 'drive' | 'radar' | 'bounce' | 'leverage'

/** 选项字母 */
export type OptionKey = 'A' | 'B' | 'C' | 'D'

/** 单个选项：每题独立撰写，score 越大引擎特征越鲜明 */
export interface Option {
  key: OptionKey
  label: string
  /** 1–4 */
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
  /** 题目下方的小情境 */
  lead: string
  text: string
  options: Option[]
}

/** 引擎定义与分档解读 */
export interface Dimension {
  key: DimensionKey
  name: string
  icon: string
  intro: string
  high: string
  mid: string
  low: string
  keyword: string
}

/** 开挂年龄档位：不是定性，而是不同的加速方式 */
export interface Tier {
  id: string
  /** 年龄展示，如「22 岁」 */
  age: string
  /** 档位名，如「22 岁 · 提前开挂」 */
  name: string
  /** 人设称号 */
  title: string
  icon: string
  badge: string
  traits: string[]
  /** 一句话体质解读 */
  constitution: string
  /** 人设签名 */
  signature: string
  /** 高光一句 */
  quote: string
  /** 名场面回放：3 条具体画面 */
  scenes: string[]
  /** 队友视角 */
  teammate: string
  /** 暗面提醒 */
  darkSide: string
  /** 下一步三步 */
  tips: [string, string, string]
  /** 触发该档位的最低开挂指数 */
  min: number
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
  /** 开挂指数：四维平均 */
  index: number
  tier: Tier
  dims: DimensionScore[]
  dominant: DimensionScore
  weakest: DimensionScore
  verdict: string
}

/** 步骤 */
export type TestStep = 'intro' | 'quiz' | 'loading' | 'result'
