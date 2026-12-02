<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { toPng } from 'html-to-image'
import { DIMENSIONS, OPTIONS, QUESTIONS } from './data'
import { buildShareText, calcResult } from './scoring'
import { buildPoster } from './poster'
import type { TestResult, TestStep } from './types'

const TOTAL = QUESTIONS.length
const RING_R = 66
const RING_C = 2 * Math.PI * RING_R

const step = ref<TestStep>('intro')
const index = ref(0)
const busy = ref(false)
const answers = ref<number[]>(new Array(TOTAL).fill(0))
const result = ref<TestResult | null>(null)

const displayIndex = ref(0)
const ringProgress = ref(0)
const barProgress = ref<number[]>([])

const posterUrl = ref('')
const posterOpen = ref(false)
const exporting = ref(false)
const resultCard = ref<HTMLElement | null>(null)
const toast = ref('')

/* ---------- 入场暗号 ---------- */
const GATE_CODE = '2222'
const gateOpen = ref(false)
const gateCode = ref('')
const gateError = ref('')
const gateHint = ref(false)
const gateShake = ref(false)
const gateBusy = ref(false)
const gateInput = ref<HTMLInputElement | null>(null)
const gateErrors = [
  '差一点。两个人并肩站着，是几个数字？',
  '不是这串。暗号很简单——四个一模一样的数字，像两双并排放着的手。',
  '再想想：两个「你」加两个「我」，刚好凑成四位数。',
]
let gateErrorAt = 0

let advanceTimer: ReturnType<typeof setTimeout> | null = null
let computeTimer: ReturnType<typeof setTimeout> | null = null
let revealTimer: ReturnType<typeof setTimeout> | null = null
let countTimer: ReturnType<typeof setTimeout> | null = null
let toastTimer: ReturnType<typeof setTimeout> | null = null
let gateTimer: ReturnType<typeof setTimeout> | null = null
let rafId = 0

const question = computed(() => QUESTIONS[index.value])
const dimName = computed(() => DIMENSIONS.find((d) => d.key === question.value.dim)?.name ?? '')
const progressPct = computed(() => Math.round((index.value / TOTAL) * 100))
const curLabel = computed(() => String(index.value + 1).padStart(2, '0'))
const currentScore = computed(() => answers.value[index.value] ?? 0)
const ringOffset = computed(() => RING_C * (1 - ringProgress.value / 100))

/* ---------- 雷达图几何 ---------- */
const RCX = 160
const RCY = 140
const RR = 86
const LABEL_R = RR + 26
const round1 = (v: number) => Math.round(v * 10) / 10

function polar(i: number, radius: number, n: number): [number, number] {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
  return [round1(RCX + Math.cos(angle) * radius), round1(RCY + Math.sin(angle) * radius)]
}

const radarRings = computed(() => {
  const n = result.value?.dims.length ?? 5
  return [0.25, 0.5, 0.75, 1].map((ratio) =>
    Array.from({ length: n }, (_, i) => polar(i, RR * ratio, n).join(',')).join(' '),
  )
})

const radarSpokes = computed(() => {
  const n = result.value?.dims.length ?? 5
  return Array.from({ length: n }, (_, i) => polar(i, RR, n))
})

const radarPolygon = computed(() => {
  const dims = result.value?.dims ?? []
  return dims
    .map((d, i) => polar(i, (RR * d.value) / 100, dims.length || 1).join(','))
    .join(' ')
})

const radarVertices = computed(() => {
  const dims = result.value?.dims ?? []
  return dims.map((d, i) => polar(i, (RR * d.value) / 100, dims.length || 1))
})

const radarLabels = computed(() => {
  const dims = result.value?.dims ?? []
  const n = dims.length || 5
  return dims.map((d, i) => {
    const [x, y] = polar(i, LABEL_R, n)
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end'
    const offset = sin < -0.5 ? -4 : sin > 0.5 ? 14 : 4
    return { key: d.key, name: d.name, value: d.value, x, y: round1(y + offset), anchor }
  })
})

/* ---------- 交互 ---------- */
function showToast(message: string) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2000)
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function start() {
  index.value = 0
  step.value = 'quiz'
  scrollTop()
}

/* ---------- 入场暗号交互 ---------- */
function openGate() {
  gateOpen.value = true
  gateCode.value = ''
  gateError.value = ''
  gateHint.value = false
  gateShake.value = false
  void nextTick(() => gateInput.value?.focus())
}

function closeGate() {
  gateOpen.value = false
  gateCode.value = ''
  gateError.value = ''
  gateHint.value = false
}

function onGateInput(event: Event) {
  const el = event.target as HTMLInputElement
  const next = el.value.replace(/\D/g, '').slice(0, 4)
  el.value = next
  gateCode.value = next
  gateError.value = ''
  // 输满四位自动对一次，不用再点按钮
  if (next.length === 4) verifyGate()
}

