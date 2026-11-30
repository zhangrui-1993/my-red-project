<script setup lang="ts">
import { useRouteProgress } from '@/composables/useRouteProgress'

// 状态由全局路由守卫驱动；组件只负责渲染，无需接收任何 props。
const { visible, percent } = useRouteProgress()
</script>

<template>
  <Transition name="route-progress-fade">
    <div
      v-if="visible"
      class="route-progress"
      role="progressbar"
      aria-label="页面加载中"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(percent)"
    >
      <div class="route-progress__bar" :style="{ width: percent + '%' }" />
    </div>
  </Transition>
</template>

<style scoped>
.route-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  height: 3px;
  background: rgba(107, 93, 184, 0.12);
  pointer-events: none;
}

.route-progress__bar {
  height: 100%;
  width: 0;
  background: linear-gradient(90deg, var(--accent, #7B68C8), var(--primary, #6B5DB8));
  border-radius: 0 99px 99px 0;
  box-shadow: 0 0 10px rgba(123, 104, 200, 0.55);
  transition: width 0.12s linear;
}

.route-progress-fade-enter-active,
.route-progress-fade-leave-active {
  transition: opacity 0.22s ease;
}

.route-progress-fade-enter-from,
.route-progress-fade-leave-to {
  opacity: 0;
}
</style>
