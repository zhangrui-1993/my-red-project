<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { testData, VERIFY_CODE, monsterImage, monsterAvatarUrl, type MonsterResult, type TestOption } from './data'

type Screen = 'intro' | 'quiz' | 'reveal' | 'result' | 'atlas'

const screen = ref<Screen>('intro')
const current = ref(0)
const scores = ref<Record<string, number>>({})
const answered = ref(false)
const selectedIndex = ref(-1)
const introCodes = testData.order.slice(0, 10)

// 照妖镜验证码
const capOpen = ref(false)
const capInput = ref('')
const capMsg = ref('')
const capError = ref(false)
const capShake = ref(false)
const capCanvas = ref<HTMLCanvasElement | null>(null)
const capInputEl = ref<HTMLInputElement | null>(null)

// 妖怪图鉴档案弹层
const detailCode = ref<string | null>(null)
const typedTagline = ref('')

// 星光粒子
const sparks = ref(
  Array.from({ length: 24 }, (_, i) => ({
    id: i,
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    animationDelay: Math.random() * 3 + 's',
    animationDuration: 2 + Math.random() * 3 + 's',
  })),
)

const question = computed(() => testData.questions[Math.min(current.value, testData.questions.length - 1)])
const progress = computed(() => (current.value / testData.questions.length) * 100)
const resultCode = computed(() =>
  testData.order.reduce(
    (best, code) => ((scores.value[code] || 0) > (scores.value[best] || 0) ? code : best),
    testData.order[0],
  ),
)
const result = computed<MonsterResult>(() => testData.results[resultCode.value])
const detail = computed(() => (detailCode.value ? testData.results[detailCode.value] : null))

let nextTimer: number | undefined
let revealTimer: number | undefined
let typeTimer: number | undefined
let shakeTimer: number | undefined

function clearTimers() {
  if (nextTimer !== undefined) window.clearTimeout(nextTimer)
  if (revealTimer !== undefined) window.clearTimeout(revealTimer)
  if (typeTimer !== undefined) window.clearInterval(typeTimer)
  if (shakeTimer !== undefined) window.clearTimeout(shakeTimer)
}

function show(next: Screen) {
  screen.value = next
  window.scrollTo({ top: 0 })
}

function startQuiz() {
  clearTimers()
  scores.value = {}
  current.value = 0
  answered.value = false
  selectedIndex.value = -1
  show('quiz')
}

function pick(opt: TestOption, index: number) {
  if (answered.value) return
  answered.value = true
  selectedIndex.value = index
  scores.value[opt.code] = (scores.value[opt.code] || 0) + 1
  nextTimer = window.setTimeout(() => {
    current.value += 1
    if (current.value < testData.questions.length) {
      answered.value = false
      selectedIndex.value = -1
    } else {
      reveal()
    }
  }, 600)
}

function reveal() {
  show('reveal')
  revealTimer = window.setTimeout(showResult, 2200)
}

function showResult() {
  const text = result.value.tagline
  typedTagline.value = ''
  if (typeTimer !== undefined) window.clearInterval(typeTimer)
  let i = 0
  typeTimer = window.setInterval(() => {
    typedTagline.value = text.slice(0, ++i)
    if (i >= text.length && typeTimer !== undefined) {
      window.clearInterval(typeTimer)
      typeTimer = undefined
    }
  }, 32)
  show('result')
}

// ===== 妖气验证码（固定 8899）=====
function drawCaptcha() {
  const cv = capCanvas.value
  if (!cv) return
  const ctx = cv.getContext('2d')
  if (!ctx) return
  const w = cv.width
  const h = cv.height
  const grd = ctx.createLinearGradient(0, 0, w, h)
  grd.addColorStop(0, '#f6efe0')
  grd.addColorStop(1, '#eadfc8')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(193,39,45,' + (0.12 + Math.random() * 0.18) + ')'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(Math.random() * w, Math.random() * h)
    ctx.quadraticCurveTo(Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h)
    ctx.stroke()
  }
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(201,162,39,.5)' : 'rgba(143,29,34,.35)'
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2)
  }
  for (let i = 0; i < VERIFY_CODE.length; i++) {
    const ch = VERIFY_CODE[i]
    ctx.save()
    ctx.translate(22 + i * 36, h / 2 + (Math.random() * 8 - 4))
    ctx.rotate(Math.random() * 0.36 - 0.18)
    ctx.font = 'bold ' + (25 + Math.floor(Math.random() * 5)) + 'px "Songti SC", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = i % 2 ? '#8f1d22' : '#c1272d'
    ctx.fillText(ch, 0, 0)
    ctx.strokeStyle = 'rgba(201,162,39,.9)'
    ctx.lineWidth = 0.8
    ctx.strokeText(ch, 0, 0)
    ctx.restore()
  }
}

function setCapMsg(text: string, err = false) {
  capMsg.value = text
  capError.value = err
}

function shakeCap() {
  capShake.value = false
  void nextTick(() => {
    capShake.value = true
    if (shakeTimer !== undefined) window.clearTimeout(shakeTimer)
    shakeTimer = window.setTimeout(() => {
      capShake.value = false
    }, 450)
  })
}

function openCaptcha() {
  capInput.value = ''
  setCapMsg('')
  capOpen.value = true
  void nextTick(() => {
    drawCaptcha()
    capInputEl.value?.focus()
  })
}

function closeCaptcha() {
  capOpen.value = false
}

function onCapInput(e: Event) {
  capInput.value = (e.target as HTMLInputElement).value.toUpperCase()
}

function verifyCaptcha() {
  const val = capInput.value.trim().toUpperCase()
  if (!val) {
    setCapMsg('请先输入符文', true)
    shakeCap()
    return
  }
  if (val === VERIFY_CODE) {
    capOpen.value = false
    startQuiz()
  } else {
    setCapMsg('符文有误，再试一次', true)
    shakeCap()
    capInput.value = ''
    capInputEl.value?.focus()
  }
}

