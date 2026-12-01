/**
 * 趣味测试「上架素材」展示页的共享类型。
 *
 * 5 款引流款共用同一个展示组件 ProductShowcase.vue，
 * 每款只在自己的 data.ts 里提供一份 ProductConfig 配置。
 */

/** 单款产品的视觉主题（来自情绪板） */
export interface FunTestTheme {
  /** 主题英文标识，用于 DOM class */
  key: string
  /** 主题中文名，如「恋爱粉」 */
  name: string
  /** 主色 */
  main: string
  /** 深阶主色，用于渐变终点 / 强调文字 */
  deep: string
  /** 浅底色，用于卡片背景 / Tag 底 */
  soft: string
  /** 完整渐变 */
  grad: string
  /** 情绪意象 */
  imagery: string
  /** 一句话视觉概念 */
  concept: string
}

/** 一个结果档位 */
export interface FunTestTier {
  /** 档位名，如「理智在线」 */
  name: string
  /** 档位短描述 */
  desc: string
  /** 强度百分比 0-100，驱动 antd Progress */
  intensity: number
}

/** 情绪板参考图条目 */
export interface MoodImage {
  /** 画面标题 */
  scene: string
  /** 绘图 prompt */
  prompt: string
}

/** 单款产品的完整展示配置 */
export interface ProductConfig {
  /** 路由短标识 */
  id: string
  /** 创意库编号 */
  no: number
  /** 产品名 */
  name: string
  /** 英文眉题 */
  eyebrow: string
  /** 一句话定位 */
  subtitle: string
  /** 封面大字 */
  coverText: string
  /** 封面大字中需要高亮的部分 */
  coverHighlight: string
  /** 备选标题列表 */
  titles: string[]
  /** 正文钩子 */
  hook: string
  /** 评论区互动钩子 */
  commentHook: string
  /** 转化句 */
  conversion: string
  /** 结果档位 */
  tiers: FunTestTier[]
  /** 话题标签 */
  topics: string[]
  /** 题量与时长 */
  meta: string
  /** 视觉主题 */
  theme: FunTestTheme
  /** 情绪板参考图 */
  moodImages: MoodImage[]
}
