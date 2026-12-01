<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { toPng } from 'html-to-image'
import {
  DIMENSIONS,
  DIM_PATH_TIPS,
  INTRO_FEATURES,
  LOADING_LINES,
  LOAD_STEPS,
  PAGE,
  QUESTIONS,
  // WOMEN,
} from './data'
import { buildShareText, calcResult } from './scoring'
import type { TestResult, TestStep } from './types'

const TOTAL = QUESTIONS.length
const RING_R = 62
const RING_C = 2 * Math.PI * RING_R

const step = ref<TestStep>('intro')
const index = ref(0)
const busy = ref(false)
const picked = ref<string | null>(null)
const quip = ref('')
const scores = ref<number[]>(new Array(TOTAL).fill(0))
const result = ref<TestResult | null>(null)
const ringReady = ref(false)
const copied = ref(false)
const loadLine = ref(0)
const pageEl = ref<HTMLElement | null>(null)
const exporting = ref(false)
const exportError = ref('')

const question = computed(() => QUESTIONS[index.value])
const dimName = computed(
  () => DIMENSIONS.find((d) => d.key === question.value.dim)?.name ?? '',
)
const dimIndex = computed(() => DIMENSIONS.findIndex((d) => d.key === question.value.dim))
const progressPct = computed(() => Math.round((index.value / TOTAL) * 100))
const curLabel = computed(() => String(index.value + 1).padStart(2, '0'))
const ringOffset = computed(() =>
  ringReady.value ? RING_C * (1 - (result.value?.index ?? 0) / 100) : RING_C,
)
const shareText = computed(() => (result.value ? buildShareText(result.value) : ''))
const pathTips = computed(() =>
  result.value ? DIM_PATH_TIPS[result.value.weakest.key] : [],
)

let advanceTimer: ReturnType<typeof setTimeout> | null = null
let computeTimer: ReturnType<typeof setTimeout> | null = null
let copyTimer: ReturnType<typeof setTimeout> | null = null
let loadTimer: ReturnType<typeof setInterval> | null = null

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function clearTimers() {
  if (advanceTimer) clearTimeout(advanceTimer)
  if (computeTimer) clearTimeout(computeTimer)
  if (copyTimer) clearTimeout(copyTimer)
  if (loadTimer) clearInterval(loadTimer)
  advanceTimer = null
  computeTimer = null
  copyTimer = null
  loadTimer = null
}

function start() {
  clearTimers()
  scores.value = new Array(TOTAL).fill(0)
  index.value = 0
  result.value = null
  ringReady.value = false
  picked.value = null
  quip.value = ''
  copied.value = false
  loadLine.value = 0
  busy.value = false
  step.value = 'quiz'
  scrollTop()
}

function choose(score: number, key: string) {
  if (busy.value) return
  busy.value = true
  picked.value = key
  scores.value[index.value] = score
  quip.value = question.value.options.find((o) => o.key === key)?.quip ?? ''
  if (advanceTimer) clearTimeout(advanceTimer)
  advanceTimer = setTimeout(() => advance(), 1250)
}

/** 吐槽气泡可点掉，直接跳下一题 */
function skip() {
  if (busy.value && picked.value) advance()
}

function advance() {
  if (advanceTimer) clearTimeout(advanceTimer)
  advanceTimer = null
  quip.value = ''
  picked.value = null
  if (index.value < TOTAL - 1) {
    index.value += 1
    scrollTop()
    busy.value = false
  } else {
    step.value = 'loading'
    scrollTop()
    loadLine.value = 0
    loadTimer = setInterval(() => {
      loadLine.value = (loadLine.value + 1) % LOADING_LINES.length
    }, 280)
    computeTimer = setTimeout(() => {
      if (loadTimer) clearInterval(loadTimer)
      loadTimer = null
      result.value = calcResult(scores.value)
      step.value = 'result'
      busy.value = false
      scrollTop()
      void nextTick().then(() => {
        requestAnimationFrame(() => {
          ringReady.value = true
        })
      })
    }, 1200)
  }
}

function restart() {
  start()
}

async function copyResult() {
  if (!shareText.value) return
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareText.value)
    } else {
      const el = document.createElement('textarea')
      el.value = shareText.value
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = false), 2000)
  } catch {
    copied.value = false
  }
}