function verifyGate() {
  if (gateBusy.value) return
  if (gateCode.value === GATE_CODE) {
    gateBusy.value = true
    gateError.value = ''
    showToast('暗号对了，那就进去吧')
    if (gateTimer) clearTimeout(gateTimer)
    gateTimer = setTimeout(() => {
      gateBusy.value = false
      gateOpen.value = false
      start()
    }, 480)
    return
  }
  gateError.value = gateErrors[gateErrorAt % gateErrors.length]
  gateErrorAt += 1
  gateShake.value = true
  if (gateTimer) clearTimeout(gateTimer)
  gateTimer = setTimeout(() => {
    gateShake.value = false
    // 选中已输入的内容，下一次输入直接覆盖
    gateInput.value?.select()
  }, 420)
}

function choose(score: number) {
  if (busy.value) return
  busy.value = true
  answers.value[index.value] = score
  if (advanceTimer) clearTimeout(advanceTimer)
  advanceTimer = setTimeout(() => {
    busy.value = false
    if (index.value < TOTAL - 1) {
      index.value += 1
      scrollTop()
    } else {
      finish()
    }
  }, 260)
}

function prev() {
  if (busy.value || index.value === 0) return
  index.value -= 1
  scrollTop()
}

function finish() {
  const report = calcResult(answers.value)
  result.value = report
  barProgress.value = report.dims.map(() => 0)
  step.value = 'loading'
  scrollTop()
  if (computeTimer) clearTimeout(computeTimer)
  computeTimer = setTimeout(() => {
    step.value = 'result'
    void nextTick(() => {
      if (revealTimer) clearTimeout(revealTimer)
      revealTimer = setTimeout(() => {
        ringProgress.value = report.index
        barProgress.value = report.dims.map((d) => d.value)
        countUp(report.index)
      }, 140)
    })
  }, 1100)
}

function countUp(target: number) {
  const startAt = performance.now()
  displayIndex.value = 0
  cancelAnimationFrame(rafId)
  const tick = (now: number) => {
    const k = Math.min(1, (now - startAt) / 1100)
    displayIndex.value = Math.round(target * (1 - Math.pow(1 - k, 3)))
    if (k < 1) rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
  // 兜底：页面切到后台或动画被节流时，仍保证显示终值
  if (countTimer) clearTimeout(countTimer)
  countTimer = setTimeout(() => {
    displayIndex.value = target
  }, 1320)
}

function restart() {
  cancelAnimationFrame(rafId)
  answers.value = new Array(TOTAL).fill(0)
  index.value = 0
  result.value = null
  displayIndex.value = 0
  ringProgress.value = 0
  barProgress.value = []
  posterUrl.value = ''
  posterOpen.value = false
  gateOpen.value = false
  gateCode.value = ''
  gateError.value = ''
  gateHint.value = false
  gateBusy.value = false
  step.value = 'intro'
  document.body.style.overflow = ''
  scrollTop()
}

/* ---------- 结果卡片 ---------- */
async function openPoster() {
  if (!result.value || exporting.value || !resultCard.value) return
  exporting.value = true
  // 锁定动画终值：用户若在数字滚动/进度条动画途中点击，导出的仍是最终结果
  displayIndex.value = result.value.index
  ringProgress.value = result.value.index
  barProgress.value = result.value.dims.map((d) => d.value)
  await nextTick()
  const node = resultCard.value
  // 导出期间隐藏操作区、关闭动画与阴影，避免截图库把按钮和动画中间态拍进去
  node.classList.add('exporting')
  try {
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: '#ffffff',
      width: node.scrollWidth,
      height: node.scrollHeight,
      style: { margin: '0', transform: 'none' },
    })
    posterUrl.value = dataUrl
    posterOpen.value = true
    document.body.style.overflow = 'hidden'
  } catch (error) {
    console.error('导出完整结果图失败', error)
    // 兜底：html-to-image 不可用时退回简版 canvas 卡片，并如实告知
    try {
      posterUrl.value = buildPoster(result.value).dataUrl
      posterOpen.value = true
      document.body.style.overflow = 'hidden'
      showToast('完整长图生成失败，已显示简版卡片')
    } catch {
      showToast('生成失败，请长按页面截图保存')
    }
  } finally {
    node.classList.remove('exporting')
    exporting.value = false
  }
}

function closePoster() {
  posterOpen.value = false
  document.body.style.overflow = ''
}

function downloadPoster() {
  if (!posterUrl.value) return
  const link = document.createElement('a')
  link.href = posterUrl.value
  link.download = `恋爱脑程度测试-${result.value?.level.name ?? '结果'}.png`
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  showToast('图片已保存')
}

