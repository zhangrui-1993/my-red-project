import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/styles/main.css'

// 禁止移动端页面缩放（iOS Safari 会忽略 viewport 的 user-scalable=no，需 JS 兜底）
// 仅拦截 iOS 私有手势事件，不碰 touchmove/touchend，避免影响页面滚动
;(function preventZoom() {
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false })
  })
})()

createApp(App).use(router).mount('#app')