/** 整张结果页导出为 PNG，可直接发朋友圈 / 小红书 */
async function exportImage() {
  if (!pageEl.value || exporting.value || !result.value) return
  exporting.value = true
  exportError.value = ''
  const node = pageEl.value
  const originalBg = node.style.background
  node.classList.add('exporting')
  node.style.background = PAGE.theme.grad
  try {
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: PAGE.theme.deep,
      width: node.scrollWidth,
      height: Math.max(node.scrollHeight, window.innerHeight),
      style: { margin: '0', transform: 'none' },
    })
    const link = document.createElement('a')
    link.download = `${PAGE.name}-${result.value.woman.name}.png`
    link.href = dataUrl
    link.click()
  } catch (error) {
    console.error('导出图片失败', error)
    exportError.value = '导出失败，请重试或直接截图保存'
  } finally {
    node.classList.remove('exporting')
    node.style.background = originalBg
    exporting.value = false
  }
}

onUnmounted(clearTimers)
</script>

<template>
  <div
    ref="pageEl"
    class="page"
    :style="{
      '--main': PAGE.theme.main,
      '--deep': PAGE.theme.deep,
      '--soft': PAGE.theme.soft,
      '--gold': PAGE.theme.gold,
      '--grad': PAGE.theme.grad,
    }"
  >
    <!-- 背景装饰：宫阙剪影 / 金粉 / 卷轴网格，导出时保留 -->
    <div class="bg" aria-hidden="true">
      <div class="glow glow-a"></div>
      <div class="glow glow-b"></div>
      <div class="glow glow-c"></div>
      <div class="grid"></div>
      <div class="palace"></div>
      <div class="dots-bg"></div>
    </div>

    <main class="wrap">
      <Transition name="stage" mode="out-in">
        <!-- 开篇 -->
        <section v-if="step === 'intro'" key="intro" class="intro">
          <div class="brand"><i></i>{{ PAGE.eyebrow }}</div>
          <h1 class="title">{{ PAGE.name }}</h1>
          <p class="subtitle">{{ PAGE.subtitle }}</p>
          <div class="cover">{{ PAGE.coverText }}</div>
          <!-- <p class="intro-hook">{{ PAGE.hook }}</p> -->
          <div class="features">
            <span v-for="f in INTRO_FEATURES" :key="f.text" class="feature">
              <b>{{ f.icon }}</b>{{ f.text }}
            </span>
          </div>

          <!-- <div class="gallery">
            <p class="gallery-title">👑 本期出场 · 10 位奇女子</p>
            <div class="gallery-grid">
              <div v-for="w in WOMEN" :key="w.id" class="gallery-item">
                <span class="gallery-icon">{{ w.icon }}</span>
                <span class="gallery-text"><b>{{ w.name }}</b><small>{{ w.title }}</small></span>
              </div>
            </div>
          </div> -->

          <div class="meta">{{ PAGE.meta }}</div>
          <button class="primary intro-btn" @click="start">开始测我的原型</button>
          <p class="hint">凭第一直觉作答，结果更贴近日常的你</p>
        </section>

        <!-- 答题 -->
        <section v-else-if="step === 'quiz'" key="quiz" class="quiz">
          <div class="quiz-head">
            <div class="quiz-top">
              <span class="count">{{ curLabel }} <em>/ {{ TOTAL }}</em></span>
              <span class="dim">{{ dimName }}</span>
            </div>
            <div class="track"><div class="fill" :style="{ width: progressPct + '%' }"></div></div>
            <div class="dim-nav">
              <span
                v-for="(d, i) in DIMENSIONS"
                :key="d.key"
                class="dim-chip"
                :class="{ active: i === dimIndex, done: i < dimIndex }"
              >{{ d.icon }} {{ d.name }}</span>
            </div>
          </div>

          <Transition name="q" mode="out-in">
            <div :key="index" class="q-block">
              <div class="scene">
                <span class="scene-icon">{{ question.icon }}</span>
                <span class="scene-text">{{ question.scene }}</span>
              </div>
              <h2 class="q-text">{{ question.text }}</h2>
              <p class="lead">{{ question.lead }}</p>
              <div class="options">
                <button
                  v-for="opt in question.options"
                  :key="opt.key"
                  class="option"
                  :class="{
                    picked: picked === opt.key,
                    dimmed: picked !== null && picked !== opt.key,
                  }"
                  :disabled="busy"
                  @click="choose(opt.score, opt.key)"
                >
                  <span class="key">{{ opt.key }}</span>
                  <span class="opt-body">
                    <b class="label">{{ opt.label }}</b>
                    <small class="hint">{{ opt.hint }}</small>
                  </span>
                  <span class="check" aria-hidden="true">
                    <svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 5" /></svg>
                  </span>
                </button>
              </div>
              <Transition name="quip">
                <button v-if="quip" class="quip-bar" @click="skip">
                  <span>💬 {{ quip }}</span><em>点我继续 →</em>
                </button>
              </Transition>
            </div>
          </Transition>

          <p class="quad">第 {{ index + 1 }} 题 · 共 {{ TOTAL }} 题</p>
        </section>

        <!-- 计算中 -->
        <section v-else-if="step === 'loading'" key="loading" class="loading">
          <div class="loader"><span></span><span></span><span></span></div>
          <Transition name="line" mode="out-in">
            <p :key="loadLine" class="load-line">{{ LOADING_LINES[loadLine] }}</p>
          </Transition>
          <div class="load-steps">
            <span v-for="s in LOAD_STEPS" :key="s">✓ {{ s }}</span>
          </div>
        </section>

        <!-- 结果 -->
        <section v-else-if="step === 'result' && result" key="result" class="result">
          <div class="r-head">
            <div class="ring">
              <svg viewBox="0 0 150 150" aria-hidden="true">
                <circle
                  class="ring-bg"
                  cx="75" cy="75" :r="RING_R"
                  fill="none" stroke="#D7B8E0" stroke-width="10"
                  style="fill: none; stroke: #D7B8E0; stroke-width: 10"
                />
                <circle
                  class="ring-fg"
                  cx="75" cy="75" :r="RING_R"
                  fill="none" stroke="#F6D78A" stroke-width="10"
                  :stroke-dasharray="RING_C" :stroke-dashoffset="ringOffset"
                  style="fill: none; stroke: #F6D78A; stroke-width: 10"
                />
              </svg>
              <div class="ring-num"><b>{{ result.index }}</b><span>%</span></div>
              <small class="ring-label">大女主指数</small>
            </div>
            <div class="r-level">{{ result.woman.icon }} {{ result.woman.name }}</div>
            <div class="r-badge">{{ result.woman.era }} · {{ result.woman.title }}</div>
            <p class="r-slogan">{{ result.woman.badge }}</p>
            <div class="vitality">
              <span>与她的相似指数</span>
              <div class="vit-track"><i :style="{ width: result.similarity + '%' }"></i></div>
              <b>{{ result.similarity }}%</b>
            </div>
          </div>

          <div class="card hero">
            <h3>🪞 为什么是她</h3>
            <p class="hero-signature">{{ result.woman.signature }}</p>
            <blockquote>{{ result.woman.quote }}</blockquote>
            <div class="tags">
              <span v-for="t in result.woman.traits" :key="t" class="tag">#{{ t }}</span>
            </div>
            <p class="desc-line">{{ result.woman.achievement }}</p>
          </div>

          <div class="card">
            <h3>🏛️ 她做成了什么</h3>
            <p v-for="(a, i) in result.woman.achievements" :key="i" class="scene-line">
              <em>{{ i + 1 }}</em>{{ a }}
            </p>
          </div>

          <div class="card verdict">
            <h3>🩺 一句话诊断</h3>
            <p>{{ result.verdict }}</p>
          </div>

          <div class="card">
            <h3>🎞️ 她的名场面</h3>
            <p v-for="(s, i) in result.woman.scenes" :key="i" class="scene-line">
              <em>{{ i + 1 }}</em>{{ s }}
            </p>
          </div>

          <div class="card">
            <h3>🧭 四维拆解</h3>
            <div v-for="(d, i) in result.dims" :key="d.key" class="dim-row">
              <div class="dim-line"><span>{{ d.icon }} {{ d.name }}</span><b>{{ d.value }}%</b></div>
              <div class="bar">
                <div
                  class="bar-fill"
                  :style="{ width: d.value + '%', animationDelay: i * 0.12 + 's' }"
                ></div>
              </div>
              <p class="dim-text">{{ d.text }}</p>
            </div>
          </div>

          <div class="card buddy">
            <h3>👀 旁人视角</h3>
            <p>{{ result.woman.teammate }}</p>
          </div>

          <div class="card tips">
            <h3>👑 你的大女主之路 · 三步</h3>
            <p v-for="(t, i) in result.woman.path" :key="i" class="desc-line step-line">
              <em>{{ i + 1 }}</em>{{ t }}
            </p>
          </div>

          <div class="card tips">
            <h3>🧩 补上最短的一块板 · {{ result.weakest.name }}</h3>
            <p v-for="(t, i) in pathTips" :key="i" class="desc-line step-line">
              <em>{{ i + 1 }}</em>{{ t }}
            </p>
          </div>

          <div class="card dark">
            <h3>⚠️ 她也有暗面</h3>
            <p>{{ result.woman.darkSide }}</p>
          </div>

          <div class="card runner">
            <h3>🎐 你的第二相似人物</h3>
            <p class="runner-name">{{ result.runnerUp.woman.icon }} {{ result.runnerUp.woman.name }} · {{ result.runnerUp.woman.title }}（{{ result.runnerUp.similarity }}%）</p>
            <p class="desc-line">{{ result.runnerUp.woman.achievement }}</p>
          </div>

          <div class="result-actions">
            <details class="share-details">
              <summary>看看要分享出去的文字全文</summary>
              <pre class="share-preview">{{ shareText }}</pre>
            </details>

            <button class="primary result-btn" @click="copyResult">
              {{ copied ? '已复制，去粘贴吧' : '复制我的结果' }}
            </button>
            <button class="export-btn" :disabled="exporting" @click="exportImage">
              <span aria-hidden="true">⬇️</span>
              导出全页图片分享
              <span v-if="exporting" class="export-spinner" aria-hidden="true"></span>
            </button>
            <p v-if="exportError" class="export-error">{{ exportError }}</p>
            <button class="ghost" @click="restart">再测一次</button>
          </div>
          <p class="foot">娱乐向趣味测试，结果仅供参考，不构成心理诊断。</p>
        </section>
      </Transition>
    </main>
  </div>