// ===== 妖怪图鉴 =====
function openAtlas() {
  detailCode.value = null
  show('atlas')
}

function openDetail(code: string) {
  detailCode.value = code
}

function closeDetail() {
  detailCode.value = null
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeDetail()
    closeCaptcha()
    closeShare()
  }
}

// ===== 昭告天下：生成并下载 PNG 分享海报 =====
const shareOpen = ref(false)
const shareBusy = ref(false)
const sharePreviewUrl = ref('')

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image load failed'))
    img.src = src
  })
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines = 99): number {
  // 按字符逐个排版，兼容中英文混排
  const chars = Array.from(text)
  let line = ''
  let lines = 0
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i]
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight)
      lines++
      line = chars[i]
      if (lines >= maxLines - 1) break
    } else {
      line = test
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight)
    lines++
  }
  return lines * lineHeight
}

async function buildPoster(): Promise<HTMLCanvasElement> {
  const W = 750
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const res = result.value
  const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",serif'
  const ink = '#2b2620'
  const inkSoft = '#5b5247'
  const cinnabar = '#c1272d'
  const cinnabarDeep = '#8f1d22'
  const gold = '#c9a227'

  // 头像（webp data URL，绘制不会污染画布）
  let avatar: HTMLImageElement | null = null
  try {
    avatar = await loadImage(monsterAvatarUrl(resultCode.value))
  } catch {
    avatar = null
  }

  // 先估算高度：头像 320 + 文案区，按内容动态计算
  const measure = document.createElement('canvas').getContext('2d')!
  measure.font = `26px ${FONT}`
  const analysisLines = Math.ceil(measure.measureText(res.analysis).width / (W - 150))
  const confLines = Math.ceil(measure.measureText(res.confession).width / (W - 190))
  const H = 1320 + analysisLines * 38 + confLines * 34
  canvas.width = W
  canvas.height = H

  // 背景渐变
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#faf5e9')
  bg.addColorStop(0.55, '#f1e7d2')
  bg.addColorStop(1, '#eadfc8')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // 噪点纹理
  ctx.fillStyle = 'rgba(201,162,39,.08)'
  for (let i = 0; i < 260; i++) {
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2)
  }

  // 金色装饰边框
  ctx.strokeStyle = gold
  ctx.lineWidth = 3
  roundRect(ctx, 26, 26, W - 52, H - 52, 18)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(193,39,45,.35)'
  ctx.lineWidth = 1.5
  roundRect(ctx, 36, 36, W - 72, H - 72, 12)
  ctx.stroke()
  ctx.fillStyle = gold
  ;[[26, 26], [W - 60, 26], [26, H - 60], [W - 60, H - 60]].forEach(([x, y]) => {
    roundRect(ctx, x - 4, y - 4, 38, 38, 8)
    ctx.fill()
  })

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // 顶部徽标
  ctx.fillStyle = cinnabar
  ctx.font = `bold 24px ${FONT}`
  ctx.fillText('西 游 妖 怪 鉴 定 局', W / 2, 108)
  ctx.fillStyle = gold
  ctx.font = `22px ${FONT}`
  ctx.fillText('· 妖 气 鉴 定 书 ·', W / 2, 146)
  ctx.strokeStyle = 'rgba(201,162,39,.7)'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(W / 2 - 150, 168); ctx.lineTo(W / 2 + 150, 168); ctx.stroke()

  // 头像圆盘
  const cx = W / 2
  const cy = 340
  const r = 132
  ctx.save()
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.clip()
  const sealBg = ctx.createRadialGradient(cx, cy, 20, cx, cy, r + 10)
  sealBg.addColorStop(0, 'rgba(201,162,39,.22)')
  sealBg.addColorStop(1, 'rgba(193,39,45,.10)')
  ctx.fillStyle = sealBg
  ctx.fillRect(cx - r - 12, cy - r - 12, (r + 12) * 2, (r + 12) * 2)
  if (avatar) ctx.drawImage(avatar, cx - r, cy - r, r * 2, r * 2)
  ctx.restore()
  ctx.strokeStyle = gold
  ctx.lineWidth = 5
  ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.stroke()
  ctx.strokeStyle = 'rgba(193,39,45,.55)'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(cx, cy, r + 18, 0, Math.PI * 2); ctx.stroke()

  // 名字 / 称号
  ctx.fillStyle = cinnabarDeep
  ctx.font = `bold 54px ${FONT}`
  ctx.fillText(res.name, W / 2, 552)
  ctx.fillStyle = gold
  ctx.font = `bold 26px ${FONT}`
  ctx.fillText('「' + res.title + '」', W / 2, 600)

  // tagline
  ctx.fillStyle = inkSoft
  ctx.font = `26px ${FONT}`
  let y = 660
  y += wrapText(ctx, res.tagline, W / 2, y, W - 150, 40, 2)

  // 关键词标签
  ctx.font = `24px ${FONT}`
  const tags = res.keywords.slice(0, 5)
  const tagW = tags.map((t) => ctx.measureText(t).width + 40)
  const totalW = tagW.reduce((a, b) => a + b, 0) + (tags.length - 1) * 16
  let tx = W / 2 - totalW / 2
  tags.forEach((t, i) => {
    ctx.fillStyle = 'rgba(201,162,39,.16)'
    roundRect(ctx, tx, y + 14, tagW[i], 44, 22)
    ctx.fill()
    ctx.strokeStyle = 'rgba(201,162,39,.8)'
    ctx.lineWidth = 1.5
    roundRect(ctx, tx, y + 14, tagW[i], 44, 22)
    ctx.stroke()
    ctx.fillStyle = cinnabarDeep
    ctx.textAlign = 'center'
    ctx.fillText(t, tx + tagW[i] / 2, y + 44)
    tx += tagW[i] + 16
  })
  ctx.textAlign = 'center'
  y += 78

  // 分隔线
  ctx.strokeStyle = 'rgba(201,162,39,.55)'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(W - 90, y); ctx.stroke()
  y += 46

  // 妖力解读
  ctx.fillStyle = cinnabar
  ctx.font = `bold 26px ${FONT}`
  ctx.fillText('◇ 妖 力 解 读', W / 2, y)
  y += 42
  ctx.fillStyle = ink
  ctx.font = `24px ${FONT}`
  y += wrapText(ctx, res.analysis, W / 2, y, W - 150, 38, 10)
  y += 18

  // 自白（按实际行数自适应框高，避免文字溢出）
  ctx.font = `24px ${FONT}`
  const confMaxW = W - 200
  const confChars = Array.from(res.confession)
  let confLine = ''
  let confRows = 0
  for (const ch of confChars) {
    if (ctx.measureText(confLine + ch).width > confMaxW && confLine) {
      confRows++
      confLine = ch
    } else {
      confLine += ch
    }
  }
  if (confLine) confRows++
  confRows = Math.min(confRows, 3)
  const confBoxH = confRows * 34 + 30
  ctx.fillStyle = 'rgba(193,39,45,.06)'
  roundRect(ctx, 72, y - 4, W - 144, confBoxH, 14)
  ctx.fill()
  ctx.strokeStyle = 'rgba(193,39,45,.3)'
  ctx.lineWidth = 1.5
  roundRect(ctx, 72, y - 4, W - 144, confBoxH, 14)
  ctx.stroke()
  ctx.fillStyle = cinnabarDeep
  wrapText(ctx, res.confession, W / 2, y + 30, confMaxW, 34, confRows)
  y += confBoxH + 18

  // 出没地
  ctx.fillStyle = inkSoft
  ctx.font = `23px ${FONT}`
  y += wrapText(ctx, '📍 现代出没地：' + res.habitat, W / 2, y, W - 140, 34, 3)
  y += 20

  // 底部分享语
  ctx.strokeStyle = 'rgba(201,162,39,.55)'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(110, y); ctx.lineTo(W - 110, y); ctx.stroke()
  ctx.fillStyle = cinnabarDeep
  ctx.font = `bold 26px ${FONT}`
  ctx.fillText('我在「妖怪鉴定局」测出自己是 ' + res.name, W / 2, y + 48)
  ctx.fillStyle = inkSoft
  ctx.font = `22px ${FONT}`
  ctx.fillText(testData.shareTagline, W / 2, y + 88)

  return canvas
}

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

