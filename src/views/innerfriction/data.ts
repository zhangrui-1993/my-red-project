import type { ProductConfig } from '@/types/funtest'

/** 4. 最近的内耗等级（创意库编号 42） */
export const config: ProductConfig = {
  id: 'innerfriction',
  no: 42,
  name: '最近的内耗等级',
  eyebrow: 'INNER FRICTION LEVEL',
  subtitle: '没发生什么大事，但就是累。那不是懒，可能是内耗在耗电。',
  coverText: '内耗等级：第几级？',
  coverHighlight: '第几级',
  titles: [
    '测完想抱抱自己…你最近的内耗到几级了？',
    '总觉得自己很累？12 题测出你的内耗等级',
    '别测，怕你发现自己在硬撑',
  ],
  hook: '没发生什么大事，但就是累。那不是懒，可能是内耗在耗电。12 道题，娱乐向测一下你现在的消耗档位。',
  commentHook: '评论区报等级，我陪你一起骂内耗。',
  conversion: '完整版 10 款体验包已上架店铺，目录见图 2。',
  meta: '12 题 · 约 3 分钟',
  tiers: [
    { name: '一级轻盈', desc: '心里没什么疙瘩，轻轻松松过一天。', intensity: 16 },
    { name: '二级偶尔', desc: '偶尔想多一点，但很快能翻篇。', intensity: 36 },
    { name: '三级持续', desc: '脑子里的小剧场开始循环播放。', intensity: 58 },
    { name: '四级重度', desc: '事情还没来，内耗已经先跑了好几圈。', intensity: 80 },
    { name: '五级满载', desc: '明明什么都没做，却累得想关机。', intensity: 100 },
  ],
  topics: ['#内耗', '#情绪测试', '#心理测试', '#自我成长'],
  theme: {
    key: 'innerfriction',
    name: '薰衣草 · 脑内毛线',
    main: '#A48BD6',
    deep: '#7457AD',
    soft: '#F4F0FC',
    grad: 'linear-gradient(135deg, #CBBaea 0%, #A48BD6 55%, #8F70C5 100%)',
    imagery: '缠绕的毛线团、薰衣草雾、柔软的云絮',
    concept: '脑内小剧场裹着一层紫色的软雾。',
  },
  moodImages: [
    { scene: '毛线团', prompt: '淡紫色缠绕的毛线团，柔和光影，奶油背景，柔软治愈，无文字' },
    { scene: '薰衣草雾', prompt: '薰衣草色柔雾在画面中缓缓散开，微失焦，安静，低饱和' },
    { scene: '云絮', prompt: '紫色调轻柔云絮，蓬松质感，柔和顶光，极简，情绪化' },
    { scene: '打结的线', prompt: '一根打结的淡紫细线在浅色纸面上，留白构图，隐喻感，柔和阴影' },
  ],
}
