<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { CN_NUM, TAG_EMOJI } from '@/data/constants'
import { QUESTIONS } from '@/data/questions'
import { useSoulTest } from '@/composables/useSoulTest'

const router = useRouter()
const { state, selectAnswer, goTo, isComplete } = useSoulTest()

const questionRef = ref<HTMLElement | null>(null)
const advancing = ref(false)
let advanceTimer: ReturnType<typeof setTimeout> | null = null
let lockUntil = 0

const total = QUESTIONS.length
const index = computed(() => state.index)
const question = computed(() => QUESTIONS[index.value])
const selected = computed(() => state.answers[index.value])
const progressPct = computed(() => Math.round(((index.value + 1) / total) * 100))
const chapterName = computed(() => `第${CN_NUM[index.value] ?? index.value + 1}问 · ${question.value.tag}`)
const stageLabel = computed(() => `${TAG_EMOJI[question.value.tag] ?? '🌙'} ${question.value.tag}`)
const nextLabel = computed(() => (index.value === total - 1 ? '生成档案' : '下一题'))
const hintText = computed(() => {
  if (selected.value === null) return '选择后自动进入下一题，也可点「下一题」'
  if (advancing.value) return index.value === total - 1 ? '已选择，正在生成人物档案…' : '已选择，正在进入下一题…'
  return '本题已选择，可改选'
})

function clearTimer() {
  if (advanceTimer) {
    clearTimeout(advanceTimer)
    advanceTimer = null
  }
}

function finish() {
  advancing.value = false
  if (!isComplete.value) return
  router.push({ name: 'soul-result' })
}

function advance() {
  clearTimer()
  if (selected.value === null) return
  advancing.value = false
  if (index.value < total - 1) {
    goTo(index.value + 1)
    lockUntil = Date.now() + 260
    requestAnimationFrame(() => questionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  } else {
    finish()
  }
}

function choose(optionIndex: number) {
  if (Date.now() < lockUntil) return
  selectAnswer(index.value, optionIndex)
  advancing.value = true
  clearTimer()
  advanceTimer = setTimeout(advance, 650)
}

function prev() {
  clearTimer()
  advancing.value = false
  if (index.value > 0) {
    goTo(index.value - 1)
  } else {
    router.push({ name: 'soul-preference' })
  }
}

function onKeydown(event: KeyboardEvent) {
  const key = event.key.toUpperCase()
  if (['A', 'B', 'C', 'D'].includes(key)) {
    choose('ABCD'.indexOf(key))
  }
  if (event.key === 'Backspace' && index.value > 0) {
    clearTimer()
    goTo(index.value - 1)
  }
}

watch(index, () => {
  advancing.value = false
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  clearTimer()
})
</script>

<template>
  <section class="q-header">
    <div class="q-meta">
      <span class="q-cat">{{ stageLabel }}</span>
      <span class="q-count">{{ index + 1 }} / {{ total }}</span>
      <span class="q-pct">{{ progressPct }}%</span>
    </div>
    <div class="progress-track"><i class="progress-bar" :style="{ width: progressPct + '%' }"></i></div>
  </section>

  <section ref="questionRef" class="q-body">
    <div class="eyebrow">{{ chapterName }}</div>
    <h2 class="q-text">{{ question.text }}</h2>
    <div class="choices">
      <button
        v-for="(option, i) in question.options"
        :key="option.text"
        class="choice answer"
        :class="{ selected: selected === i }"
        type="button"
        @click="choose(i)"
      >
        <span class="letter">{{ 'ABCD'[i] }}</span>
        <span><strong>{{ option.text }}</strong></span>
      </button>
    </div>
    <div class="q-nav">
      <button class="nav-btn" type="button" :disabled="index === 0" @click="prev">上一题</button>
      <div class="auto-hint" :class="{ active: selected !== null }">{{ hintText }}</div>
      <button class="nav-btn" type="button" :disabled="selected === null" @click="advance">{{ nextLabel }}</button>
    </div>
  </section>
</template>
