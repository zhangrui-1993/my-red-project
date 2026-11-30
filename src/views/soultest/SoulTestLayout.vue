<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useSoulTest } from '@/composables/useSoulTest'
import AccessGate from '@/components/AccessGate.vue'
import ToastHost from '@/components/ToastHost.vue'

const { state } = useSoulTest()

// 锁定期间禁止页面滚动
watch(
  () => state.unlocked,
  (unlocked) => {
    document.body.classList.toggle('locked', !unlocked)
  },
  { immediate: true },
)

// 支持 ?code=8888 直接解锁（与原站点一致）
onMounted(() => {
  const code = new URLSearchParams(location.search).get('code')
  if (code && !state.unlocked) {
    const { unlock } = useSoulTest()
    setTimeout(() => unlock(code), 120)
  }
})
</script>

<template>
  <AccessGate v-if="!state.unlocked" />
  <main v-else class="shell">
    <router-view />
  </main>
  <ToastHost />
</template>
