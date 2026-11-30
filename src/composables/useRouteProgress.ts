import { ref } from 'vue'

/**
 * 全局路由加载进度条状态。
 *
 * 设计要点：
 * - 模块级单例：所有页面/组件 import 后拿到的是同一份状态，天然兼容新增路由。
 * - start() 启动后进度会「渐近逼近」到 90%，但永不自动完成；真正的组件加载完成时
 *   由路由守卫调用 done() 冲到 100% 并淡出，因此进度条长度与实际加载时长正相关。
 * - done() 带最短展示时间（MIN_VISIBLE），避免本地组件秒加载时进度条一闪而过。
 * - 用定时器句柄 + 代次 token 保证连续快速跳转时旧的定时器不会污染新一次进度。
 */
const visible = ref(false)
const percent = ref(0)

let tickTimer: ReturnType<typeof setInterval> | null = null
let doneTimer: ReturnType<typeof setTimeout> | null = null
let startedAt = 0
let generation = 0

const MIN_VISIBLE = 280 // ms：最短展示时长
const MAX_CAP = 90 // 未完成前进度条最多爬到的位置，留 10% 给真正完成

function clearTimers() {
  if (tickTimer !== null) {
    clearInterval(tickTimer)
    tickTimer = null
  }
  if (doneTimer !== null) {
    clearTimeout(doneTimer)
    doneTimer = null
  }
}

function start() {
  clearTimers()
  const token = ++generation
  startedAt = Date.now()
  visible.value = true
  percent.value = 6

  // 渐近逼近：越接近上限爬得越慢，营造「正在加载」的真实感
  tickTimer = setInterval(() => {
    if (token !== generation) return
    const step = Math.max(0.4, (MAX_CAP - percent.value) * 0.12)
    percent.value = Math.min(MAX_CAP, percent.value + step)
  }, 90)
}

function done() {
  if (!visible.value) return
  const token = ++generation
  clearTimers()

  const elapsed = Date.now() - startedAt
  const wait = Math.max(0, MIN_VISIBLE - elapsed)

  doneTimer = setTimeout(() => {
    if (token !== generation) return
    percent.value = 100
    // 到 100% 后短暂停留再淡出，让「完成」被看见
    doneTimer = setTimeout(() => {
      if (token !== generation) return
      visible.value = false
      percent.value = 0
    }, 160)
  }, wait)
}

/** 导航被取消/出错时同样收尾，避免进度条卡住 */
function cancel() {
  done()
}

export function useRouteProgress() {
  return { visible, percent, start, done, cancel }
}
