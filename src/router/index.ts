import { createRouter, createWebHistory } from 'vue-router'

/**
 * 测试整站挂在 /ancient-soul-test 路由下，内部再分四步：
 *   /ancient-soul-test              首屏 / 门禁后首页
 *   /ancient-soul-test/preference   选择参照偏好
 *   /ancient-soul-test/quiz         24 道题
 *   /ancient-soul-test/result       结果档案
 */
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/ancient-soul-test',
      component: () => import('@/views/soultest/SoulTestLayout.vue'),
      children: [
        { path: '', name: 'soul-intro', component: () => import('@/views/soultest/IntroView.vue') },
        { path: 'preference', name: 'soul-preference', component: () => import('@/views/soultest/PreferenceView.vue') },
        { path: 'quiz', name: 'soul-quiz', component: () => import('@/views/soultest/QuizView.vue') },
        { path: 'result', name: 'soul-result', component: () => import('@/views/soultest/ResultView.vue') },
      ],
    },
    {
      path: '/xiyouji-test',
      name: 'xiyouji-test',
      component: () => import('@/views/xiyouji/index.vue'),
    },
    {
      path: '/zhenhuanzhuan-test',
      component: () => import('@/views/zhenhuanzhuan/ZhenhuanQuiz.vue'),
    },
    // 独立运行时，根路径直接进入测试；若并入已有站点，删掉这条重定向即可
    { path: '/', redirect: '/' },
  ],
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

export default router