async function copyResult() {
  if (!result.value) return
  const text = buildShareText(result.value)
  try {
    await navigator.clipboard.writeText(text)
    showToast('结果文案已复制')
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    try {
      document.execCommand('copy')
      showToast('结果文案已复制')
    } catch {
      showToast('复制失败，请手动选择文字')
    }
    area.remove()
  }
}

/* ---------- 键盘 ---------- */
function onKeydown(event: KeyboardEvent) {
  if (step.value !== 'quiz' || posterOpen.value) return
  const key = event.key.toUpperCase()
  if (key === 'BACKSPACE') {
    event.preventDefault()
    prev()
    return
  }
  const hit = OPTIONS.find((o) => o.key === key)
  if (hit) choose(hit.score)
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  ;[advanceTimer, computeTimer, revealTimer, countTimer, toastTimer, gateTimer].forEach(
    (t) => t && clearTimeout(t),
  )
  cancelAnimationFrame(rafId)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="ln-page">
    <div class="ln-blob ln-b1"></div>
    <div class="ln-blob ln-b2"></div>
    <div class="ln-blob ln-b3"></div>

    <div class="ln-wrap">
      <header class="ln-head">
        <div class="ln-brand"><i></i>安全感研究所</div>
        <div class="ln-head-note">15 题 · 约 3 分钟</div>
      </header>

      <!-- 封面 -->
      <section v-if="step === 'intro'" class="ln-panel ln-rise">
        <span class="ln-eyebrow">LOVE &amp; SECURITY</span>
        <div class="ln-art">
          <svg class="ln-heart" viewBox="0 0 120 110" aria-hidden="true">
            <defs>
              <linearGradient id="lnHeart" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#ffa8bf" />
                <stop offset="52%" stop-color="#f2688f" />
                <stop offset="100%" stop-color="#ff9a76" />
              </linearGradient>
            </defs>
            <path
              d="M60 103 C 22 76, 7 55, 7 37 C 7 19, 21 7, 39 7 C 50 7, 57 13, 60 21 C 63 13, 70 7, 81 7 C 99 7, 113 19, 113 37 C 113 55, 98 76, 60 103 Z"
              fill="url(#lnHeart)"
            />
          </svg>
          <span class="ln-spark ln-s1">✦</span>
          <span class="ln-spark ln-s2">✧</span>
          <span class="ln-spark ln-s3">✦</span>
          <span class="ln-spark ln-s4">✧</span>
        </div>
        <h1 class="ln-title">恋爱脑程度测试<br /><em>15 题看清你的安全感</em></h1>
        <p class="ln-lead">不是测你爱得有多深，而是看：当喜欢一个人时，<br />你还能不能稳稳地站在自己这边。</p>
        <div class="ln-chips">
          <span>15 道情境题</span>
          <span>5 个安全感维度</span>
          <span>4 档结果报告</span>
        </div>
        <button v-if="!gateOpen" class="ln-btn" type="button" @click="openGate">
          用暗号入场 <span>→</span>
        </button>
        <!-- <p v-if="!gateOpen" class="ln-entry-note">门口有一道四位数的暗号，提示就藏在门边</p> -->

        <div v-else class="ln-gate" :class="{ shake: gateShake }">
          <div class="ln-gate-head">
            <span class="ln-gate-tag">入场暗号</span>
            <span class="ln-gate-count">{{ gateCode.length }} / 4</span>
          </div>
          <h3 class="ln-gate-title">先对个暗号，再进去</h3>
          <p class="ln-gate-sub">
            这道门不拦别人，只留给准备好对自己诚实的那一刻。<br />
            输对暗号，就当是给自己的一个许可。
          </p>
          <input
            ref="gateInput"
            class="ln-gate-input"
            :value="gateCode"
            type="text"
            inputmode="numeric"
            maxlength="4"
            autocomplete="one-time-code"
            aria-label="请输入四位数字暗号"
            placeholder="输入四位数字"
            @input="onGateInput"
            @keydown.enter="verifyGate"
          />
          <p v-if="gateError" class="ln-gate-error">{{ gateError }}</p>
          <button class="ln-btn small" type="button" @click="verifyGate">对上了，走吧</button>
          <!-- <button class="ln-gate-hint-btn" type="button" @click="gateHint = !gateHint">
            {{ gateHint ? '收起提示' : '忘了暗号？点我看一眼' }}
          </button> -->
          <p v-if="gateHint" class="ln-gate-hint">
            四个一模一样的数字：两个「我」，两个「你」，<br />谁也不多占谁的位置 —— 就这么排成 2222。
          </p>
          <button class="ln-gate-back" type="button" @click="closeGate">先不了，再等等</button>
        </div>
        <p class="ln-fine">凭第一直觉选就好，没有标准答案。<br />所有答案仅在本机计算，不上传、不记录。</p>
      </section>

      <!-- 答题 -->
      <section v-else-if="step === 'quiz'" class="ln-panel ln-rise">
        <div class="ln-progress-head">
          <span class="ln-step"><b>{{ curLabel }}</b> / 15</span>
          <span class="ln-step">{{ progressPct }}%</span>
        </div>
        <div class="ln-bar"><i :style="{ width: progressPct + '%' }"></i></div>

        <span class="ln-dim"><i></i>{{ dimName }}</span>
        <h2 class="ln-qtext">{{ question.text }}</h2>
        <p class="ln-qhint">「此刻的你」更符合哪一项？</p>

        <div class="ln-opts">
          <button
            v-for="option in OPTIONS"
            :key="option.key"
            class="ln-opt"
            :class="{ selected: currentScore === option.score }"
            type="button"
            @click="choose(option.score)"
          >
            <span class="ln-letter">{{ option.key }}</span>
            <span>{{ option.label }}</span>
          </button>
        </div>

        <div class="ln-quiz-foot">
          <button class="ln-back" type="button" :disabled="index === 0" @click="prev">← 上一题</button>
          <span class="ln-foot-note">凭直觉，别想太久</span>
        </div>
      </section>

      <!-- 计算中 -->
      <section v-else-if="step === 'loading'" class="ln-loading ln-rise">
        <div class="ln-loader"></div>
        <h3>正在拼你的安全感画像…</h3>
        <p>把 15 个小小的瞬间，放回它们该在的位置</p>
      </section>

      <!-- 结果 -->
      <section v-else-if="result" ref="resultCard" class="ln-panel ln-rise">
        <div class="ln-result-top">
          <div class="ln-ring">
            <svg width="158" height="158" viewBox="0 0 158 158" aria-hidden="true">
              <defs>
                <linearGradient id="lnRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#f2688f" />
                  <stop offset="100%" stop-color="#ff9a76" />
                </linearGradient>
              </defs>
              <circle
                class="ln-ring-bg"
                cx="79"
                cy="79"
                :r="RING_R"
                fill="none"
                stroke="#f7e9ee"
                stroke-width="11"
                style="stroke: #f7e9ee; stroke-width: 11"
              />
              <circle
                class="ln-ring-fg"
                cx="79"
                cy="79"
                :r="RING_R"
                fill="none"
                stroke="url(#lnRing)"
                stroke-width="11"
                style="stroke: url(#lnRing); stroke-width: 11"
                :stroke-dasharray="RING_C"
                :stroke-dashoffset="ringOffset"
              />
            </svg>
            <div class="ln-ring-inner">
              <div class="ln-ring-num">{{ displayIndex }}<span>%</span></div>
              <div class="ln-ring-label">恋爱脑指数</div>
            </div>
          </div>
          <div class="ln-badge">{{ result.level.badge }}</div>
          <h2 class="ln-r-title">{{ result.level.name }}</h2>
          <p class="ln-r-slogan">{{ result.level.slogan }}</p>
        </div>

        <div class="ln-desc">
          <p v-for="(para, i) in result.level.desc" :key="i">{{ para }}</p>
        </div>
        <div class="ln-quote">{{ result.level.quote }}</div>

        <div class="ln-sec-title">你的安全感五维画像</div>
        <p class="ln-sec-sub">数值越高，代表这个维度越容易被关系牵动</p>
        <div class="ln-radar-box">
          <svg viewBox="0 0 320 280" role="img" aria-label="安全感五维雷达图">
            <polygon
              v-for="(ring, i) in radarRings"
              :key="`ring-${i}`"
              :points="ring"
              :fill="i === radarRings.length - 1 ? '#ffffff' : 'none'"
              stroke="#efdfe6"
              stroke-width="1"
            />
            <line
              v-for="(spoke, i) in radarSpokes"
              :key="`spoke-${i}`"
              :x1="RCX"
              :y1="RCY"
              :x2="spoke[0]"
              :y2="spoke[1]"
              stroke="#efdfe6"
              stroke-width="1"
            />
            <polygon :points="radarPolygon" fill="rgba(242,104,143,.24)" stroke="#f2688f" stroke-width="2" stroke-linejoin="round" />
            <circle
              v-for="(v, i) in radarVertices"
              :key="`v-${i}`"
              :cx="v[0]"
              :cy="v[1]"
              r="3.6"
              fill="#ffffff"
              stroke="#f2688f"
              stroke-width="2"
            />
            <g v-for="label in radarLabels" :key="`l-${label.key}`">
              <text :x="label.x" :y="label.y" :text-anchor="label.anchor" font-size="11.5" font-weight="600" fill="#6d5b68">
                {{ label.name }}
              </text>
              <text :x="label.x" :y="label.y + 14" :text-anchor="label.anchor" font-size="10" fill="#f2688f">
                {{ label.value }}%
              </text>
            </g>
          </svg>
        </div>

        <div class="ln-dims">
          <div v-for="(dim, i) in result.dims" :key="dim.key" class="ln-dim-row">
            <div class="ln-dim-name">{{ dim.name }}</div>
            <div class="ln-dim-body">
              <div class="ln-dim-bar"><i :style="{ width: (barProgress[i] ?? 0) + '%' }"></i></div>
              <div class="ln-dim-text"><b>{{ dim.value }}%</b> · {{ dim.text }}</div>
            </div>
          </div>
        </div>

        <div class="ln-keywords">
          <span class="ln-kw-label">你的关键词</span>
          <span v-for="kw in result.keywords" :key="kw" class="ln-kw">#{{ kw }}</span>
        </div>

        <div class="ln-sec-title">给你的三件小事</div>
        <p class="ln-sec-sub">不用一次做到，挑一件先试试就好</p>
        <div class="ln-tips">
          <div v-for="(tip, i) in result.level.tips" :key="i" class="ln-tip">
            <div class="ln-tip-n">{{ i + 1 }}</div>
            <p>{{ tip }}</p>
          </div>
        </div>

        <div class="ln-actions">
          <button class="ln-btn" type="button" :disabled="exporting" @click="openPoster">
            <span v-if="exporting" class="ln-spinner" aria-hidden="true"></span>
            生成我的结果卡片
          </button>
          <div class="ln-row">
            <button class="ln-btn ghost small" type="button" @click="copyResult">复制结果文案</button>
            <button class="ln-btn ghost small" type="button" @click="restart">再测一次</button>
          </div>
        </div>
        <p class="ln-result-foot">这份结果只是一次温柔的照见，不是定义。<br />答案留在这台设备上，随时可以关掉。</p>
      </section>
    </div>

    <!-- 结果卡片 -->
    <div v-if="posterOpen" class="ln-modal" @click.self="closePoster">
      <div class="ln-modal-inner">
        <img :src="posterUrl" alt="我的安全感报告" />
        <h3>长按或点击下方保存图片</h3>
        <p>分享给那个和你一样会偷偷在意的人</p>
        <button class="ln-btn small" type="button" @click="downloadPoster">保存图片到本地</button>
        <button class="ln-btn ghost small ln-modal-close" type="button" @click="closePoster">关闭</button>
      </div>
    </div>

    <div v-if="toast" class="ln-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.ln-page {
  --pink: #f2688f;
  --coral: #ff9a76;
  --purple: #a98bd4;
  --ink: #332733;
  --ink2: #6d5b68;
  --muted: #a2919d;
  --line: #f1e6ea;
  --soft: #fdf8fa;
  --shadow: 0 20px 60px rgba(186, 116, 142, 0.14);

  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 26px 20px 48px;
  /* clip 不会像 hidden 那样把 overflow-y 隐式变成 auto，避免嵌套滚动容器拖慢滚轮 */
  overflow-x: clip;
  color: var(--ink);
  background: linear-gradient(160deg, #fdf7f6 0%, #fdf6fa 52%, #f6f1ff 100%);
}

.ln-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  pointer-events: none;
  opacity: 0.55;
}
.ln-b1 {
  width: 340px;
  height: 340px;
  background: #ffd9e3;
  top: -120px;
  left: -100px;
}
.ln-b2 {
  width: 300px;
  height: 300px;
  background: #e7dcff;
  bottom: 0;
  right: -90px;
}
.ln-b3 {
  width: 220px;
  height: 220px;
  background: #ffe3d2;
  top: 45%;
  right: -120px;
}

