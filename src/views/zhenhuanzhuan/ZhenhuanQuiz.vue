<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { QUESTIONS, RESULTS, VERIFY_CODE, type Persona } from './data'

type Page = 'welcome' | 'verify' | 'quiz' | 'result'

const page = ref<Page>('welcome')
const current = ref(0)
const scores = ref<Record<string, number>>({})
const captchaInput = ref('')
const verifyMsg = ref('')
const verifyOk = ref(false)
const captchaInputEl = ref<HTMLInputElement | null>(null)
const shareTip = ref('分享给好友，看看 TA 是谁 👑')
const confettiPieces = ref<Array<{ id: number; left: string; duration: string; delay: string; color: string; char: string }>>([])

const imageModules = import.meta.glob<string>('./assets/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})
const imageUrl = (file: string) => imageModules[`./assets/${file}`] ?? ''

const question = computed(() => QUESTIONS[current.value])
const progress = computed(() => (current.value / QUESTIONS.length) * 100)
const result = ref<Persona | null>(null)
const resultTitle = computed(() => result.value?.title ?? '')

let confettiId = 0
const confettiTimers: number[] = []

function showPage(next: Page) {
  page.value = next
  window.scrollTo({ top: 0 })
}

function clearVerifyMsg() {
  verifyMsg.value = ''
  verifyOk.value = false
}

function genCaptcha() {
  captchaInput.value = ''
  clearVerifyMsg()
}

function goVerify() {
  genCaptcha()
  showPage('verify')
  nextTick(() => setTimeout(() => captchaInputEl.value?.focus(), 300))
}

function backToWelcome() {
  showPage('welcome')
}

function clearCaptcha() {
  captchaInput.value = ''
  captchaInputEl.value?.focus()
}

function checkCaptcha() {
  const val = String(captchaInput.value ?? '').trim()
  if (val === '') {
    verifyMsg.value = '请先填写验证码'
    verifyOk.value = false
    return
  }
  if (Number(val) === VERIFY_CODE) {
    verifyMsg.value = '✓ 验身通过，恭迎入宫'
    verifyOk.value = true
    setTimeout(startQuiz, 400)
  } else {
    verifyMsg.value = `✗ 验证码错误，请重新输入 ${VERIFY_CODE}`
    captchaInput.value = ''
    verifyOk.value = false
  }
}

function startQuiz() {
  current.value = 0
  scores.value = {}
  shareTip.value = '分享给好友，看看 TA 是谁 👑'
  showPage('quiz')
}

function restartQuiz() {
  goVerify()
}

function choose(role: string) {
  scores.value = { ...scores.value, [role]: (scores.value[role] || 0) + 1 }
  if (current.value < QUESTIONS.length - 1) {
    current.value++
  } else {
    showResult()
  }
}

function showResult() {
  let best = ''
  let max = -1
  for (const [key, value] of Object.entries(scores.value)) {
    if (value > max) {
      max = value
      best = key
    }
  }
  result.value = RESULTS[best] || RESULTS['甄嬛']
  showPage('result')
  confetti()
}

function confetti() {
  const chars = ['✦', '❀', '✿', '❁', '✧']
  const colors = ['#C8A45C', '#B93A32', '#E8D4A8']
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    id: confettiId++,
    left: `${Math.random() * 100}vw`,
    duration: `${(2 + Math.random() * 2).toFixed(2)}s`,
    delay: `${(Math.random() * 0.5).toFixed(2)}s`,
    color: colors[i % colors.length],
    char: chars[i % chars.length],
  }))
  confettiPieces.value = pieces
  pieces.forEach((piece) => {
    const timer = window.setTimeout(() => {
      confettiPieces.value = confettiPieces.value.filter((p) => p.id !== piece.id)
    }, 4500)
    confettiTimers.push(timer)
  })
}

async function copyShare() {
  const text = `我在《甄嬛传》趣味测试中的宫廷人设是「${resultTitle.value}」！快来测测你是谁 👑`
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      shareTip.value = '文案已复制，快去分享吧 ✨'
    } else {
      shareTip.value = text
    }
  } catch {
    shareTip.value = text
  }
}

