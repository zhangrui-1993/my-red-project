import { createRouter, createWebHistory } from 'vue-router'
import { useRouteProgress } from '@/composables/useRouteProgress'

// 让路由的 meta.title 获得类型提示
declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题，由下方 afterEach 统一写入 document.title */
    title?: string
  }
}

/**
 * 测试整站挂在 /ancient-soul-test 路由下，内部再分四步：
 *   /ancient-soul-test              首屏 / 门禁后首页
 *   /ancient-soul-test/preference   选择参照偏好
 *   /ancient-soul-test/quiz         24 道题
 *   /ancient-soul-test/result       结果档案
 *
 * 页面标题统一在路由的 meta.title 中自定义，组件里不要再写 document.title。
 */
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/ancient-soul-test',
      meta: { title: '性情照见 · 古代人格测试' },
      component: () => import('@/views/soultest/SoulTestLayout.vue'),
      children: [
        { path: '', name: 'soul-intro', meta: { title: '性情照见 · 开篇' }, component: () => import('@/views/soultest/IntroView.vue') },
        { path: 'preference', name: 'soul-preference', meta: { title: '性情照见 · 参照偏好' }, component: () => import('@/views/soultest/PreferenceView.vue') },
        { path: 'quiz', name: 'soul-quiz', meta: { title: '性情照见 · 测试进行中' }, component: () => import('@/views/soultest/QuizView.vue') },
        { path: 'result', name: 'soul-result', meta: { title: '性情照见 · 人格档案' }, component: () => import('@/views/soultest/ResultView.vue') },
      ],
    },
    {
      path: '/xiyouji-test',
      name: 'xiyouji-test',
      meta: { title: '西游妖怪特质鉴定 · 照妖镜' },
      component: () => import('@/views/xiyouji/index.vue'),
    },
    {
      path: '/zhenhuanzhuan-test',
      meta: { title: '你是甄嬛传里的谁' },
      component: () => import('@/views/zhenhuanzhuan/ZhenhuanQuiz.vue'),
    },
    {
      path: '/lianainao-test',
      meta: { title: '恋爱脑程度测试' },
      component: () => import('@/views/lianainao/lianainao.vue'),
    },
    {
      path: '/chatender-test',
      name: 'chatender',
      meta: { title: '聊天终结者指数' },
      component: () => import('@/views/chatender/index.vue'),
    },
    {
      path: '/fun-tests/danvzhu',
      name: 'danvzhu',
      meta: { title: '大女主之路 · 古代奇女子人格测试' },
      component: () => import('@/views/danvzhu/index.vue'),
    },
    // 5 款引流款 · 上架素材展示（情绪板 + 标题钩子）
    {
      path: '/fun-tests',
      name: 'fun-tests-hub',
      meta: { title: '6 款引流款 · 上架素材' },
      component: () => import('@/views/FunTestsHub.vue'),
    },
    {
      path: '/fun-tests/lovebrain',
      name: 'lovebrain',
      meta: { title: '恋爱脑指数 · 上架素材' },
      component: () => import('@/views/lovebrain/index.vue'),
    },
    {
      path: '/fun-tests/workplace',
      name: 'workplace',
      meta: { title: '打工人职场人格 · 上架素材' },
      component: () => import('@/views/workplace/index.vue'),
    },
    {
      path: '/fun-tests/socialbattery',
      name: 'socialbattery',
      meta: { title: '社交电量 · 上架素材' },
      component: () => import('@/views/socialbattery/index.vue'),
    },
    {
      path: '/fun-tests/innerfriction',
      name: 'innerfriction',
      meta: { title: '最近的内耗等级 · 上架素材' },
      component: () => import('@/views/innerfriction/index.vue'),
    },
    {
      path: '/fun-tests/yearkeyword',
      name: 'yearkeyword',
      meta: { title: '2026 关键词 · 上架素材' },
      component: () => import('@/views/yearkeyword/index.vue'),
    },
    {
      path: '/fun-tests/kaigua',
      name: 'kaigua',
      meta: { title: '你的人生开挂在几岁？' },
      component: () => import('@/views/kaigua/index.vue'),
    },
    // 独立运行时，根路径进入上架素材总览；若并入已有站点，删掉这条重定向即可
    { path: '/', redirect: '/fun-tests' },
  ],
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

const DEFAULT_TITLE = '性情照见 · 人格测试'
router.afterEach((to) => {
  document.title = to.meta.title || DEFAULT_TITLE
})

/**
 * 全局路由加载进度条。
 *
 * 挂在守卫层而非各页面，因此对所有路由自动生效——现有三个测试页与以后新增的
 * 任何页面都无需单独配置，真正做到「兼容其他页面」。
 * - beforeEach：真正切换页面（path 变化）时启动进度条；同页仅 query/hash 变化不触发。
 * - afterEach：懒加载组件解析 + 导航完成后收尾。
 * - onError：加载失败同样收尾，避免进度条卡在半途。
 */
const { start, done } = useRouteProgress()

router.beforeEach((to, from) => {
  if (to.path !== from.path) start()
  return true
})

router.afterEach(() => {
  done()
})

router.onError(() => {
  done()
})

export default router