.ln-wrap {
  position: relative;
  z-index: 1;
  max-width: 480px;
  margin: 0 auto;
}

.ln-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}
.ln-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--pink);
}
.ln-brand i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--pink), var(--coral));
  box-shadow: 0 0 0 4px #ffe6ee;
}
.ln-head-note {
  font-size: 11px;
  color: var(--muted);
  letter-spacing: 0.04em;
}

.ln-panel {
  position: relative;
  padding: 30px 26px;
  border-radius: 26px;
  background: #fff;
  box-shadow: var(--shadow);
  overflow: hidden;
}
.ln-panel::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 4px;
  background: linear-gradient(90deg, var(--pink), var(--coral), var(--purple));
}

.ln-rise {
  animation: lnRise 0.45s cubic-bezier(0.2, 0.8, 0.3, 1) forwards;
}
@keyframes lnRise {
  from {
    transform: translateY(16px);
  }
  to {
    transform: translateY(0);
  }
}

/* 封面 */
.ln-eyebrow {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  background: #ffe6ee;
  color: var(--pink);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
}
.ln-art {
  position: relative;
  height: 132px;
  margin: 18px 0 6px;
}
.ln-heart {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 112px;
  height: 104px;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 16px 20px rgba(242, 104, 143, 0.28));
}
.ln-spark {
  position: absolute;
  font-size: 18px;
  color: var(--pink);
  opacity: 0.75;
}
.ln-s1 {
  top: 6px;
  left: 16%;
}
.ln-s2 {
  top: 24px;
  right: 14%;
  font-size: 14px;
}
.ln-s3 {
  bottom: 6px;
  left: 24%;
  font-size: 12px;
}
.ln-s4 {
  bottom: 16px;
  right: 22%;
}