async function share() {
  if (shareBusy.value) return
  shareBusy.value = true
  try {
    const canvas = await buildPoster()
    const dataUrl = canvas.toDataURL('image/png')
    sharePreviewUrl.value = dataUrl
    shareOpen.value = true
    triggerDownload(dataUrl, `妖怪鉴定-${result.value.name}.png`)
  } catch (err) {
    console.error('海报生成失败', err)
    // 降级：复制文字
    const text = '我在「妖怪特质鉴定局」测出自己是：' + result.value.name + '！' + testData.shareTagline
    try {
      await navigator.clipboard.writeText(text)
      window.alert('海报生成失败，鉴定结果已复制，快去昭告天下！')
    } catch {
      window.prompt('复制这段话分享给好友：', text)
    }
  } finally {
    shareBusy.value = false
  }
}

function closeShare() {
  shareOpen.value = false
}

onMounted(() => {
  document.body.classList.add('xiyouji-body')
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.body.classList.remove('xiyouji-body')
  window.removeEventListener('keydown', onKeydown)
  clearTimers()
})
</script>

<template>
  <div class="xiyouji-page">
    <div class="cloud c1">☁</div>
    <div class="cloud c2">☁</div>
    <div class="cloud c3">☁</div>
    <div
      v-for="s in sparks"
      :key="s.id"
      class="spark"
      :style="{ left: s.left, top: s.top, animationDelay: s.animationDelay, animationDuration: s.animationDuration }"
    />

    <!-- 开场页 -->
    <section id="intro" class="screen" :class="{ active: screen === 'intro' }">
      <div class="frame" style="text-align: center; padding: 20px">
        <div class="intro-badge">西 游 妖 怪 鉴 定 局</div>
        <h1 class="intro-title">拥有这些特质<br><span class="hl">你可能是个妖怪</span></h1>
        <p class="intro-sub" id="introSub">{{ testData.introSub }}</p>
        <div class="intro-icons">
          <img
            v-for="code in introCodes"
            :key="code"
            :src="monsterImage(code)"
            :alt="testData.results[code].name"
          >
        </div>
        <button class="btn" id="startBtn" @click="openCaptcha">{{ testData.startText }}</button>
        <!-- <div style="margin-top: 18px">
          <button class="btn ghost" id="atlasBtn" style="font-size: 14px; padding: 11px 30px; animation: none" @click="openAtlas">
            翻看妖怪图鉴 · 16 位在册
          </button>
        </div> -->
      </div>
    </section>

    <!-- 测试页 -->
    <section id="quiz" class="screen" :class="{ active: screen === 'quiz' }">
      <div class="quiz-top">
        <span class="quiz-count">第 <b>{{ current + 1 }}</b> / {{ testData.questions.length }} 题</span>
        <span class="quiz-count" id="qHint" style="font-size: 11px; max-width: 55%; text-align: right">{{ testData.hint }}</span>
      </div>
      <div class="progress-track"><div class="progress-fill" :style="{ width: progress + '%' }" /></div>
      <div class="q-card" :key="current" style="animation: fadeUp .45s ease">
        <div class="q-index">QUESTION {{ String(current + 1).padStart(2, '0') }}</div>
        <div class="q-title">{{ question.q }}</div>
        <div class="options">
          <button
            v-for="(opt, i) in question.options"
            :key="i"
            class="option"
            :class="{ selected: answered && selectedIndex === i, 'fade-out': answered && selectedIndex !== i }"
            :style="{ animationDelay: i * 0.08 + 's' }"
            @click="pick(opt, i)"
          >
            <span class="key">{{ 'ABCD'[i] }}</span><span>{{ opt.text }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- 揭晓页 -->
    <section id="reveal" class="screen" :class="{ active: screen === 'reveal' }">
      <div class="reveal-box">
        <div class="reveal-sigil"><span>🐉</span></div>
        <div class="reveal-text">正在召唤你的妖怪本尊…</div>
        <div class="reveal-sub">符文启动中 · 请勿眨眼</div>
      </div>
    </section>

    <!-- 结果页 -->
    <section id="result" class="screen" :class="{ active: screen === 'result' }">
      <div class="result-card">
        <div class="res-seal qfig-seal">
          <img class="qfig" :src="monsterImage(resultCode)" :alt="result.name">
        </div>
        <div class="res-name">{{ result.name }}</div>
        <div class="res-title">{{ result.title }}</div>
        <div class="res-tagline">{{ typedTagline }}</div>
        <div class="keywords">
          <span
            v-for="(k, i) in result.keywords"
            :key="i"
            class="keyword"
            :style="{ animationDelay: 0.5 + i * 0.1 + 's' }"
          >{{ k }}</span>
        </div>
        <div class="res-section"><h4>◇ 妖 力 解 读</h4><p>{{ result.analysis }}</p></div>
        <div class="res-confession">{{ result.confession }}</div>
        <div class="res-habitat">📍 现代出没地：{{ result.habitat }}</div>
        <div class="res-share-tip">{{ testData.shareTagline }}</div>
        <div class="res-actions">
          <button class="btn" id="shareBtn" :disabled="shareBusy" @click="share">{{ shareBusy ? '海报生成中…' : '昭告天下' }}</button>
          <button class="btn ghost" id="retryBtn" @click="startQuiz">再验一次</button>
          <button class="btn ghost" id="resultAtlasBtn" @click="openAtlas">翻看图鉴</button>
        </div>
      </div>
    </section>

    <!-- 妖怪图鉴数据库 -->
    <section id="atlas" class="screen" :class="{ active: screen === 'atlas' }">
      <div class="atlas-box">
        <div class="atlas-head">
          <h2>西游妖怪图鉴 · 全 16 位在册</h2>
          <p>数据分析局 · 妖怪人格档案库 ｜ 点击任一妖怪查看完整档案</p>
        </div>
        <div class="atlas-grid">
          <div
            v-for="(code, i) in testData.order"
            :key="code"
            class="atlas-item"
            :style="{ animationDelay: i * 0.04 + 's' }"
            @click="openDetail(code)"
          >
            <img class="ai-img" :src="monsterImage(code)" :alt="testData.results[code].name">
            <div class="ai-name">{{ testData.results[code].name }}</div>
            <div class="ai-title">{{ testData.results[code].title }}</div>
            <span class="ai-code">NO.{{ String(i + 1).padStart(2, '0') }} · {{ code }}</span>
          </div>
        </div>
        <div class="atlas-back">
          <button class="btn ghost" id="atlasBackBtn" style="animation: none" @click="show('intro')">← 返回鉴定</button>
        </div>
      </div>
    </section>

    <!-- 妖怪档案弹层 -->
    <div v-if="detail" class="detail-mask" id="detailMask" :class="{ show: !!detail }" @click.self="closeDetail">
      <div class="detail-card ma-detail">
        <button class="detail-close" id="detailClose" @click="closeDetail">✕</button>
        <div class="res-seal qfig-seal" style="animation: none">
          <img class="qfig detail-img" :src="monsterImage(detailCode!)" :alt="detail.name">
        </div>
        <div class="res-name">{{ detail.name }}</div>
        <div class="res-title">{{ detail.title }}</div>
        <div class="res-tagline">{{ detail.tagline }}</div>
        <div class="keywords">
          <span v-for="(k, i) in detail.keywords" :key="i" class="keyword" style="animation: none">{{ k }}</span>
        </div>
        <div class="res-section"><h4>◇ 妖 力 解 读</h4><p>{{ detail.analysis }}</p></div>
        <div class="res-confession">{{ detail.confession }}</div>
        <div class="res-habitat">📍 现代出没地：{{ detail.habitat }}</div>
      </div>
    </div>

    <!-- 分享海报弹层 -->
    <div v-if="shareOpen" class="share-mask" id="shareMask" @click.self="closeShare">
      <div class="share-card">
        <div class="share-title">妖怪名片已生成</div>
        <p class="share-desc">已自动下载 PNG · 手机可长按图片保存</p>
        <div class="share-img-wrap">
          <img :src="sharePreviewUrl" alt="妖怪鉴定分享海报">
        </div>
        <div class="share-actions">
          <a class="btn" :href="sharePreviewUrl" :download="`妖怪鉴定-${result.name}.png`">重新下载</a>
          <button class="btn ghost" @click="closeShare">收下名片</button>
        </div>
      </div>
    </div>

    <!-- 照妖镜验证码弹层 -->
    <div v-if="capOpen" class="cap-mask" id="capMask" :class="{ show: capOpen }" @click.self="closeCaptcha">
      <div class="cap-card" id="capCard" :class="{ shake: capShake }">
        <div class="cap-seal">👁️</div>
        <div class="cap-title">照妖镜 · 妖气验证</div>
        <p class="cap-desc">凡人不得入内。请输入下方符文，<br>验明妖气后方可开启鉴定。</p>
        <!-- <div class="cap-canvas-wrap"><canvas ref="capCanvas" id="capCanvas" width="160" height="52" title="固定符文 8899" /></div> -->
        <div class="cap-input-row">
          <input
            ref="capInputEl"
            id="capInput"
            type="text"
            maxlength="4"
            autocomplete="off"
            placeholder="输入 4 位符文"
            aria-label="验证码"
            :value="capInput"
            @input="onCapInput"
            @keydown.enter="verifyCaptcha"
          >
          <button class="btn" id="capSubmit" style="margin-top: 0; padding: 12px 20px; font-size: 14px" @click="verifyCaptcha">验明正身 →</button>
        </div>
        <div class="cap-msg" :class="{ show: !!capMsg }" :style="{ color: capError ? 'var(--cinnabar)' : 'var(--ink-soft)' }">{{ capMsg }}</div>
        <!-- <div class="cap-tip">符文已固定 · 输入 8899 即可开启鉴定</div> -->
        <div><button class="cap-cancel" id="capCancel" @click="closeCaptcha">暂不鉴定，返回</button></div>
      </div>
    </div>
  </div>
</template>

<!-- 仅在本页激活时覆盖全局 body 背景，不影响站点其他页面 -->
<style>
body.xiyouji-body {
  font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", serif;
  color: #2b2620;
  background: #f6efe0;
  overflow: hidden;
  position: relative;
}
body.xiyouji-body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -3;
  background:
    radial-gradient(circle at 15% 20%, rgba(201,162,39,.10), transparent 42%),
    radial-gradient(circle at 85% 80%, rgba(193,39,45,.08), transparent 45%),
    linear-gradient(160deg, #faf5e9 0%, #f1e7d2 55%, #eaddc2 100%);
}
body.xiyouji-body::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -2;
  opacity: .28;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E");
}
</style>

