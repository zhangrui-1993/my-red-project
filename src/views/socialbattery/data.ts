import type { ProductConfig } from '@/types/funtest'

/** 3. 社交电量（创意库编号 21） */
export const config: ProductConfig = {
  id: 'socialbattery',
  no: 21,
  name: '社交电量',
  eyebrow: 'SOCIAL BATTERY',
  subtitle: '不是社恐，可能只是没电了。',
  coverText: '今日社交电量：__%',
  coverHighlight: '__%',
  titles: [
    '出门前必测：你的社交电量还剩多少？',
    '别约我，我电量只剩 3% 了',
    '10 题看出你是满电社牛还是低电社恐',
  ],
  hook: '有些人聚完会满血复活，有些人聚完像被抽干。10 道题看看你的社交电池现在是哪一档——不是社恐，可能只是没电了。',
  commentHook: '评论区扣你的剩余电量，我看看谁需要充电。',
  conversion: '完整版 10 款体验包已上架店铺，目录见图 2。',
  meta: '10 题 · 约 2 分钟',
  tiers: [
    { name: '满电', desc: '聚完会满血复活，人群是你的充电宝。', intensity: 100 },
    { name: '省电', desc: '能社交，但需要提前规划好独处时间。', intensity: 70 },
    { name: '低电', desc: '聚完像被抽干，回家要躺很久才能说话。', intensity: 40 },
    { name: '关机', desc: '今日电量告急，请允许自己安心失联。', intensity: 12 },
  ],
  topics: ['#社交电量', '#社恐', '#心理测试', '#i人e人'],
  theme: {
    key: 'socialbattery',
    name: '青柠 · 电量格',
    main: '#6BB896',
    deep: '#3F8E6A',
    soft: '#EEF9F3',
    grad: 'linear-gradient(135deg, #A6DEC3 0%, #6BB896 55%, #4FA581 100%)',
    imagery: '青柠绿电量格、气泡水、通透的玻璃质感',
    concept: '电量恢复时的那一口清新呼吸感。',
  },
  moodImages: [
    { scene: '电量格', prompt: '青柠绿的电量格图标，圆角，通透玻璃质感，奶油背景，极简，无文字' },
    { scene: '气泡水', prompt: '青柠气泡水特写，气泡上升，柔光，清爽治愈，低饱和，无人物' },
    { scene: '充电光影', prompt: '绿色渐变光斑像正在充电，柔雾，微失焦，温柔科技感' },
    { scene: '呼吸留白', prompt: '青柠绿到米白的柔和渐变留白，极简平面，安静呼吸感' },
  ],
}