.ln-title {
  margin: 8px 0 10px;
  font-size: 27px;
  font-weight: 700;
  line-height: 1.42;
  letter-spacing: -0.01em;
}
.ln-title em {
  font-style: normal;
  background: linear-gradient(120deg, var(--pink), var(--coral));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.ln-lead {
  margin: 0 0 22px;
  font-size: 14px;
  line-height: 1.85;
  color: var(--ink2);
}
.ln-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}
.ln-chips span {
  padding: 7px 11px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #faf4f6;
  font-size: 11.5px;
  color: var(--ink2);
}

.ln-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 16px 20px;
  border: 0;
  border-radius: 16px;
  background: linear-gradient(120deg, var(--pink), #f9808d 55%, var(--coral));
  box-shadow: 0 12px 26px rgba(242, 104, 143, 0.28);
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.ln-btn:active {
  transform: scale(0.985);
}
.ln-btn.ghost {
  border: 1.5px solid #f7d7e1;
  background: #fff;
  box-shadow: none;
  color: var(--pink);
}
.ln-btn.small {
  padding: 13px 16px;
  font-size: 13.5px;
}
.ln-btn:focus-visible {
  outline: 3px solid rgba(242, 104, 143, 0.25);
  outline-offset: 3px;
}
.ln-fine {
  margin: 16px 0 0;
  font-size: 11px;
  line-height: 1.7;
  color: var(--muted);
  text-align: center;
}

/* 入场暗号 */
.ln-entry-note {
  margin: 10px 0 0;
  font-size: 11px;
  color: var(--muted);
  text-align: center;
}
.ln-gate {
  padding: 18px 18px 16px;
  border: 1px dashed #f2c6d5;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffafc, #fdf7fb);
}
.ln-gate.shake {
  animation: lnShake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97);
}
@keyframes lnShake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-6px);
  }
  40% {
    transform: translateX(6px);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(3px);
  }
}
.ln-gate-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.ln-gate-tag {
  padding: 4px 10px;
  border-radius: 20px;
  background: #ffe6ee;
  color: var(--pink);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
}
.ln-gate-count {
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--muted);
}
.ln-gate-title {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
}
.ln-gate-sub {
  margin: 0 0 14px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink2);
}
.ln-gate-input {
  display: block;
  width: 100%;
  padding: 13px 10px;
  border: 1.5px dashed #f0c0d2;
  border-radius: 14px;
  background: #fff;
  color: var(--pink);
  font-family: inherit;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 14px;
  text-align: center;
  text-indent: 14px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.ln-gate-input::placeholder {
  font-size: 12.5px;
  font-weight: 400;
  letter-spacing: normal;
  text-indent: 0;
  color: #c4b3bd;
}
.ln-gate-input:focus {
  border-style: solid;
  border-color: var(--pink);
  outline: none;
  box-shadow: 0 0 0 4px rgba(242, 104, 143, 0.12);
}
.ln-gate-error {
  margin: 10px 0 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: #e0556f;
}
.ln-gate .ln-btn {
  margin-top: 14px;
}
.ln-gate-hint-btn {
  display: block;
  width: 100%;
  margin-top: 10px;
  padding: 4px 0;
  border: 0;
  background: none;
  color: var(--muted);
  font-family: inherit;
  font-size: 11.5px;
  text-decoration: underline;
  text-decoration-color: #e8d3dc;
  text-underline-offset: 3px;
  cursor: pointer;
}
.ln-gate-hint {
  margin: 8px 0 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f4eeff;
  color: #7d69a8;
  font-size: 11.5px;
  line-height: 1.8;
}
.ln-gate-back {
  display: block;
  width: 100%;
  margin-top: 8px;
  padding: 6px 0;
  border: 0;
  background: none;
  color: var(--muted);
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
}

/* 答题 */
.ln-progress-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}
.ln-step {
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.ln-step b {
  font-size: 17px;
  font-weight: 700;
  color: var(--pink);
}
.ln-bar {
  height: 6px;
  margin-bottom: 26px;
  border-radius: 10px;
  background: #f5ebee;
  overflow: hidden;
}
.ln-bar > i {
  display: block;
  height: 100%;
  border-radius: 10px;
  background: linear-gradient(90deg, var(--pink), var(--coral));
  transition: width 0.4s cubic-bezier(0.2, 0.8, 0.3, 1);
}
.ln-dim {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
  padding: 6px 11px;
  border-radius: 20px;
  background: #f4eeff;
  color: var(--purple);
  font-size: 11px;
  font-weight: 600;
}
.ln-dim i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--purple);
}
.ln-qtext {
  min-height: 100px;
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.72;
}
.ln-qhint {
  margin: 0 0 22px;
  font-size: 12px;
  color: var(--muted);
}
.ln-opts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ln-opt {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  padding: 15px 16px;
  border: 1.5px solid var(--line);
  border-radius: 15px;
  background: #fff;
  color: var(--ink2);
  font-family: inherit;
  font-size: 14.5px;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
  touch-action: manipulation;
}
.ln-opt .ln-letter {
  display: flex;
  flex: 0 0 26px;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 9px;
  background: #faf2f5;
  color: var(--pink);
  font-size: 12px;
  font-weight: 700;
}
.ln-opt.selected {
  border-color: var(--pink);
  background: #ffe6ee;
  color: var(--ink);
  font-weight: 600;
}
.ln-opt.selected .ln-letter {
  background: var(--pink);
  color: #fff;
}
.ln-opt:focus-visible {
  outline: 3px solid rgba(242, 104, 143, 0.22);
  outline-offset: 2px;
}
.ln-quiz-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22px;
}
.ln-back {
  padding: 6px 0;
  border: 0;
  background: none;
  color: var(--muted);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.ln-back[disabled] {
  opacity: 0;
  pointer-events: none;
}
.ln-foot-note {
  font-size: 11px;
  color: var(--muted);
}

/* 计算中 */
.ln-loading {
  padding: 80px 20px;
  text-align: center;
}
.ln-loader {
  width: 56px;
  height: 56px;
  margin: 0 auto 22px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--pink), var(--coral));
  animation: lnPulse 1.1s ease-in-out infinite;
}
@keyframes lnPulse {
  0%,
  100% {
    transform: scale(0.9);
    opacity: 0.85;
  }
  50% {
    transform: scale(1.05);
    opacity: 1;
  }
}
.ln-loading h3 {
  margin: 0 0 8px;
  font-size: 16px;
}
.ln-loading p {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
}

