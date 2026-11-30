<script setup lang="ts">
import { useRouter } from 'vue-router'
import { showToast } from '@/composables/useToast'

const router = useRouter()

const start = () => router.push({ name: 'soul-preference' })
const browse = () =>
  showToast(
    '系统会把你的选择映射到八个性情维度，再找出性情最相近的人物。没有标准答案，请选择最像真实自己的反应。',
    6200,
  )
</script>

<template>
  <section class="card intro">
    <div class="intro-seal">鉴</div>
    <div class="intro-motto">古今灵魂对照实验</div>
    <h1 class="hero-title">如果生在古代<br />你是哪位<em>名人</em>？</h1>
    <div class="hero-sub">不考知识 · 只照见性情</div>
    <p class="lead">从秦汉到唐宋，找出与你性情最相近的那一位。</p>
    <div class="stats">
      <span class="stat"><b>古代群像</b>历代风云人物</span>
      <span class="stat"><b>男女皆有</b>巾帼与名士</span>
      <span class="stat"><b>多维分析</b>八维能力建模</span>
      <span class="stat"><b>快速完成</b>即时出档案</span>
    </div>
    <div class="info-box"><b>测试说明</b><br />请凭第一直觉，选择最接近真实自己的反应</div>
    <div class="intro-actions">
      <button class="btn primary" type="button" @click="start">开始照见</button>
      <button class="btn ghost" type="button" @click="browse">看看如何匹配</button>
    </div>
  </section>
</template>
