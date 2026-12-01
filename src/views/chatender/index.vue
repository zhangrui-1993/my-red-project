<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { toPng } from 'html-to-image'
import { DIMENSIONS, INTRO_FEATURES, LOADING_LINES, QUESTIONS, config } from './data'
import { buildShareText, calcResult } from './scoring'
import type { TestResult, TestStep } from './types'

const TOTAL = QUESTIONS.length
const RING_R = 62
const RING_C = 2 * Math.PI * RING_R
const LOAD_STEPS = ['16 个答案已锁定', '4 个维度正在对齐', '你的聊天人设生成中']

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

/** 把整张结果页导出为 PNG，可直接发朋友圈/小红书 */
async function exportImage() {
  if (!pageEl.value || exporting.value || !result.value) return
  exporting.value = true
  exportError.value = ''
  const node = pageEl.value
  const originalBg = node.style.background
  // 导出时去掉毛玻璃/阴影/背景装饰，foreignObject 渲染这些效果容易产生黑块
  node.classList.add('exporting')
  node.style.background = config.theme.grad
  try {
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: config.theme.deep,
      width: node.scrollWidth,
      height: Math.max(node.scrollHeight, window.innerHeight),
      style: { margin: '0', transform: 'none' },
    })
    const link = document.createElement('a')
    link.download = `${config.name}-${result.value.level.name}.png`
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
      '--main': config.theme.main,
      '--deep': config.theme.deep,
      '--soft': config.theme.soft,
      '--grad': config.theme.grad,
    }"
  >
    <!-- 背景装饰层：纯 CSS，无图片资源 -->
    <div class="bg" aria-hidden="true">
      <div class="glow glow-a"></div>
      <div class="glow glow-b"></div>
      <div class="glow glow-c"></div>
      <div class="grid"></div>
      <div class="speech speech-a"></div>
      <div class="speech speech-b"></div>
      <div class="speech speech-c"></div>
      <div class="dots-bg"></div>
    </div>

    <main class="wrap">
      <!-- 开篇 -->
      <Transition name="stage" mode="out-in">
        <section v-if="step === 'intro'" key="intro" class="intro">
          <div class="brand"><i></i>{{ config.eyebrow }}</div>
          <h1 class="title">{{ config.name }}</h1>
          <p class="subtitle">{{ config.subtitle }}</p>
          <div class="cover">{{ config.coverText }}</div>
          <p class="intro-hook">{{ config.hook }}</p>
          <div class="features">
            <span v-for="f in INTRO_FEATURES" :key="f.text" class="feature">
              <b>{{ f.icon }}</b>{{ f.text }}
            </span>
          </div>
          <div class="meta">{{ config.meta }}</div>
          <button class="primary intro-btn" @click="start">开始测试</button>
          <p class="hint">凭第一直觉作答，结果更准</p>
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
                  fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="10"
                  style="fill: none; stroke: rgba(255,255,255,0.28); stroke-width: 10"
                />
                <circle
                  class="ring-fg"
                  cx="75" cy="75" :r="RING_R"
                  fill="none" stroke="#ffffff" stroke-width="10"
                  :stroke-dasharray="RING_C" :stroke-dashoffset="ringOffset"
                  style="fill: none; stroke: #ffffff; stroke-width: 10"
                />
              </svg>
              <div class="ring-num"><b>{{ result.index }}</b><span>%</span></div>
            </div>
            <div class="r-level">{{ result.level.icon }} {{ result.level.name }}</div>
            <div class="r-badge">{{ result.level.badge }}</div>
            <p class="r-slogan">{{ result.level.slogan }}</p>
            <p class="r-persona">{{ result.level.persona }}</p>
            <div class="vitality">
              <span>聊天续航指数</span>
              <div class="vit-track"><i :style="{ width: result.vitality + '%' }"></i></div>
              <b>{{ result.vitality }}%</b>
            </div>
          </div>

          <div class="card">
            <h3>🪞 你的聊天体质</h3>
            <p v-for="(line, i) in result.level.desc" :key="i" class="desc-line">· {{ line }}</p>
            <blockquote>「{{ result.level.quote }}」</blockquote>
          </div>

          <div class="card verdict">
            <h3>🩺 一句话诊断</h3>
            <p>{{ result.verdict }}</p>
          </div>

          <div class="card">
            <h3>🎞️ 名场面回放</h3>
            <p v-for="(s, i) in result.level.scenes" :key="i" class="scene-line">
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

          <div class="tags">
            <span v-for="k in result.keywords" :key="k" class="tag">#{{ k }}</span>
          </div>

          <div class="card buddy">
            <h3>👀 队友视角</h3>
            <p>{{ result.level.teammate }}</p>
            <div class="signature">人设签名：{{ result.level.signature }}</div>
          </div>

          <div class="card tips">
            <h3>💡 给你的小建议</h3>
            <p v-for="(t, i) in result.level.tips" :key="i" class="desc-line">
              <em>{{ i + 1 }}</em>{{ t }}
            </p>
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
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  color: #2e3050;
  isolation: isolate;
}