<style scoped>
.xiyouji-page {
  --ink: #2b2620;
  --ink-soft: #5b5247;
  --cinnabar: #c1272d;
  --cinnabar-deep: #8f1d22;
  --gold: #c9a227;
  --gold-light: #e8cf7a;
  --paper: #f6efe0;
  --paper-deep: #eadfc8;
  --card: rgba(255, 252, 244, .92);
  --shadow: 0 18px 50px rgba(43, 38, 32, .16);
  position: fixed;
  inset: 0;
  overflow: hidden;
  font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", serif;
  color: var(--ink);
}
* { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent }
/* 浮动祥云 */
.cloud { position: fixed; z-index: -1; opacity: .32; pointer-events: none; color: var(--gold); font-size: 120px; line-height: 1 }
.cloud.c1 { top: 6%; left: -14%; animation: drift 34s linear infinite }
.cloud.c2 { top: 38%; right: -16%; animation: drift 46s linear infinite reverse; font-size: 150px; opacity: .2 }
.cloud.c3 { bottom: 2%; left: 30%; animation: drift 58s linear infinite; font-size: 90px; opacity: .25 }
@keyframes drift { from { transform: translateX(-10%) } to { transform: translateX(120%) } }
/* 星光粒子 */
.spark { position: fixed; width: 4px; height: 4px; border-radius: 50%; background: var(--gold); pointer-events: none; z-index: -1; animation: twinkle 3s ease-in-out infinite }
@keyframes twinkle { 0%, 100% { opacity: 0; transform: scale(.4) } 50% { opacity: .85; transform: scale(1.4) } }
/* 屏幕容器 */
.screen {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(24px);
  transition: opacity .55s ease, transform .55s ease, visibility .55s;
}
/* 结果页内容较高，允许纵向滚动（手机上内容会超出一屏） */
#result { justify-content: flex-start; overflow-y: auto; -webkit-overflow-scrolling: touch; padding-top: 32px; padding-bottom: 32px }
#result > * { margin: 0 auto; flex-shrink: 0 }
.screen.active { opacity: 1; visibility: visible; transform: translateY(0) }
/* 装饰边框 */
.frame { position: relative; max-width: 720px; width: 100% }
.frame::before, .frame::after { content: ""; position: absolute; width: 34px; height: 34px; border: 2px solid var(--gold); opacity: .7 }
.frame::before { top: -12px; left: -12px; border-right: 0; border-bottom: 0 }
.frame::after { bottom: -12px; right: -12px; border-left: 0; border-top: 0 }
/* 开场 */
.intro-badge {
  display: inline-block; border: 1px solid var(--cinnabar); color: var(--cinnabar);
  padding: 6px 18px; border-radius: 30px; font-size: 13px; letter-spacing: 3px; margin-bottom: 26px;
  background: rgba(193,39,45,.05); animation: fadeDown .8s ease .1s both;
}
.intro-title { font-size: clamp(34px, 7vw, 62px); line-height: 1.25; text-align: center; font-weight: 800; letter-spacing: 2px; animation: fadeUp .9s ease .25s both }
.intro-title .hl { color: var(--cinnabar); position: relative; display: inline-block; text-shadow: 0 3px 0 rgba(201,162,39,.3) }
.intro-title .hl::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: -6px; height: 5px;
  background: linear-gradient(90deg, transparent, var(--gold), transparent); border-radius: 5px;
  animation: shine 2.5s ease-in-out infinite;
}
@keyframes shine { 0%, 100% { opacity: .35; transform: scaleX(.8) } 50% { opacity: 1; transform: scaleX(1) } }
.intro-sub { margin-top: 28px; text-align: center; font-size: clamp(14px, 2.4vw, 17px); color: var(--ink-soft); line-height: 1.9; max-width: 480px; animation: fadeUp .9s ease .45s both }
.intro-icons { display: flex; gap: 14px; justify-content: center; margin: 30px 0 8px; flex-wrap: wrap }
.intro-icons img { width: clamp(44px, 7vw, 64px); height: clamp(44px, 7vw, 64px); animation: bob 3.2s ease-in-out infinite; filter: drop-shadow(0 4px 6px rgba(43,38,32,.15)) }
.intro-icons img:nth-child(2n) { animation-delay: .4s }
@keyframes bob { 0%, 100% { transform: translateY(0) rotate(-4deg) } 50% { transform: translateY(-12px) rotate(4deg) } }
/* 按钮 */
.btn {
  margin-top: 34px; border: none; cursor: pointer; font-family: inherit; font-weight: 700;
  font-size: 17px; letter-spacing: 2px; color: #fff; padding: 15px 46px; border-radius: 50px;
  background: linear-gradient(135deg, var(--cinnabar), var(--cinnabar-deep));
  box-shadow: 0 8px 24px rgba(193,39,45,.35); position: relative; overflow: hidden;
  transition: transform .2s ease, box-shadow .2s ease; animation: pulseGlow 2.4s ease-in-out infinite;
}
.btn:hover { transform: translateY(-3px) scale(1.03); box-shadow: 0 14px 32px rgba(193,39,45,.45) }
.btn:active { transform: scale(.97) }
.btn::after {
  content: ""; position: absolute; top: 0; left: -60%; width: 40%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent);
  transform: skewX(-20deg); animation: sweep 3s ease-in-out infinite;
}
@keyframes sweep { 0% { left: -60% } 60%, 100% { left: 130% } }
@keyframes pulseGlow { 0%, 100% { box-shadow: 0 8px 24px rgba(193,39,45,.35) } 50% { box-shadow: 0 8px 34px rgba(193,39,45,.6) } }
.btn.ghost { background: transparent; color: var(--cinnabar); border: 2px solid var(--cinnabar); box-shadow: none; animation: none }
.btn.ghost::after { display: none }
/* 测试页 */
.quiz-top { width: 100%; max-width: 640px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px }
.quiz-count { font-size: 14px; color: var(--ink-soft); letter-spacing: 1px }
.quiz-count b { color: var(--cinnabar); font-size: 22px; font-weight: 800 }
.progress-track { width: 100%; height: 7px; background: rgba(43,38,32,.1); border-radius: 10px; overflow: hidden; margin-bottom: 26px }
.progress-fill { height: 100%; width: 0; border-radius: 10px; background: linear-gradient(90deg, var(--gold), var(--cinnabar)); transition: width .5s cubic-bezier(.4,0,.2,1); position: relative }
.progress-fill::after { content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 30px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.7)); animation: progShine 1.4s infinite }
@keyframes progShine { from { opacity: .2 } to { opacity: 1 } }
.q-card {
  width: 100%; max-width: 640px; background: var(--card); border: 1px solid rgba(201,162,39,.45);
  border-radius: 20px; padding: 34px 32px; box-shadow: var(--shadow); position: relative;
}
.q-card::before { content: "?"; position: absolute; right: 26px; top: 10px; font-size: 80px; font-weight: 900; color: rgba(201,162,39,.13); line-height: 1; pointer-events: none }
.q-index { color: var(--cinnabar); font-size: 13px; letter-spacing: 4px; font-weight: 700; margin-bottom: 12px }
.q-title { font-size: clamp(19px, 3.4vw, 25px); font-weight: 700; line-height: 1.5; margin-bottom: 26px; position: relative; z-index: 1 }
.options { display: flex; flex-direction: column; gap: 12px }
.option {
  display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; cursor: pointer;
  font-family: inherit; font-size: 15px; color: var(--ink); padding: 15px 18px; border-radius: 12px;
  border: 1.5px solid rgba(43,38,32,.12); background: rgba(255,255,255,.6);
  transition: all .25s ease; animation: optIn .45s ease both;
}
.option:hover { border-color: var(--gold); background: rgba(232,207,122,.14); transform: translateX(6px) }
.option .key {
  flex: none; width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--gold);
  color: var(--cinnabar-deep); font-size: 13px; font-weight: 800; display: flex; align-items: center; justify-content: center;
  transition: all .25s ease;
}
.option.selected { border-color: var(--cinnabar); background: rgba(193,39,45,.09); transform: scale(1.02) }
.option.selected .key { background: var(--cinnabar); border-color: var(--cinnabar); color: #fff; animation: popKey .4s ease }
.option.fade-out { opacity: .35; transform: translateX(-10px); pointer-events: none }
@keyframes optIn { from { opacity: 0; transform: translateX(-18px) } to { opacity: 1; transform: translateX(0) } }
@keyframes popKey { 0% { transform: scale(1) } 50% { transform: scale(1.35) } 100% { transform: scale(1) } }
/* 揭晓过渡 */
.reveal-box { text-align: center }
.reveal-sigil {
  width: 150px; height: 150px; margin: 0 auto 30px; border-radius: 50%; position: relative;
  border: 3px solid var(--gold); display: flex; align-items: center; justify-content: center;
  animation: sigilSpin 6s linear infinite;
}
.reveal-sigil::before, .reveal-sigil::after { content: ""; position: absolute; inset: 10px; border: 1px dashed var(--cinnabar); border-radius: 50% }
.reveal-sigil::after { inset: 24px; border-style: dotted; opacity: .6 }
.reveal-sigil span { font-size: 64px; animation: sigilCounter 6s linear infinite }
@keyframes sigilSpin { to { transform: rotate(360deg) } }
@keyframes sigilCounter { to { transform: rotate(-360deg) } }
.reveal-text { font-size: clamp(20px, 4vw, 30px); font-weight: 700; letter-spacing: 3px; color: var(--cinnabar); animation: fadeUp .6s both }
.reveal-sub { margin-top: 14px; color: var(--ink-soft); font-size: 15px; letter-spacing: 2px; animation: fadeUp .6s .25s both }
/* 结果页 */
.result-card {
  width: 100%; max-width: 560px; background: var(--card); border: 1px solid rgba(201,162,39,.55);
  border-radius: 22px; box-shadow: var(--shadow); padding: 36px 34px 30px; text-align: center; position: relative;
  animation: cardFlip .8s cubic-bezier(.2,.8,.3,1.2) both; overflow: hidden;
}
.result-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, var(--cinnabar), var(--gold), var(--cinnabar)) }
@keyframes cardFlip { from { opacity: 0; transform: perspective(900px) rotateX(-24deg) translateY(30px) } to { opacity: 1; transform: none } }
.res-seal {
  width: 96px; height: 96px; margin: 0 auto 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 52px; background: linear-gradient(145deg, rgba(201,162,39,.18), rgba(193,39,45,.12));
  border: 2px solid var(--gold); box-shadow: 0 0 0 6px rgba(201,162,39,.09); animation: sealPop .7s .3s cubic-bezier(.2,.9,.3,1.4) both;
}
@keyframes sealPop { from { opacity: 0; transform: scale(.3) rotate(-30deg) } to { opacity: 1; transform: none } }
.res-name { font-size: clamp(24px, 5vw, 34px); font-weight: 800; color: var(--cinnabar-deep); letter-spacing: 2px }
.res-title { font-size: 14px; color: var(--gold); letter-spacing: 3px; margin-top: 6px; font-weight: 700 }
.res-tagline { font-size: 15px; color: var(--ink-soft); line-height: 1.7; margin-top: 18px; min-height: 26px }
.keywords { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 20px 0 }
.keyword {
  padding: 6px 14px; border-radius: 20px; font-size: 13px; color: var(--cinnabar-deep);
  background: rgba(201,162,39,.14); border: 1px solid rgba(201,162,39,.45);
  animation: tagPop .45s cubic-bezier(.2,.9,.3,1.5) both;
}
@keyframes tagPop { from { opacity: 0; transform: scale(.5) translateY(8px) } to { opacity: 1; transform: none } }
.res-section { text-align: left; margin-top: 18px; padding-top: 16px; border-top: 1px dashed rgba(201,162,39,.5) }
.res-section h4 { font-size: 13px; color: var(--cinnabar); letter-spacing: 2px; margin-bottom: 8px }
.res-section p { font-size: 14px; line-height: 1.85; color: var(--ink-soft) }
.res-confession { margin-top: 16px; padding: 14px 18px; border-radius: 12px; background: rgba(193,39,45,.06); border-left: 3px solid var(--cinnabar); font-size: 14px; line-height: 1.7; color: var(--ink); text-align: left }
.res-habitat { font-size: 13px; color: var(--ink-soft); margin-top: 12px; text-align: left }
.res-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 24px }
.res-actions .btn { margin-top: 0; font-size: 15px; padding: 12px 28px }
/* 妖怪图鉴数据库 */
#atlas { overflow-y: auto; justify-content: flex-start; padding-top: 38px; padding-bottom: 40px }
.atlas-box { width: 100%; max-width: 880px }
.atlas-head { text-align: center; margin-bottom: 26px; animation: fadeDown .6s ease both }
.atlas-head h2 { font-size: clamp(24px, 4.5vw, 34px); color: var(--cinnabar-deep); letter-spacing: 2px; font-weight: 800 }
.atlas-head p { font-size: 13px; color: var(--ink-soft); margin-top: 8px; letter-spacing: 1px }
.atlas-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px }
.atlas-item {
  background: var(--card); border: 1px solid rgba(201,162,39,.45); border-radius: 16px;
  padding: 18px 12px; text-align: center; cursor: pointer; transition: all .25s ease;
  animation: tagPop .5s cubic-bezier(.2,.9,.3,1.4) both;
}
.atlas-item:hover { transform: translateY(-6px); border-color: var(--cinnabar); box-shadow: 0 12px 26px rgba(193,39,45,.18) }
.atlas-item .ai-name { font-size: 14px; font-weight: 800; color: var(--ink); margin-top: 8px; line-height: 1.3 }
.atlas-item .ai-title { font-size: 11px; color: var(--gold); margin-top: 4px; letter-spacing: .5px; line-height: 1.4 }
.atlas-item .ai-code { display: inline-block; margin-top: 8px; font-size: 10px; color: var(--cinnabar); border: 1px solid rgba(193,39,45,.4); border-radius: 10px; padding: 1px 8px; letter-spacing: 1px }
.atlas-back { display: flex; justify-content: center; margin-top: 28px }
/* 档案弹层 */
.detail-mask { position: fixed; inset: 0; z-index: 50; background: rgba(43,38,32,.55); display: flex; align-items: center; justify-content: center; padding: 24px; backdrop-filter: blur(3px) }
.detail-mask.show { animation: fadeUp .3s ease both }
.detail-card { width: 100%; max-width: 480px; max-height: 86vh; overflow-y: auto; background: var(--card); border: 1px solid var(--gold); border-radius: 20px; box-shadow: var(--shadow); padding: 30px 28px; text-align: center; position: relative }
.detail-close { position: absolute; right: 16px; top: 14px; width: 30px; height: 30px; border-radius: 50%; border: 1px solid rgba(43,38,32,.2); background: transparent; cursor: pointer; font-size: 16px; color: var(--ink-soft); line-height: 1 }
.detail-close:hover { border-color: var(--cinnabar); color: var(--cinnabar) }
@media(max-width:680px) { .atlas-grid { grid-template-columns: repeat(2, 1fr) } }
@media(max-width:380px) { .atlas-grid { grid-template-columns: repeat(2, 1fr); gap: 10px } }
/* 通用动画 */
@keyframes fadeUp { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
@keyframes fadeDown { from { opacity: 0; transform: translateY(-16px) } to { opacity: 1; transform: none } }
.q-tip { margin-top: 18px; text-align: center; font-size: 12px; color: var(--ink-soft); opacity: .85; letter-spacing: .5px; line-height: 1.6 }
.res-share-tip { text-align: center; font-size: 13px; color: var(--cinnabar); margin-top: 18px; line-height: 1.6; letter-spacing: .5px }
.shake { animation: shake .4s ease }
@keyframes shake { 0%, 100% { transform: translateX(0) } 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }
/* ===== Q 图 ===== */
.qfig { object-fit: contain; display: block }
.res-seal.qfig-seal { background: linear-gradient(145deg, rgba(201,162,39,.14), rgba(193,39,45,.08)); overflow: hidden }
.res-seal.qfig-seal img { width: 100%; height: 100%; object-fit: contain }
.atlas-item .ai-img { width: 96px; height: 96px; object-fit: contain; display: block; margin: 0 auto; filter: drop-shadow(0 3px 5px rgba(43,38,32,.12)) }
.ma-detail .detail-img { width: 130px; height: 130px; object-fit: contain; display: block; margin: 0 auto }
/* ===== 分享海报弹层 ===== */
.share-mask { position: fixed; inset: 0; z-index: 90; background: rgba(43,38,32,.72); display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(4px); animation: fadeUp .3s ease both }
.share-card { width: 100%; max-width: 400px; max-height: 92vh; display: flex; flex-direction: column; align-items: center; background: var(--card); border: 1px solid var(--gold); border-radius: 20px; box-shadow: var(--shadow); padding: 22px 20px 20px; text-align: center }
.share-title { font-size: 20px; font-weight: 800; color: var(--cinnabar-deep); letter-spacing: 2px }
.share-desc { font-size: 12px; color: var(--ink-soft); margin: 6px 0 14px; line-height: 1.6 }
.share-img-wrap { width: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; border-radius: 12px; background: var(--paper); border: 1px solid rgba(201,162,39,.5) }
.share-img-wrap img { display: block; width: 100%; height: auto }
.share-actions { display: flex; gap: 12px; margin-top: 16px; width: 100%; justify-content: center; flex-wrap: wrap }
.share-actions .btn { margin-top: 0; font-size: 14px; padding: 11px 22px; text-decoration: none; display: inline-block; line-height: 1.4 }
.btn:disabled { opacity: .6; cursor: wait; animation: none }
/* ===== 妖气验证码弹层 ===== */
.cap-mask { position: fixed; inset: 0; z-index: 80; background: rgba(43,38,32,.62); display: flex; align-items: center; justify-content: center; padding: 24px; backdrop-filter: blur(4px) }
.cap-mask.show { animation: fadeUp .3s ease both }
.cap-card { width: 100%; max-width: 400px; background: var(--card); border: 1px solid var(--gold); border-radius: 20px; box-shadow: var(--shadow); padding: 28px 28px 24px; text-align: center; position: relative }
.cap-card::before, .cap-card::after { content: ""; position: absolute; width: 30px; height: 30px; border: 2px solid var(--gold); opacity: .6; pointer-events: none }
.cap-card::before { top: 10px; left: 10px; border-right: 0; border-bottom: 0; border-radius: 8px 0 0 0 }
.cap-card::after { bottom: 10px; right: 10px; border-left: 0; border-top: 0; border-radius: 0 0 8px 0 }
.cap-seal { width: 56px; height: 56px; border-radius: 50%; border: 2px solid var(--cinnabar); display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 12px; background: rgba(193,39,45,.06) }
.cap-title { font-size: 20px; font-weight: 800; color: var(--cinnabar-deep); letter-spacing: 2px }
.cap-desc { font-size: 12px; color: var(--ink-soft); margin: 8px 0 18px; line-height: 1.7 }
.cap-canvas-wrap { display: flex; justify-content: center; margin-bottom: 14px }
#capCanvas { width: 160px; height: 52px; border-radius: 10px; border: 1px solid var(--gold); background: var(--paper); cursor: default; box-shadow: inset 0 0 12px rgba(201,162,39,.15) }
.cap-input-row { display: flex; gap: 10px; align-items: center; justify-content: center; flex-wrap: wrap }
#capInput { flex: 1; max-width: 170px; padding: 11px 12px; font-size: 16px; letter-spacing: 4px; text-align: center; border: 1.5px solid var(--gold); border-radius: 10px; background: var(--paper); color: var(--ink); outline: none; font-family: inherit }
#capInput:focus { border-color: var(--cinnabar); box-shadow: 0 0 0 3px rgba(193,39,45,.1) }
#capInput::placeholder { letter-spacing: 1px; color: var(--ink-soft); opacity: .6 }
.cap-msg { min-height: 18px; margin-top: 12px; font-size: 12px; color: var(--cinnabar); opacity: 0; transition: opacity .2s }
.cap-msg.show { opacity: 1 }
.cap-tip { font-size: 11px; color: var(--ink-soft); opacity: .8; margin-top: 6px }
.cap-cancel { background: none; border: none; color: var(--ink-soft); font-size: 12px; text-decoration: underline; cursor: pointer; margin-top: 14px; font-family: inherit }
.cap-cancel:hover { color: var(--cinnabar) }
/* 响应式 */
@media(max-width:480px) {
  .q-card { padding: 26px 20px }
  .result-card { padding: 30px 20px 24px }
  .btn { padding: 14px 34px; font-size: 15px }
  .cloud { font-size: 80px }
}
@media(prefers-reduced-motion:reduce) { * { animation-duration: .01ms !important; transition-duration: .01ms !important } }
</style>
