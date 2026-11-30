import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/styles/main.css'

// 禁止移动端页面缩放（iOS Safari 会忽略 viewport 的 user-scalable=no，需 JS 兜底）
;(function preventZoom() {
  // 拦截 iOS 双指缩放手势
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false })
  })
  // 多指触摸时阻止，防止 pinch 缩放
  let lastTouchEnd = 0
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault()
    },
    { passive: false },
  )
  // 阻止双击缩放（iOS）
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now()
      if (now - lastTouchEnd <= 300) e.preventDefault()
      lastTouchEnd = now
    },
    { passive: false },
  )
})()

createApp(App).use(router).mount('#app')