</template>

<style scoped>
.page {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  overflow: clip;
  background: var(--grad);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', sans-serif;
  color: #3a2743;
  isolation: isolate;
}

/* ---------- 背景装饰 ---------- */
.bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.glow { position: absolute; border-radius: 50%; filter: blur(50px); opacity: .55; }
.glow-a { width: 300px; height: 300px; top: -90px; left: -70px; background: #E7C8F0; animation: float-a 12s ease-in-out infinite alternate; }
.glow-b { width: 260px; height: 260px; top: 32%; right: -90px; background: #B98AC5; animation: float-b 15s ease-in-out infinite alternate; }
.glow-c { width: 320px; height: 320px; bottom: -120px; left: 10%; background: #F6D78A; opacity: .28; animation: float-a 18s ease-in-out infinite alternate-reverse; }
.grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px);
  background-size: 38px 38px;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 78%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 78%);
}
.palace {
  position: absolute; left: 0; right: 0; bottom: 8%; height: 180px;
  background: linear-gradient(to top, rgba(74,46,90,.32), rgba(74,46,90,0));
  clip-path: polygon(0 100%, 0 52%, 8% 52%, 8% 30%, 20% 30%, 20% 52%, 30% 52%, 30% 16%, 44% 16%, 44% 44%, 56% 44%, 56% 8%, 70% 8%, 70% 40%, 82% 40%, 82% 26%, 92% 26%, 92% 56%, 100% 56%, 100% 100%);
  opacity: .45;
}
.dots-bg {
  position: absolute; inset: 0;
  background-image: radial-gradient(rgba(255,255,255,.32) 1.5px, transparent 1.5px);
  background-size: 26px 26px;
  opacity: .2;
}
@keyframes float-a { from { transform: translate(0, 0) scale(1); } to { transform: translate(30px, 40px) scale(1.12); } }
@keyframes float-b { from { transform: translate(0, 0); } to { transform: translate(-24px, 28px); } }

