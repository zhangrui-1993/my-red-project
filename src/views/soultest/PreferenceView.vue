<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useSoulTest } from '@/composables/useSoulTest'
import type { GenderPreference } from '@/types'

const router = useRouter()
const { setPreference } = useSoulTest()

const options: { gender: GenderPreference; title: string; desc: string }[] = [
  { gender: 'female', title: '女性人物优先', desc: '才女、女将与掌舵者' },
  { gender: 'male', title: '男性人物优先', desc: '帝王、文士与将相' },
  { gender: 'any', title: '不限 · 全量匹配', desc: '只按性情相近' },
]

function pick(gender: GenderPreference) {
  setPreference(gender)
  router.push({ name: 'soul-quiz' })
}

const back = () => router.push({ name: 'soul-intro' })
</script>

<template>
  <section class="card">
    <div class="intro-seal">鉴</div>
    <div class="intro-motto">古今灵魂对照实验</div>
    <h1 class="hero-title">先选一面<em>镜子</em></h1>
    <div class="hero-sub">希望优先照见哪一类人物</div>
    <p class="lead">这只是参照偏好，题目依然只照见性情。</p>
    <div class="pref-options">
      <button v-for="item in options" :key="item.gender" class="pref-opt" type="button" @click="pick(item.gender)">
        <b>{{ item.title }}</b>
        <small>{{ item.desc }}</small>
      </button>
    </div>
    <div class="intro-actions">
      <button class="btn ghost" type="button" @click="back">返回首页</button>
    </div>
  </section>
</template>