/* ---------- 背景装饰 ---------- */
.bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.glow { position: absolute; border-radius: 50%; filter: blur(50px); opacity: .55; }
.glow-a { width: 300px; height: 300px; top: -90px; left: -70px; background: #c9d3ff; animation: float-a 12s ease-in-out infinite alternate; }
.glow-b { width: 260px; height: 260px; top: 32%; right: -90px; background: #8b9bf0; animation: float-b 15s ease-in-out infinite alternate; }
.glow-c { width: 320px; height: 320px; bottom: -120px; left: 10%; background: #e3c9f5; animation: float-a 18s ease-in-out infinite alternate-reverse; }
.grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.055) 1px, transparent 1px);
  background-size: 38px 38px;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 78%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 78%);
}
.speech {
  position: absolute;
  border: 2px solid rgba(255,255,255,.2);
  border-radius: 26px;
  opacity: .45;
  animation: float-b 14s ease-in-out infinite alternate;
}
.speech::after {
  content: '';
  position: absolute;
  left: 20px;
  bottom: -9px;
  width: 16px;
  height: 16px;
  border-left: 2px solid rgba(255,255,255,.2);
  border-bottom: 2px solid rgba(255,255,255,.2);
  transform: rotate(-45deg);
}
.speech-a { width: 96px; height: 54px; top: 14%; right: 8%; }
.speech-b { width: 70px; height: 42px; top: 58%; left: 4%; animation-delay: 3s; }
.speech-c { width: 120px; height: 60px; bottom: 12%; right: 6%; animation-delay: 6s; }
.dots-bg {
  position: absolute; inset: 0;
  background-image: radial-gradient(rgba(255,255,255,.3) 1.5px, transparent 1.5px);
  background-size: 26px 26px;
  opacity: .22;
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
.intro { text-align: center; padding-top: 30px; }
.brand { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; letter-spacing: 2px; color: var(--deep); font-weight: 700; }
.brand i { width: 8px; height: 8px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px rgba(255,255,255,.35); }
.title { margin: 22px 0 10px; font-size: 34px; font-weight: 800; color: #fff; letter-spacing: 1px; text-shadow: 0 4px 18px rgba(74,86,168,.25); }
.subtitle { font-size: 14px; line-height: 1.8; color: #fff; margin: 0 auto; max-width: 320px; opacity: .92; }
.cover {
  margin: 30px auto 12px; padding: 16px 24px;
  font-size: 25px; font-weight: 800; color: var(--deep); letter-spacing: 2px;
  background: rgba(255,255,255,.88); backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,.9); border-radius: 20px;
  box-shadow: 0 14px 36px rgba(74,86,168,.18);
}
.intro-hook { max-width: 340px; margin: 18px auto; font-size: 13px; line-height: 1.9; color: #fff; opacity: .95; }
.features { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 20px auto 0; }
.feature {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 12px; font-size: 12px; color: var(--deep); font-weight: 600;
  background: rgba(255,255,255,.86); border-radius: 999px;
  box-shadow: 0 4px 14px rgba(74,86,168,.12);
}
.feature b { font-size: 14px; }
.meta { font-size: 13px; color: rgba(255,255,255,.9); margin: 20px 0 24px; }
.primary {
  display: block; width: 100%; max-width: 300px; margin: 0 auto;
  padding: 16px; border: 0; border-radius: 999px;
  background: #fff; color: var(--deep);
  font-size: 16px; font-weight: 800; letter-spacing: 1px;
  cursor: pointer;
  box-shadow: 0 10px 26px rgba(74,86,168,.26);
  transition: transform .18s ease, box-shadow .22s ease, background .2s ease;
}
.primary:hover { transform: translateY(-2px); box-shadow: 0 16px 32px rgba(74,86,168,.32); }
.primary:active { transform: scale(.97) translateY(0); box-shadow: 0 6px 16px rgba(74,86,168,.22); }
.hint { margin-top: 16px; font-size: 12px; color: rgba(255,255,255,.82); }

/* ---------- 答题 ---------- */
/* 顶部进度区吸顶 + 安全区兼容：刘海屏/状态栏下不被遮挡，滚动时始终可见 */
.quiz-head {
  position: sticky; top: 0; z-index: 5;
  margin: -10px -6px 6px;
  padding: max(8px, env(safe-area-inset-top)) 6px 8px;
  background: linear-gradient(180deg, #6C7BD8 0%, #6C7BD8 76%, #8795E2 100%);
}
/* 导出 PNG 时消除 foreignObject 不支持的视觉效果，避免进度条背景变黑；背景装饰层保留 */
.page.exporting .ring { filter: none !important; }
.page.exporting svg { background: transparent !important; }
/* 导出时隐藏底部操作区：正文预览、复制/导出/重测按钮都不进图片 */
.page.exporting .result-actions { display: none !important; }
/* 导出瞬间隐藏转圈，保证图片里是静态按钮文案 */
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
.quiz-top { display: flex; justify-content: space-between; align-items: center; color: #fff; margin-bottom: 12px; }
.count { font-size: 24px; font-weight: 800; text-shadow: 0 2px 10px rgba(74,86,168,.2); }
.count em { font-size: 13px; font-style: normal; opacity: .8; font-weight: 500; }
.dim { font-size: 12px; padding: 5px 12px; border-radius: 999px; background: rgba(255,255,255,.24); border: 1px solid rgba(255,255,255,.35); backdrop-filter: blur(6px); }
.track { height: 6px; border-radius: 6px; background: rgba(255,255,255,.3); overflow: hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,.08); }
.fill { height: 100%; background: linear-gradient(90deg, #fff, #eef1ff); border-radius: 6px; transition: width .38s cubic-bezier(.22,1,.36,1); box-shadow: 0 0 10px rgba(255,255,255,.7); }
.dim-nav { display: flex; gap: 6px; margin: 12px 0 2px; }
.dim-chip {
  flex: 1; text-align: center; padding: 6px 2px; border-radius: 999px;
  font-size: 10px; color: rgba(255,255,255,.85);
  background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.2);
  transition: all .3s ease;
}
.dim-chip.active { background: #fff; color: var(--deep); font-weight: 700; transform: translateY(-2px); box-shadow: 0 6px 14px rgba(74,86,168,.2); }
.dim-chip.done { background: rgba(255,255,255,.32); font-weight: 600; }

.q-block { min-height: clamp(360px, 58dvh, 470px); }
.scene { display: inline-flex; align-items: center; gap: 7px; margin-top: 22px; padding: 6px 12px 6px 8px; border-radius: 999px; background: rgba(255,255,255,.9); box-shadow: 0 4px 12px rgba(74,86,168,.14); }
.scene-icon { font-size: 15px; }
.scene-text { font-size: 11px; font-weight: 700; color: var(--deep); letter-spacing: 1px; }
.q-text { margin: 16px 0 8px; font-size: 20px; font-weight: 800; line-height: 1.6; color: var(--deep); text-shadow: 0 1px 0 rgba(255,255,255,.35); }
.lead { margin: 0 0 18px; font-size: 12px; color: rgba(255,255,255,.92); line-height: 1.7; }
.options { display: flex; flex-direction: column; gap: 11px; }
.option {
  display: flex; align-items: flex-start; gap: 12px; width: 100%;
  padding: 13px 15px; border: 1.5px solid rgba(255,255,255,.85); border-radius: 16px;
  background: rgba(255,255,255,.9); backdrop-filter: blur(8px);
  color: #3a3c60; text-align: left;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(74,86,168,.1);
  transition: transform .16s ease, box-shadow .2s ease, background .2s ease, border-color .2s ease, opacity .2s ease;
}
.option:hover:not(:disabled) {
  transform: translateY(-2px);
  background: #fff;
  border-color: var(--main);
  box-shadow: 0 12px 26px rgba(74,86,168,.22);
}
.option:active:not(:disabled) { transform: scale(.985) translateY(0); }
.option:disabled { cursor: default; }
.option.dimmed { opacity: .5; transform: scale(.98); }
.option.picked {
  background: var(--grad);
  border-color: #fff;
  color: #fff;
  opacity: 1;
  transform: scale(1.02);
  box-shadow: 0 12px 30px rgba(74,86,168,.35), inset 0 0 0 1px rgba(255,255,255,.4);
}
.key {
  flex: 0 0 28px; height: 28px; border-radius: 50%;
  background: var(--soft); color: var(--deep);
  font-weight: 800; display: flex; align-items: center; justify-content: center; font-size: 12px;
  transition: background .2s ease, color .2s ease;
}
.option.picked .key { background: rgba(255,255,255,.28); color: #fff; }
.opt-body { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.label { font-size: 14px; font-weight: 700; line-height: 1.4; }
.hint { font-size: 11px; opacity: .62; line-height: 1.4; }
.option.picked .hint { opacity: .85; }
.check { flex: 0 0 20px; height: 20px; opacity: 0; transform: scale(.4); transition: opacity .18s ease, transform .22s cubic-bezier(.34,1.56,.64,1); }
.check svg { width: 20px; height: 20px; fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.option.picked .check { opacity: 1; transform: scale(1); }
.quip-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%; margin-top: 14px; padding: 12px 14px;
  border: 1px solid rgba(255,255,255,.65); border-radius: 14px;
  background: rgba(255,255,255,.94); color: var(--deep);
  font-size: 12px; font-weight: 600; text-align: left;
  box-shadow: 0 8px 22px rgba(74,86,168,.22); cursor: pointer;
  animation: quip-pop .3s cubic-bezier(.34,1.56,.64,1);
}
.quip-bar em { flex-shrink: 0; font-size: 11px; font-style: normal; color: var(--main); }
@keyframes quip-pop { from { transform: translateY(10px) scale(.96); opacity: 0; } to { transform: none; opacity: 1; } }
.quad { text-align: center; font-size: 12px; color: rgba(255,255,255,.85); margin-top: 18px; }

/* ---------- 计算中 ---------- */
.loading { text-align: center; padding-top: 30vh; color: #fff; }
.loader { display: flex; justify-content: center; gap: 9px; margin-bottom: 20px; }
.loader span {
  width: 11px; height: 11px; border-radius: 50%; background: #fff;
  animation: bounce 1s infinite ease-in-out;
}
.loader span:nth-child(2) { animation-delay: .12s; }
.loader span:nth-child(3) { animation-delay: .24s; }
@keyframes bounce { 0%, 80%, 100% { transform: translateY(0); opacity: .35; } 40% { transform: translateY(-12px); opacity: 1; } }
.load-line { min-height: 22px; font-size: 15px; font-weight: 700; }
.load-steps { display: flex; flex-direction: column; gap: 6px; margin-top: 26px; font-size: 12px; opacity: .82; }

/* ---------- 结果 ---------- */
.r-head { text-align: center; color: #fff; padding: 10px 0 22px; }
.ring { position: relative; width: 150px; height: 150px; margin: 0 auto 14px; filter: drop-shadow(0 8px 20px rgba(74,86,168,.28)); }
.ring svg { transform: rotate(-90deg); }
.ring-bg { fill: none; stroke: rgba(255,255,255,.28); stroke-width: 10; }
.ring-fg { fill: none; stroke: #fff; stroke-width: 10; stroke-linecap: round; transition: stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1); }
.ring-num { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.ring-num b { font-size: 44px; font-weight: 800; }
.ring-num span { font-size: 16px; margin-top: 16px; }
.r-level { font-size: 27px; font-weight: 800; text-shadow: 0 2px 12px rgba(74,86,168,.25); }
.r-badge { display: inline-block; margin-top: 8px; padding: 5px 14px; border-radius: 999px; background: rgba(255,255,255,.24); border: 1px solid rgba(255,255,255,.35); font-size: 12px; }
.r-slogan { margin: 14px auto 0; font-size: 14px; line-height: 1.7; max-width: 300px; opacity: .95; }
.r-persona { margin: 8px auto 0; font-size: 12px; max-width: 320px; opacity: .86; line-height: 1.6; }
.vitality { display: flex; align-items: center; gap: 8px; max-width: 290px; margin: 16px auto 0; font-size: 11px; }
.vit-track { flex: 1; height: 6px; border-radius: 6px; background: #8E9AE4; overflow: hidden; }
.vit-track i { display: block; height: 100%; background: #FFFFFF; border-radius: 6px; transition: width .8s ease; }

.card {
  background: rgba(255,255,255,.93); backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,.9);
  border-radius: 18px; padding: 20px; margin-bottom: 14px;
  box-shadow: 0 10px 28px rgba(74,86,168,.14);
}
.card h3 { margin: 0 0 12px; font-size: 15px; color: var(--deep); }
.desc-line { margin: 6px 0; font-size: 13px; line-height: 1.7; color: #4a4d70; }
blockquote { margin: 14px 0 0; padding: 12px 14px; border-left: 3px solid var(--main); background: var(--soft); border-radius: 0 10px 10px 0; font-size: 13px; color: var(--deep); }
.verdict p { margin: 0; font-size: 13px; line-height: 1.9; color: #4a4d70; }
.scene-line { display: flex; gap: 10px; margin: 8px 0; font-size: 13px; line-height: 1.7; color: #4a4d70; }
.scene-line em, .tips em { flex: 0 0 18px; height: 18px; margin-top: 2px; border-radius: 50%; background: var(--soft); color: var(--deep); font-size: 11px; font-style: normal; font-weight: 700; display: flex; align-items: center; justify-content: center; }

.dim-row { margin-bottom: 16px; }
.dim-line { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 7px; }
.dim-line b { color: var(--deep); }
.bar { height: 8px; border-radius: 8px; background: #EEF0FF; overflow: hidden; }
.bar-fill {
  height: 100%; background: #6C7BD8; border-radius: 8px;
  transform-origin: left center;
  animation: grow .8s cubic-bezier(.22,1,.36,1) both;
}
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.dim-text { margin: 6px 0 0; font-size: 11px; line-height: 1.6; color: #666a8c; }

.tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 16px; }
.tag {
  padding: 6px 12px; border-radius: 999px;
  background: rgba(255,255,255,.82); border: 1px solid rgba(255,255,255,.9);
  color: var(--deep); font-size: 12px; font-weight: 700;
  box-shadow: 0 3px 10px rgba(74,86,168,.1);
}
.buddy p { margin: 0; font-size: 13px; line-height: 1.8; color: #4a4d70; }
.signature { margin-top: 12px; padding: 10px 12px; background: var(--soft); border-radius: 10px; font-size: 12px; color: var(--deep); font-weight: 700; }
.tips .desc-line { display: flex; gap: 10px; }

.share-details { margin-bottom: 14px; padding: 12px 16px; border-radius: 14px; background: rgba(255,255,255,.22); border: 1px solid rgba(255,255,255,.4); }
.share-details summary { cursor: pointer; font-size: 12px; color: #fff; font-weight: 600; }
.share-preview { margin: 12px 0 0; padding: 12px; border-radius: 10px; background: rgba(255,255,255,.88); color: #3a3c60; font-size: 11px; line-height: 1.7; white-space: pre-wrap; word-break: break-word; max-height: 260px; overflow: auto; }
.result .primary { max-width: none; width: 100%; }
.export-btn {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; margin-top: 10px; padding: 13px;
  border: 1.5px solid rgba(255,255,255,.85); border-radius: 999px;
  background: rgba(255,255,255,.9); color: var(--deep);
  font-size: 14px; font-weight: 700; cursor: pointer;
  box-shadow: 0 6px 18px rgba(74,86,168,.2);
  transition: transform .16s ease, background .2s ease, box-shadow .2s ease;
}
.export-btn:hover:not(:disabled) { background: #fff; transform: translateY(-2px); box-shadow: 0 12px 24px rgba(74,86,168,.28); }
.export-btn:active:not(:disabled) { transform: scale(.98); }
.export-btn:disabled { opacity: .7; cursor: wait; }
.export-spinner {
  width: 12px; height: 12px; border-radius: 50%;
  border: 2px solid rgba(74,86,168,.25); border-top-color: var(--deep);
  animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.export-error { margin: 8px 0 0; text-align: center; font-size: 12px; color: #fff; }
.ghost {
  display: block; width: 100%; margin-top: 10px; padding: 13px;
  border: 1.5px solid rgba(255,255,255,.7); border-radius: 999px;
  background: rgba(255,255,255,.1); color: #fff; font-size: 14px; font-weight: 600;
  cursor: pointer; backdrop-filter: blur(6px);
  transition: background .2s ease, transform .16s ease;
}
.ghost:hover { background: rgba(255,255,255,.22); }
.ghost:active { transform: scale(.98); }
.foot { text-align: center; font-size: 11px; color: rgba(255,255,255,.82); margin-top: 18px; }

/* 矮屏 / 横屏：压缩留白与字号，保证一屏内能看到题目和四个选项 */
@media (max-height: 720px) {
  .wrap { padding-top: max(12px, env(safe-area-inset-top)); padding-bottom: max(24px, env(safe-area-inset-bottom)); }
  .intro { padding-top: 4px; }
  .title { font-size: 28px; margin: 12px 0 6px; }
  .subtitle { line-height: 1.6; }
  .cover { margin: 16px auto 8px; padding: 11px 18px; font-size: 21px; }
  .intro-hook { margin: 10px auto; line-height: 1.6; }
  .features { margin-top: 10px; gap: 6px; }
  .feature { padding: 6px 10px; font-size: 11px; }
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
  .intro-hook { display: none; }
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
  .glow, .speech, .loader span, .bar-fill, .quip-bar { animation: none !important; }
}
</style>