.wrap {
  position: relative; z-index: 1; max-width: 520px; margin: 0 auto;
  padding: clamp(24px, 5vh, 46px) 18px clamp(40px, 8vh, 60px);
  padding-top: max(clamp(24px, 5vh, 46px), env(safe-area-inset-top));
  padding-bottom: max(40px, env(safe-area-inset-bottom));
  padding-left: max(18px, env(safe-area-inset-left));
  padding-right: max(18px, env(safe-area-inset-right));
}

/* ---------- 转场 ---------- */
.stage-enter-active, .stage-leave-active { transition: opacity .32s ease, transform .32s ease; }
.stage-enter-from { opacity: 0; transform: translateY(14px); }
.stage-leave-to { opacity: 0; transform: translateY(-10px); }
.q-enter-active, .q-leave-active { transition: opacity .22s ease, transform .22s ease; }
.q-enter-from { opacity: 0; transform: translateX(18px); }
.q-leave-to { opacity: 0; transform: translateX(-18px); }
.quip-enter-active { transition: opacity .2s ease, transform .26s cubic-bezier(.34,1.56,.64,1); }
.quip-leave-active { transition: opacity .12s ease; }
.quip-enter-from { opacity: 0; transform: translateY(8px) scale(.97); }
.quip-leave-to { opacity: 0; }
.line-enter-active, .line-leave-active { transition: opacity .2s ease, transform .2s ease; }
.line-enter-from { opacity: 0; transform: translateY(6px); }
.line-leave-to { opacity: 0; transform: translateY(-6px); }

