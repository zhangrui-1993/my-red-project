<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useSoulTest } from '@/composables/useSoulTest'

const { unlock } = useSoulTest()
const input = ref('')
const errorShown = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)

function submit() {
  if (unlock(input.value)) {
    errorShown.value = false
    window.scrollTo(0, 0)
    return
  }
  errorShown.value = true
  input.value = ''
  nextTick(() => inputEl.value?.focus())
}
</script>

<template>
  <section class="access-gate">
    <div class="access-card">
      <div class="intro-seal">鉴</div>
      <div class="hero-sub">如果生在古代你是哪位名人</div>
      <h1>访问验证</h1>
      <p>这是一份有权限的人物档案测试，请输入四位访问码解锁。</p>
      <input
        ref="inputEl"
        v-model="input"
        class="access-input"
        type="tel"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="4"
        placeholder="••••"
        aria-label="四位访问码"
        @keydown.enter="submit"
      />
      <button class="btn primary" type="button" @click="submit">立即解锁</button>
      <p class="access-error" :class="{ show: errorShown }" aria-live="polite">访问码错误，请重新输入</p>
    </div>
  </section>
</template>
