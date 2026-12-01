import type { ProductConfig } from '@/types/funtest'

/** 1. 恋爱脑指数（创意库编号 4） */
export const config: ProductConfig = {
  id: 'lovebrain',
  no: 4,
  name: '恋爱脑指数',
  eyebrow: 'LOVE BRAIN INDEX',
  subtitle: '不劝你分手，只告诉你——你的「上头」到底是哪一种。',
  coverText: '一恋爱就变傻？',
  coverHighlight: '变傻',
  titles: [
    '测完沉默了…你的恋爱脑指数有多高？',
    '一恋爱就降级？20 题看清你的恋爱脑程度',
    '别测，怕你发现自己才是恋爱脑本脑',
  ],
  hook: '你有没有过：明明很清醒，一遇到喜欢的人就开始自我说服。这 20 道题不劝你分手，只告诉你——你的「上头」到底是哪一种。',
  commentHook: '评论区报一下你的档位，我看看谁是最上头那个。',
  conversion: '完整版 10 款体验包已上架店铺，目录见图 2。',
  meta: '20 题 · 约 3 分钟',
  tiers: [
    { name: '理智在线', desc: '喜欢归喜欢，你始终稳稳站在自己这边。', intensity: 20 },
    { name: '轻度上头', desc: '偶尔晃一下，但很快能把自己拉回来。', intensity: 40 },
    { name: '中度沉迷', desc: '心思开始围着对方转，偶尔忘了自己。', intensity: 60 },
    { name: '重度恋爱脑', desc: '情绪遥控器交了出去，一点风吹草动就是一整天。', intensity: 80 },
    { name: '无可救药', desc: '整个人扑进去——真诚、滚烫，也有点累。', intensity: 100 },
  ],
  topics: ['#恋爱脑', '#心理测试', '#趣味测试', '#情感自测'],
  theme: {
    key: 'lovebrain',
    name: '恋爱粉 · 心跳雾',
    main: '#EE7FA2',
    deep: '#CF527B',
    soft: '#FFF0F5',
    grad: 'linear-gradient(135deg, #F9B3C9 0%, #EE7FA2 55%, #E5678F 100%)',
    imagery: '半透明心形糖纸、粉色雾气、微微失焦的光斑',
    concept: '心跳漏一拍的粉色雾气，甜而不腻。',
  },
  moodImages: [
    { scene: '糖纸心形', prompt: '半透明粉色糖纸揉成的心形，柔光，奶油色背景，柔雾质感，无文字' },
    { scene: '晨雾光斑', prompt: '粉色晨雾中的暖色光斑，微失焦，温柔治愈，低饱和度，无人物' },
    { scene: '心跳曲线', prompt: '细腻的粉色心跳曲线在奶油纸面上晕开，极简插画，柔和阴影' },
    { scene: '粉色信封', prompt: '未拆封的淡粉色信封与飘落的花瓣，俯拍，柔光纸感，情绪化静物' },
  ],
}
