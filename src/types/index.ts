/** 人物性别 */
export type Gender = '男' | '女'

/** 参照偏好 */
export type GenderPreference = 'female' | 'male' | 'any'

/** 八维能力值（长度固定为 8，顺序见 DIMENSIONS） */
export type DimensionScores = [number, number, number, number, number, number, number, number]

/** 人物档案 */
export interface Persona {
  key: string
  gender: Gender
  name: string
  /** 朝代 · 称号 ｜ 一句话定位 */
  title: string
  /** 主题色，用于结果页点缀 */
  color: string
  tags: [string, string, string, string]
  dims: DimensionScores
  portrait: string
  strength: string
  weak: string
  role: string
  scenario: string
  blind: string
  advice: string
  quote: string
  quotes: [string, string, string]
}

/** 选项对某位人物的加权 */
export interface OptionEffect {
  persona: string
  weight: number
}

export interface QuestionOption {
  text: string
  effects: OptionEffect[]
}

export interface Question {
  text: string
  tag: string
  options: QuestionOption[]
}

/** 雷达图数据点 */
export interface DimensionPoint {
  label: string
  value: number
}

/** 结果页/长图导出共用的结果数据 */
export interface SoulResult {
  primary: Persona
  second: Persona
  third: Persona
  /** 灵魂契合度百分比 */
  match: number
  dims: DimensionPoint[]
  dominant: string
  /** 结果页副标题（带偏好标注） */
  subTitle: string
  /** 人物自画像（含与第二人物的组合描述） */
  portrait: string
  /** 现实中的你 */
  reality: string
  /** 风险提醒 */
  risk: string
  common: { title: string; body: string }[]
  lines: string[]
}

/** 导出的 PNG 结果 */
export interface ExportBundle {
  blob: Blob
  url: string
  dataUrl: string | null
  fileName: string
  file: File | null
}