/* 结果 */
.ln-result-top {
  padding: 8px 0 4px;
  text-align: center;
}
.ln-ring {
  position: relative;
  width: 158px;
  height: 158px;
  margin: 0 auto 12px;
}
.ln-ring svg {
  transform: rotate(-90deg);
}
.ln-ring-bg {
  stroke: #f7e9ee;
}
.ln-ring-fg {
  stroke: url(#lnRing);
  stroke-linecap: round;
  transition: stroke-dashoffset 1.2s cubic-bezier(0.2, 0.8, 0.3, 1);
}
.ln-ring-inner {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.ln-ring-num {
  font-size: 40px;
  font-weight: 800;
  line-height: 1;
  background: linear-gradient(120deg, var(--pink), var(--coral));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.ln-ring-num span {
  font-size: 18px;
}
.ln-ring-label {
  margin-top: 6px;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--muted);
}
.ln-badge {
  display: inline-block;
  margin-bottom: 10px;
  padding: 6px 13px;
  border-radius: 20px;
  background: #ffe6ee;
  color: var(--pink);
  font-size: 11px;
  font-weight: 600;
}
.ln-r-title {
  margin: 0 0 8px;
  font-size: 25px;
  font-weight: 700;
}
.ln-r-slogan {
  margin: 0 0 18px;
  font-size: 14px;
  font-weight: 600;
  color: var(--pink);
}
.ln-desc {
  margin-bottom: 8px;
  padding: 16px 18px;
  border-radius: 16px;
  background: var(--soft);
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--ink2);
  text-align: left;
}
.ln-desc p {
  margin: 0 0 10px;
}
.ln-desc p:last-child {
  margin-bottom: 0;
}
.ln-quote {
  padding: 16px 10px 4px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.8;
  text-align: center;
}
.ln-quote::before {
  content: '「';
  color: var(--pink);
}
.ln-quote::after {
  content: '」';
  color: var(--pink);
}
.ln-sec-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 26px 0 4px;
  font-size: 14px;
  font-weight: 700;
}
.ln-sec-title::before {
  content: '';
  width: 3px;
  height: 14px;
  border-radius: 3px;
  background: linear-gradient(var(--pink), var(--coral));
}
.ln-sec-sub {
  margin: 0 0 12px;
  padding-left: 11px;
  font-size: 11.5px;
  color: var(--muted);
}
.ln-radar-box {
  padding: 8px 4px 4px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: #fdf9fb;
}
.ln-radar-box svg {
  display: block;
  width: 100%;
  height: auto;
}
.ln-dims {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 14px;
}
.ln-dim-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.ln-dim-name {
  flex: 0 0 62px;
  padding-top: 2px;
  font-size: 12.5px;
  font-weight: 700;
}
.ln-dim-body {
  flex: 1;
}
.ln-dim-bar {
  height: 5px;
  margin-bottom: 6px;
  border-radius: 6px;
  background: #f2e7ec;
  overflow: hidden;
}
.ln-dim-bar > i {
  display: block;
  height: 100%;
  border-radius: 6px;
  background: linear-gradient(90deg, #f9a8c0, var(--pink));
  transition: width 1s cubic-bezier(0.2, 0.8, 0.3, 1);
}
.ln-dim-text {
  font-size: 12px;
  line-height: 1.7;
  color: var(--ink2);
}
.ln-dim-text b {
  color: var(--pink);
}
.ln-keywords {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
}
.ln-kw-label {
  margin-right: 2px;
  font-size: 11.5px;
  color: var(--muted);
}
.ln-kw {
  padding: 7px 12px;
  border-radius: 10px;
  background: #f4eeff;
  color: var(--purple);
  font-size: 12px;
  font-weight: 600;
}
.ln-tips {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ln-tip {
  display: flex;
  gap: 12px;
  padding: 14px 15px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--soft);
}
.ln-tip-n {
  display: flex;
  flex: 0 0 22px;
  align-items: center;
  justify-content: center;
  height: 22px;
  border-radius: 8px;
  background: #ffe6ee;
  color: var(--pink);
  font-size: 11px;
  font-weight: 700;
}
.ln-tip p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--ink2);
}
.ln-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 26px;
}
.ln-row {
  display: flex;
  gap: 10px;
}
.ln-row .ln-btn {
  flex: 1;
}
.ln-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-top-color: #fff;
  border-radius: 50%;
  animation: lnSpin 0.8s linear infinite;
}
@keyframes lnSpin {
  to {
    transform: rotate(360deg);
  }
}
/* 导出长图时：隐藏操作区，关掉动画/阴影/滤镜，保留背景装饰与 SVG 描边 */
.ln-panel.exporting {
  animation: none !important;
  transform: none !important;
}
.ln-panel.exporting .ln-actions,
.ln-panel.exporting .ln-spinner {
  display: none !important;
}
.ln-panel.exporting *,
.ln-panel.exporting *::before,
.ln-panel.exporting *::after {
  animation: none !important;
  transition: none !important;
  box-shadow: none !important;
  text-shadow: none !important;
  backdrop-filter: none !important;
}
.ln-panel.exporting .ln-ring-fg,
.ln-panel.exporting .ln-ring-bg {
  filter: none !important;
}
.ln-result-foot {
  margin: 16px 0 0;
  font-size: 11px;
  line-height: 1.8;
  color: var(--muted);
  text-align: center;
}

