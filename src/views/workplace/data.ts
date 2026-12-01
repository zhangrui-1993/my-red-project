import type { ProductConfig } from '@/types/funtest'

/** 2. 打工人职场人格（创意库编号 12） */
export const config: ProductConfig = {
  id: 'workplace',
  no: 12,
  name: '打工人职场人格',
  eyebrow: 'WORKPLACE PERSONA',
  subtitle: '工位上那个「看起来很忙」的人，可能和你一样在硬撑。',
  coverText: '上班你在演谁？',
  coverHighlight: '演谁',
  titles: [
    '测完沉默了…你在公司是哪种打工人？',
    '上班像在演戏？20 题扒出你的职场人格',
    '别发工作群，除非你敢测这个',
  ],
  hook: '工位上那个「看起来很忙」的人，可能和你一样在硬撑。20 道情境题，看看你在团队里到底是主导型、补位型、隐形型还是气氛组。',
  commentHook: '评论区报你的类型，我看看哪个部门最多。',
  conversion: '完整版 10 款体验包已上架店铺，目录见图 2。',
  meta: '20 题 · 约 3 分钟',
  tiers: [
    { name: '主导型', desc: '你习惯扛起节奏，出了问题第一反应是「我来」。', intensity: 85 },
    { name: '补位型', desc: '哪里缺人你顶哪里，团队里最可靠的兜底。', intensity: 65 },
    { name: '隐形型', desc: '低调却稳定，存在感不高但少了你会乱。', intensity: 40 },
    { name: '气氛组', desc: '团队的情绪发动机，有你在会议室就没那么冷。', intensity: 60 },
  ],
  topics: ['#打工人', '#职场人格', '#心理测试', '#趣味测试'],
  theme: {
    key: 'workplace',
    name: '雾蓝 · 通勤静物',
    main: '#6E97C4',
    deep: '#3F7099',
    soft: '#EEF5FC',
    grad: 'linear-gradient(135deg, #A8C9E6 0%, #6E97C4 55%, #5B83B1 100%)',
    imagery: '雾蓝通勤光影、工位便利贴、微微倾斜的马克杯',
    concept: '通勤地铁里的雾蓝色，疲惫但清爽。',
  },
  moodImages: [
    { scene: '工位一角', prompt: '雾蓝色调的工位静物，马克杯与便利贴，柔和晨光，俯拍，纸感，无文字' },
    { scene: '通勤车窗', prompt: '通勤车窗外的雾蓝城市虚影，冷调柔光，安静克制，无人物' },
    { scene: '便利贴色块', prompt: '蓝灰色便利贴错落贴在奶油色墙面，极简构图，柔和阴影' },
    { scene: '电脑微光', prompt: '雾蓝氛围下电脑屏幕的微弱光，桌面静物，低饱和，治愈感' },
  ],
}