/* ---------- 开篇 ---------- */
.intro { text-align: center; padding-top: 20px; }
.brand { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; letter-spacing: 2px; color: #FFF6DA; font-weight: 700; }
.brand i { width: 8px; height: 8px; border-radius: 50%; background: #F6D78A; box-shadow: 0 0 0 4px rgba(246,215,138,.28); }
.title { margin: 20px 0 10px; font-size: 34px; font-weight: 800; color: #FFFFFF; letter-spacing: 2px; text-shadow: 0 4px 18px rgba(74,46,90,.3); }
.subtitle { font-size: 14px; line-height: 1.8; color: #FFFFFF; margin: 0 auto; max-width: 320px; opacity: .95; }
.cover {
  margin: 24px auto 12px; padding: 15px 24px;
  font-size: 25px; font-weight: 800; color: #4A2E5A; letter-spacing: 2px;
  background: #FDF6F8; border: 1.5px solid #F6D78A; border-radius: 20px;
  box-shadow: 0 14px 36px rgba(74,46,90,.22);
}
.intro-hook { max-width: 340px; margin: 16px auto; font-size: 13px; line-height: 1.9; color: #FFFFFF; opacity: .95; }
.features { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 18px auto 0; }
.feature {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 12px; font-size: 12px; color: #4A2E5A; font-weight: 700;
  background: #FDF6F8; border-radius: 999px;
  box-shadow: 0 4px 14px rgba(74,46,90,.16);
}
.feature b { font-size: 14px; }
.gallery { margin: 22px auto 0; padding: 16px; border-radius: 18px; background: rgba(255,255,255,.9); border: 1px solid rgba(246,215,138,.8); text-align: left; }
.gallery-title { margin: 0 0 12px; font-size: 13px; font-weight: 800; color: #4A2E5A; text-align: center; }
.gallery-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.gallery-item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 10px; background: #F7EDF6; }
.gallery-icon { font-size: 18px; }
.gallery-text { display: flex; flex-direction: column; line-height: 1.35; }
.gallery-text b { font-size: 12px; color: #4A2E5A; }
.gallery-text small { font-size: 10px; color: #8C5A9E; }
.meta { font-size: 13px; color: #FFF3D4; margin: 20px 0 22px; }
.primary {
  display: block; width: 100%; max-width: 300px; margin: 0 auto;
  padding: 16px; border: 0; border-radius: 999px;
  background: #F6D78A; color: #4A2E5A;
  font-size: 16px; font-weight: 800; letter-spacing: 1px;
  cursor: pointer;
  box-shadow: 0 10px 26px rgba(74,46,90,.3);
  transition: transform .18s ease, box-shadow .22s ease, background .2s ease;
}
.primary:hover { transform: translateY(-2px); background: #FFE9AE; box-shadow: 0 16px 32px rgba(74,46,90,.34); }
.primary:active { transform: scale(.97) translateY(0); }
.hint { margin-top: 16px; font-size: 12px; color: #FFF3D4; }

/* ---------- 答题 ---------- */
.quiz-head {
  position: sticky; top: 0; z-index: 5;
  margin: -10px -6px 6px;
  padding: max(8px, env(safe-area-inset-top)) 6px 8px;
  background: linear-gradient(180deg, #8C5A9E 0%, #8C5A9E 76%, #A675B3 100%);
}
.page.exporting .ring { filter: none !important; }
.page.exporting svg { background: transparent !important; }
.page.exporting .result-actions { display: none !important; }
.page.exporting .export-spinner { display: none !important; }
.page.exporting *,
.page.exporting *::before,
.page.exporting *::after {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  box-shadow: none !important;
  text-shadow: none !important;
  animation: none !important;
  transition: none !important;
}
.quiz-top { display: flex; justify-content: space-between; align-items: center; color: #FFFFFF; margin-bottom: 12px; }
.count { font-size: 24px; font-weight: 800; }
.count em { font-size: 13px; font-style: normal; opacity: .8; font-weight: 500; }
.dim { font-size: 12px; padding: 5px 12px; border-radius: 999px; background: #A675B3; border: 1px solid #D7B8E0; color: #FFF6DA; }
.track { height: 6px; border-radius: 6px; background: #C9A8D4; overflow: hidden; }
.fill { height: 100%; background: #F6D78A; border-radius: 6px; transition: width .38s cubic-bezier(.22,1,.36,1); }
.dim-nav { display: flex; gap: 6px; margin: 12px 0 2px; }
.dim-chip {
  flex: 1; text-align: center; padding: 6px 2px; border-radius: 999px;
  font-size: 10px; color: #FFF3D4;
  background: #9A6CAC; border: 1px solid #C9A8D4;
  transition: all .3s ease;
}
.dim-chip.active { background: #F6D78A; color: #4A2E5A; font-weight: 800; transform: translateY(-2px); }
.dim-chip.done { background: #C9A8D4; color: #4A2E5A; font-weight: 700; }

.q-block { min-height: clamp(360px, 58dvh, 470px); }
.scene { display: inline-flex; align-items: center; gap: 7px; margin-top: 22px; padding: 6px 12px 6px 8px; border-radius: 999px; background: #FDF6F8; box-shadow: 0 4px 12px rgba(74,46,90,.16); }
.scene-icon { font-size: 15px; }
.scene-text { font-size: 11px; font-weight: 800; color: #4A2E5A; letter-spacing: 1px; }
.q-text { margin: 16px 0 8px; font-size: 20px; font-weight: 800; line-height: 1.6; color: #FFFFFF; }
.lead { margin: 0 0 18px; font-size: 12px; color: #FFF3D4; line-height: 1.7; }
.options { display: flex; flex-direction: column; gap: 11px; }
.option {
  display: flex; align-items: flex-start; gap: 12px; width: 100%;
  padding: 13px 15px; border: 1.5px solid #F6D78A; border-radius: 16px;
  background: #FDF6F8; color: #4A2E5A; text-align: left;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(74,46,90,.14);
  transition: transform .16s ease, box-shadow .2s ease, background .2s ease, border-color .2s ease, opacity .2s ease;
}
.option:hover:not(:disabled) { transform: translateY(-2px); background: #FFFFFF; box-shadow: 0 12px 26px rgba(74,46,90,.24); }
.option:active:not(:disabled) { transform: scale(.985) translateY(0); }
.option:disabled { cursor: default; }
.option.dimmed { opacity: .5; transform: scale(.98); }
.option.picked {
  background: linear-gradient(135deg, #B98AC5 0%, #8C5A9E 55%, #4A2E5A 100%);
  border-color: #F6D78A; color: #FFFFFF; opacity: 1; transform: scale(1.02);
}
.key {
  flex: 0 0 28px; height: 28px; border-radius: 50%;
  background: #F7EDF6; color: #4A2E5A;
  font-weight: 800; display: flex; align-items: center; justify-content: center; font-size: 12px;
  transition: background .2s ease, color .2s ease;
}
.option.picked .key { background: #F6D78A; color: #4A2E5A; }
.opt-body { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.label { font-size: 14px; font-weight: 700; line-height: 1.4; }
.hint { font-size: 11px; opacity: .66; line-height: 1.4; }
.option.picked .hint { opacity: .88; }
.check { flex: 0 0 20px; height: 20px; opacity: 0; transform: scale(.4); transition: opacity .18s ease, transform .22s cubic-bezier(.34,1.56,.64,1); }
.check svg { width: 20px; height: 20px; fill: none; stroke: #F6D78A; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.option.picked .check { opacity: 1; transform: scale(1); }
.quip-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%; margin-top: 14px; padding: 12px 14px;
  border: 1px solid #F6D78A; border-radius: 14px;
  background: #FDF6F8; color: #4A2E5A;
  font-size: 12px; font-weight: 700; text-align: left;
  box-shadow: 0 8px 22px rgba(74,46,90,.24); cursor: pointer;
  animation: quip-pop .3s cubic-bezier(.34,1.56,.64,1);
}
.quip-bar em { flex-shrink: 0; font-size: 11px; font-style: normal; color: #8C5A9E; }
@keyframes quip-pop { from { transform: translateY(10px) scale(.96); opacity: 0; } to { transform: none; opacity: 1; } }
.quad { text-align: center; font-size: 12px; color: #FFF3D4; margin-top: 18px; }

/* ---------- 计算中 ---------- */
.loading { text-align: center; padding-top: 30vh; color: #FFFFFF; }
.loader { display: flex; justify-content: center; gap: 9px; margin-bottom: 20px; }
.loader span { width: 11px; height: 11px; border-radius: 50%; background: #F6D78A; animation: bounce 1s infinite ease-in-out; }
.loader span:nth-child(2) { animation-delay: .12s; }
.loader span:nth-child(3) { animation-delay: .24s; }
@keyframes bounce { 0%, 80%, 100% { transform: translateY(0); opacity: .35; } 40% { transform: translateY(-12px); opacity: 1; } }
.load-line { min-height: 22px; font-size: 15px; font-weight: 700; }
.load-steps { display: flex; flex-direction: column; gap: 6px; margin-top: 26px; font-size: 12px; opacity: .85; }

/* ---------- 结果 ---------- */
.r-head { text-align: center; color: #FFFFFF; padding: 10px 0 22px; }
.ring { position: relative; width: 150px; height: 150px; margin: 0 auto 12px; filter: drop-shadow(0 8px 20px rgba(74,46,90,.3)); }
.ring svg { transform: rotate(-90deg); }
.ring-bg { fill: none; stroke: #D7B8E0; stroke-width: 10; }
.ring-fg { fill: none; stroke: #F6D78A; stroke-width: 10; stroke-linecap: round; transition: stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1); }
.ring-num { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.ring-num b { font-size: 44px; font-weight: 800; color: #FFFFFF; }
.ring-num span { font-size: 16px; margin-top: 16px; color: #FFFFFF; }
.ring-label { position: absolute; bottom: 18px; left: 0; right: 0; font-size: 10px; color: #FFF3D4; }
.r-level { font-size: 27px; font-weight: 800; }
.r-badge { display: inline-block; margin-top: 8px; padding: 5px 14px; border-radius: 999px; background: #A675B3; border: 1px solid #F6D78A; font-size: 12px; color: #FFF6DA; }
.r-slogan { margin: 12px auto 0; font-size: 14px; line-height: 1.7; max-width: 300px; color: #FFF6DA; font-weight: 700; }
.vitality { display: flex; align-items: center; gap: 8px; max-width: 290px; margin: 16px auto 0; font-size: 11px; }
.vit-track { flex: 1; height: 6px; border-radius: 6px; background: #C9A8D4; overflow: hidden; }
.vit-track i { display: block; height: 100%; background: #F6D78A; border-radius: 6px; transition: width .8s ease; }

.card {
  background: #FDF6F8; border: 1px solid #F6D78A;
  border-radius: 18px; padding: 20px; margin-bottom: 14px;
  box-shadow: 0 10px 28px rgba(74,46,90,.16);
}
.card h3 { margin: 0 0 12px; font-size: 15px; color: #4A2E5A; }
.desc-line { margin: 6px 0; font-size: 13px; line-height: 1.7; color: #5C4565; }
.hero-signature { margin: 0 0 12px; font-size: 17px; font-weight: 800; color: #8C5A9E; line-height: 1.6; }
blockquote { margin: 12px 0; padding: 12px 14px; border-left: 3px solid #F6D78A; background: #F7EDF6; border-radius: 0 10px 10px 0; font-size: 13px; color: #4A2E5A; }
.verdict p { margin: 0; font-size: 13px; line-height: 1.9; color: #5C4565; }
.scene-line { display: flex; gap: 10px; margin: 8px 0; font-size: 13px; line-height: 1.7; color: #5C4565; }
.scene-line em, .step-line em { flex: 0 0 18px; height: 18px; margin-top: 2px; border-radius: 50%; background: #F7EDF6; color: #8C5A9E; font-size: 11px; font-style: normal; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.step-line { display: flex; gap: 10px; }

.dim-row { margin-bottom: 16px; }
.dim-line { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 7px; color: #4A2E5A; }
.dim-line b { color: #8C5A9E; }
.bar { height: 8px; border-radius: 8px; background: #EFE1ED; overflow: hidden; }
.bar-fill { height: 100%; background: #8C5A9E; border-radius: 8px; transform-origin: left center; animation: grow .8s cubic-bezier(.22,1,.36,1) both; }
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.dim-text { margin: 6px 0 0; font-size: 11px; line-height: 1.6; color: #7A6482; }

.tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.tag { padding: 6px 12px; border-radius: 999px; background: #F7EDF6; color: #8C5A9E; font-size: 12px; font-weight: 700; }
.buddy p { margin: 0; font-size: 13px; line-height: 1.8; color: #5C4565; }
.dark { border-color: #E2B4A6; }
.dark p { margin: 0; font-size: 13px; line-height: 1.8; color: #8C4A3E; }
.runner-name { margin: 0 0 8px; font-size: 14px; font-weight: 800; color: #8C5A9E; }

.result-actions { margin-top: 18px; }
.share-details { margin-bottom: 14px; padding: 12px 16px; border-radius: 14px; background: #A675B3; border: 1px solid #F6D78A; }
.share-details summary { cursor: pointer; font-size: 12px; color: #FFFFFF; font-weight: 700; }
.share-preview { margin: 12px 0 0; padding: 12px; border-radius: 10px; background: #FDF6F8; color: #4A2E5A; font-size: 11px; line-height: 1.7; white-space: pre-wrap; word-break: break-word; max-height: 260px; overflow: auto; }
.result .primary { max-width: none; width: 100%; }
.export-btn {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; margin-top: 10px; padding: 13px;
  border: 1.5px solid #F6D78A; border-radius: 999px;
  background: #FDF6F8; color: #4A2E5A;
  font-size: 14px; font-weight: 700; cursor: pointer;
  box-shadow: 0 6px 18px rgba(74,46,90,.2);
  transition: transform .16s ease, background .2s ease;
}
.export-btn:hover:not(:disabled) { background: #FFFFFF; transform: translateY(-2px); }
.export-btn:active:not(:disabled) { transform: scale(.98); }
.export-btn:disabled { opacity: .7; cursor: wait; }
.export-spinner { width: 12px; height: 12px; border-radius: 50%; border: 2px solid #D7B8E0; border-top-color: #4A2E5A; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.export-error { margin: 8px 0 0; text-align: center; font-size: 12px; color: #FFFFFF; }
.ghost {
  display: block; width: 100%; margin-top: 10px; padding: 13px;
  border: 1.5px solid #F6D78A; border-radius: 999px;
  background: #A675B3; color: #FFFFFF; font-size: 14px; font-weight: 700; cursor: pointer;
  transition: background .2s ease, transform .16s ease;
}
.ghost:hover { background: #8C5A9E; }
.ghost:active { transform: scale(.98); }
.foot { text-align: center; font-size: 11px; color: #FFF3D4; margin-top: 18px; }

/* 矮屏 / 横屏：保证一屏内能看到题目和四个选项 */
@media (max-height: 720px) {
  .wrap { padding-top: max(12px, env(safe-area-inset-top)); padding-bottom: max(24px, env(safe-area-inset-bottom)); }
  .intro { padding-top: 4px; }
  .title { font-size: 28px; margin: 12px 0 6px; }
  .subtitle { line-height: 1.6; }
  .cover { margin: 14px auto 8px; padding: 11px 18px; font-size: 21px; }
  .intro-hook { margin: 10px auto; line-height: 1.6; }
  .features { margin-top: 10px; gap: 6px; }
  .feature { padding: 6px 10px; font-size: 11px; }
  .gallery { margin-top: 12px; padding: 10px; }
  .gallery-grid { gap: 5px; }
  .gallery-item { padding: 5px 8px; }
  .meta { margin: 12px 0 14px; }
  .q-block { min-height: 0; }
  .scene { margin-top: 10px; }
  .q-text { font-size: 18px; margin: 10px 0 6px; line-height: 1.5; }
  .lead { margin-bottom: 12px; line-height: 1.5; }
  .options { gap: 8px; }
  .option { padding: 10px 12px; }
  .label { font-size: 13px; }
  .hint { font-size: 10px; }
  .quip-bar { margin-top: 10px; padding: 10px 12px; }
  .quad { margin-top: 12px; }
  .loading { padding-top: 18vh; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .wrap { max-width: 620px; padding-left: max(16px, env(safe-area-inset-left)); padding-right: max(16px, env(safe-area-inset-right)); }
  .intro-hook, .gallery { display: none; }
  .q-block { min-height: 0; }
  .dim-chip { font-size: 9px; padding: 4px 2px; }
}
@media (max-width: 360px) {
  .title { font-size: 29px; }
  .q-text { font-size: 18px; }
  .label { font-size: 13px; }
  .dim-chip { font-size: 9px; }
}

@media (prefers-reduced-motion: reduce) {
  .glow, .loader span, .bar-fill, .quip-bar { animation: none !important; }
}
</style>