let prevBackground = ''
let prevBackgroundImage = ''
let prevTitle = ''
onMounted(() => {
  prevTitle = document.title
  document.title = '你是甄嬛传里的谁'
  prevBackground = document.body.style.background
  prevBackgroundImage = document.body.style.backgroundImage
  document.body.style.background = '#FBF6EC'
  document.body.style.backgroundImage =
    'radial-gradient(circle at 15% 25%,rgba(200,164,92,.07) 0%,transparent 40%),radial-gradient(circle at 85% 75%,rgba(185,58,50,.04) 0%,transparent 40%)'
})
onUnmounted(() => {
  document.title = prevTitle
  document.body.style.background = prevBackground
  document.body.style.backgroundImage = prevBackgroundImage
  confettiTimers.forEach((t) => window.clearTimeout(t))
})
</script>

<template>
  <div class="app">
    <!-- 欢迎页 -->
    <section class="page" :class="{ active: page === 'welcome' }">
      <div class="welcome">
        <div class="deco-top">✿ ❀ ✿</div>
        <h1 class="main-title">你是甄嬛传里的<br>哪一位？</h1>
        <p class="subtitle">十六道题 · 测出你的宫廷人设</p>
        <div class="ornament"><span>✦</span></div>
        <button class="btn" @click="goVerify">入宫测试</button>
        <p class="tip-small">本测试纯属娱乐，供君一笑</p>
      </div>
    </section>

    <!-- 验证码页 -->
    <section class="page" :class="{ active: page === 'verify' }">
      <div class="verify">
        <div class="verify-seal">验</div>
        <h2 class="verify-title">宫门验身</h2>
        <p class="verify-desc">入宫有规，需先验明正身<br>请输入下方验证码，方可入内</p>
        <div class="captcha-box" style="display: none;">
          <div class="captcha-code"><span>{{ VERIFY_CODE }}</span></div>
          <button class="refresh-btn" title="清空输入" @click="clearCaptcha">↻</button>
        </div>
        <input
          ref="captchaInputEl"
          v-model="captchaInput"
          class="verify-input"
          type="text"
          inputmode="numeric"
          placeholder="请输入验证码"
          @keydown.enter="checkCaptcha"
        >
        <div class="verify-msg" :class="{ ok: verifyOk }">{{ verifyMsg }}</div>
        <button class="verify-btn" @click="checkCaptcha">验明正身 · 入宫</button>
        <span class="verify-back" @click="backToWelcome">← 返回</span>
      </div>
    </section>

    <!-- 答题页 -->
    <section class="page" :class="{ active: page === 'quiz' }">
      <div class="quiz-header">
        <span class="q-counter">第 <b>{{ current + 1 }}</b> / {{ QUESTIONS.length }} 题</span>
        <span class="q-counter">宫廷试题</span>
      </div>
      <div class="progress-track"><div class="progress-fill" :style="{ width: `${progress}%` }"></div></div>
      <div class="q-card"><div class="q-text">{{ question?.question }}</div></div>
      <div class="options">
        <button v-for="opt in question?.options" :key="opt.key" class="option" @click="choose(opt.role)">
          <span class="opt-key">{{ opt.key }}</span><span>{{ opt.text }}</span>
        </button>
      </div>
      <p class="quiz-hint">凭直觉选择最像你的答案 ✨</p>
    </section>

    <!-- 结果页 -->
    <section class="page" :class="{ active: page === 'result' }">
      <div class="result">
        <p class="result-label">你的宫廷人设是</p>
        <img class="result-img" :src="imageUrl(result?.image ?? '')" alt="Q版人物">
        <h2 class="result-title">{{ result?.title }}</h2>
        <p class="result-quote">{{ result?.quote }}</p>
        <div class="result-card"><h3>性格画像</h3><p>{{ result?.desc }}</p></div>
        <div class="result-card tip-card"><h3>宫廷生存指南</h3><p>{{ result?.tip }}</p></div>
        <div class="btn-row">
          <button class="btn" @click="restartQuiz">再测一次</button>
          <button class="btn btn-secondary" @click="copyShare">分享好友</button>
        </div>
        <p class="share-tip">{{ shareTip }}</p>
      </div>
    </section>

    <div
      v-for="piece in confettiPieces"
      :key="piece.id"
      class="confetti"
      :style="{
        left: piece.left,
        color: piece.color,
        animationDuration: piece.duration,
        animationDelay: piece.delay,
      }"
    >{{ piece.char }}</div>
  </div>
</template>

