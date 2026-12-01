import type { ProductConfig } from '@/types/funtest'

/** 5. 2026 关键词（创意库编号 100） */
export const config: ProductConfig = {
  id: 'yearkeyword',
  no: 100,
  name: '2026 关键词',
  eyebrow: 'YEAR KEYWORD 2026',
  subtitle: '给这一年一个温柔的解释。',
  coverText: '2026，你的关键词是？',
  coverHighlight: '关键词',
  titles: [
    '你的 2026 关键词是什么？12 题揭晓',
    '测完有被安慰到…今年属于你的那个词',
    '别发朋友圈，除非你敢测这个年度关键词',
  ],
  hook: '年初立的 flag 已经忘了？没关系，先看看今年真正属于你的关键词是什么。12 道题，给这一年一个温柔的解释。',
  commentHook: '评论区留下你的关键词，我们年底回来对答案。',
  conversion: '完整版 10 款体验包已上架店铺，目录见图 2。',
  meta: '12 题 · 约 3 分钟',
  tiers: [
    { name: '重启', desc: '旧的一页翻过去了，这一年适合重新开始。', intensity: 70 },
    { name: '蓄力', desc: '不必急着开花，你正在悄悄扎根。', intensity: 55 },
    { name: '破局', desc: '卡住的地方，今年会有新的出口。', intensity: 85 },
    { name: '松弛', desc: '允许自己慢一点，把日子过舒服。', intensity: 40 },
  ],
  topics: ['#2026', '#年度关键词', '#心理测试', '#趣味测试'],
  theme: {
    key: 'yearkeyword',
    name: '暖橘 · 新年暖光',
    main: '#EDA169',
    deep: '#C47436',
    soft: '#FFF5EC',
    grad: 'linear-gradient(135deg, #F8C89A 0%, #EDA169 55%, #E2884A 100%)',
    imagery: '新年第一缕暖光、手写便签、橘子与暖阳',
    concept: '新年第一缕暖光落在手写便签上。',
  },
  moodImages: [
    { scene: '晨光便签', prompt: '暖橘色晨光落在手写便签上，柔和逆光，奶油色调，无文字' },
    { scene: '暖阳橘子', prompt: '橘子与暖阳的静物，柔和阴影，治愈氛围，低饱和，无人物' },
    { scene: '光斑渐变', prompt: '暖橘到米白的柔和渐变光斑，微失焦，温暖明亮，极简' },
    { scene: '新年暖光', prompt: '清晨窗边的暖光与薄纱窗帘，暖橘调，安静温柔，柔雾质感' },
  ],
}