/* 结果卡片弹层 */
.ln-modal {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  /* 长图时从顶部开始滚动，避免 flex 居中导致上半部分滚不到 */
  align-items: flex-start;
  justify-content: center;
  padding: 20px;
  background: rgba(45, 30, 40, 0.55);
  overflow: auto;
}
.ln-modal-inner {
  width: 100%;
  max-width: 340px;
  /* 内容短时靠 margin:auto 居中，内容长时正常撑开由外层滚动 */
  margin: auto;
  padding: 18px;
  border-radius: 22px;
  background: #fff;
  box-shadow: var(--shadow);
  text-align: center;
}
.ln-modal-inner img {
  display: block;
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(186, 116, 142, 0.16);
}
.ln-modal-inner h3 {
  margin: 14px 0 4px;
  font-size: 15px;
}
.ln-modal-inner p {
  margin: 0 0 14px;
  font-size: 11.5px;
  color: var(--muted);
}
.ln-modal-close {
  margin-top: 10px;
}

.ln-toast {
  position: fixed;
  left: 50%;
  bottom: 40px;
  z-index: 30;
  padding: 11px 18px;
  border-radius: 12px;
  background: rgba(51, 39, 51, 0.92);
  color: #fff;
  font-size: 12.5px;
  white-space: nowrap;
  transform: translateX(-50%);
}

@media (hover: hover) and (pointer: fine) {
  .ln-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 32px rgba(242, 104, 143, 0.34);
  }
  .ln-btn.ghost:hover {
    background: #ffe6ee;
    box-shadow: none;
  }
  .ln-opt:hover {
    border-color: #f6bdd0;
    background: #fffafb;
    transform: translateX(3px);
  }
}

@media (max-width: 380px) {
  .ln-page {
    padding: 18px 14px 36px;
  }
  .ln-panel {
    padding: 24px 20px;
  }
  .ln-qtext {
    font-size: 18px;
  }
  .ln-title {
    font-size: 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ln-rise,
  .ln-gate.shake,
  .ln-loader {
    animation: none;
  }
  .ln-ring-fg,
  .ln-dim-bar > i,
  .ln-bar > i,
  .ln-btn,
  .ln-opt {
    transition: none;
  }
}
</style>