<style scoped>
.app {
  --bg: #FBF6EC;
  --red: #B93A32;
  --red-dark: #8E2A24;
  --gold: #C8A45C;
  --gold-light: #E8D4A8;
  --ink: #33302B;
  --ink-light: #6B655C;
  --card: #FFFFFF;
}
* { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
.app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  position: relative;
  padding: 24px 20px 40px;
  font-family: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
  color: var(--ink);
  overflow-x: hidden;
}
.page { display: none; animation: fadeIn .5s ease; }
.page.active { display: block; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
.welcome { text-align: center; padding-top: 12vh; }
.deco-top { font-size: 44px; color: var(--gold); letter-spacing: 8px; margin-bottom: 18px; animation: float 3s ease-in-out infinite; }
.main-title {
  font-size: 38px; font-weight: 900; line-height: 1.3; color: var(--red);
  text-shadow: -1px -1px 0 var(--gold), 1px -1px 0 var(--gold), -1px 1px 0 var(--gold), 1px 1px 0 var(--gold), 0 6px 16px rgba(185,58,50,.25);
  letter-spacing: 2px;
}
.subtitle { font-size: 16px; color: var(--ink-light); margin: 20px 0 8px; letter-spacing: 3px; }
.ornament { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 28px 0 36px; color: var(--gold); }
.ornament::before, .ornament::after { content: ''; height: 1px; width: 70px; background: linear-gradient(90deg, transparent, var(--gold)); }
.ornament::after { background: linear-gradient(90deg, var(--gold), transparent); }
.ornament span { font-size: 20px; }
.btn {
  display: inline-block; background: linear-gradient(135deg, var(--red), var(--red-dark));
  color: #FFF; border: 2px solid var(--gold); border-radius: 40px;
  padding: 15px 48px; font-size: 19px; font-family: inherit; font-weight: bold; letter-spacing: 4px;
  cursor: pointer; box-shadow: 0 6px 20px rgba(185,58,50,.3), inset 0 0 0 3px rgba(255,255,255,.15);
  transition: transform .2s, box-shadow .2s;
}
.btn:active { transform: scale(.96); }
.btn:hover { box-shadow: 0 8px 26px rgba(185,58,50,.4), inset 0 0 0 3px rgba(255,255,255,.2); }
.tip-small { font-size: 12px; color: var(--ink-light); margin-top: 26px; opacity: .7; }
.quiz-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.q-counter { font-size: 15px; color: var(--ink-light); letter-spacing: 1px; }
.q-counter b { color: var(--red); font-size: 20px; }
.progress-track { height: 8px; background: var(--gold-light); border-radius: 8px; overflow: hidden; margin-bottom: 34px; }
.progress-fill { height: 100%; width: 0; background: linear-gradient(90deg, var(--red), var(--gold)); border-radius: 8px; transition: width .45s ease; }
.q-card {
  background: var(--card); border: 2px solid var(--gold); border-radius: 16px;
  padding: 28px 22px; box-shadow: 0 0 0 4px var(--bg), 0 0 0 5px var(--gold-light), 0 10px 30px rgba(0,0,0,.06);
  position: relative; margin-bottom: 28px;
}
.q-card::before { content: '「'; position: absolute; top: 2px; left: 8px; font-size: 34px; color: var(--gold-light); }
.q-text { font-size: 20px; line-height: 1.6; font-weight: bold; text-align: center; position: relative; z-index: 1; }
.options { display: flex; flex-direction: column; gap: 14px; }
.option {
  display: flex; align-items: center; gap: 14px; background: var(--card);
  border: 1.5px solid var(--gold-light); border-radius: 12px; padding: 16px 18px;
  font-size: 16px; line-height: 1.5; cursor: pointer; transition: all .25s;
  font-family: inherit; color: var(--ink); text-align: left; width: 100%;
}
.option:hover, .option:active { border-color: var(--gold); background: #FDF9F0; transform: translateX(5px); box-shadow: 0 4px 14px rgba(200,164,92,.18); }
.opt-key {
  flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; background: var(--gold-light);
  color: var(--red-dark); display: flex; align-items: center; justify-content: center;
  font-weight: bold; font-size: 16px; transition: all .25s;
}
.option:hover .opt-key { background: var(--red); color: #FFF; }
.quiz-hint { text-align: center; font-size: 13px; color: var(--ink-light); margin-top: 24px; opacity: .75; }
.result { text-align: center; padding-top: 6vh; }
.result-label { font-size: 15px; color: var(--ink-light); letter-spacing: 4px; margin-bottom: 22px; }
.result-img {
  width: 190px; height: 190px; border-radius: 50%; object-fit: cover; background: #fff;
  border: 5px solid var(--gold); box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--gold-light), 0 12px 36px rgba(200,164,92,.4);
  animation: float 3.5s ease-in-out infinite;
}
.result-title { font-size: 32px; font-weight: 900; color: var(--red); margin: 26px 0 6px; letter-spacing: 2px; }
.result-quote { font-size: 15px; color: var(--gold); font-style: italic; margin-bottom: 22px; letter-spacing: 1px; }
.result-card {
  background: var(--card); border: 1.5px solid var(--gold-light); border-radius: 14px;
  padding: 20px 22px; margin-bottom: 14px; text-align: left; position: relative;
  box-shadow: 0 6px 20px rgba(0,0,0,.04);
}
.result-card h3 { font-size: 15px; color: var(--red); letter-spacing: 2px; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }
.result-card h3::before { content: '✦'; color: var(--gold); }
.result-card p { font-size: 15px; line-height: 1.8; color: var(--ink); }
.tip-card { background: linear-gradient(135deg,#FDF9F0,#FFF); }
.tip-card p { color: var(--red-dark); font-weight: bold; }
.btn-row { display: flex; gap: 12px; justify-content: center; margin-top: 26px; flex-wrap: wrap; }
.btn-secondary { background: var(--card); color: var(--red); border: 2px solid var(--gold); padding: 13px 30px; font-size: 16px; }
.share-tip { font-size: 12px; color: var(--ink-light); margin-top: 22px; opacity: .7; }
.confetti { position: fixed; top: -20px; font-size: 22px; pointer-events: none; z-index: 99; animation: fall linear forwards; }
@keyframes fall { to { transform: translateY(110vh) rotate(720deg); opacity: 0; } }
.verify { text-align: center; padding-top: 9vh; }
.verify-seal {
  width: 76px; height: 76px; margin: 0 auto 20px; border: 3px solid var(--red); border-radius: 50%;
  display: flex; align-items: center; justify-content: center; font-size: 34px; color: var(--red);
  box-shadow: inset 0 0 0 4px var(--bg), inset 0 0 0 5px var(--gold); transform: rotate(-8deg);
}
.verify-title { font-size: 27px; font-weight: 900; color: var(--red); letter-spacing: 4px; margin-bottom: 12px; }
.verify-desc { font-size: 14px; color: var(--ink-light); line-height: 1.8; margin: 0 auto 28px; max-width: 320px; }
.captcha-box { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 14px; }
.captcha-code {
  font-size: 38px; font-weight: 900; color: var(--red-dark); letter-spacing: 8px;
  background: repeating-linear-gradient(45deg,#FDF9F0,#FDF9F0 8px,#F7EFDD 8px,#F7EFDD 16px);
  border: 2px solid var(--gold); border-radius: 12px; padding: 14px 26px; min-width: 190px;
  position: relative; overflow: hidden; user-select: none;
}
.captcha-code span { display: inline-block; transform: rotate(-4deg); }
.refresh-btn {
  background: var(--card); border: 1.5px solid var(--gold-light); border-radius: 10px;
  width: 48px; height: 48px; font-size: 22px; color: var(--red); cursor: pointer; transition: all .25s;
}
.refresh-btn:hover { border-color: var(--gold); background: #FDF9F0; }
.refresh-btn:active { transform: rotate(90deg); }
.verify-input {
  width: 100%; max-width: 320px; padding: 14px 18px; font-size: 18px; font-family: inherit;
  border: 1.5px solid var(--gold-light); border-radius: 12px; text-align: center; letter-spacing: 4px;
  outline: none; transition: border-color .25s; margin-bottom: 12px;
}
.verify-input:focus { border-color: var(--red); }
.verify-msg { font-size: 13px; min-height: 20px; color: var(--red); margin-bottom: 14px; }
.verify-msg.ok { color: #3E8E5A; }
.verify-btn {
  display: block; width: 100%; max-width: 320px; margin: 0 auto; background: linear-gradient(135deg,var(--red),var(--red-dark));
  color: #FFF; border: 2px solid var(--gold); border-radius: 40px; padding: 14px; font-size: 18px; font-weight: bold;
  font-family: inherit; letter-spacing: 4px; cursor: pointer; box-shadow: 0 6px 18px rgba(185,58,50,.28);
  transition: transform .2s;
}
.verify-btn:active { transform: scale(.97); }
.verify-back { display: inline-block; margin-top: 22px; font-size: 13px; color: var(--ink-light); cursor: pointer; text-decoration: underline; }
</style>
