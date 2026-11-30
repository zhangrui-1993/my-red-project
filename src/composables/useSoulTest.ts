import { computed, reactive, watch } from 'vue'
import { ACCESS_CODE } from '@/data/constants'
import { QUESTIONS } from '@/data/questions'
import type { GenderPreference } from '@/types'
import { buildResult } from '@/utils/match'

const STORAGE_KEY = 'ancientSoulState'

interface SoulTestState {
  unlocked: boolean
  genderPref: GenderPreference
  answers: (number | null)[]
  /** 当前题目下标，刷新后可回到原题 */
  index: number
}

function createInitialState(): SoulTestState {
  return {
    unlocked: false,
    genderPref: 'any',
    answers: new Array(QUESTIONS.length).fill(null),
    index: 0,
  }
}

function restore(): SoulTestState {
  const initial = createInitialState()
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    const saved = JSON.parse(raw) as Partial<SoulTestState>
    const answers = Array.isArray(saved.answers)
      ? initial.answers.map((_, i) => (typeof saved.answers?.[i] === 'number' ? saved.answers[i]! : null))
      : initial.answers
    return {
      unlocked: saved.unlocked === true,
      genderPref: saved.genderPref === 'female' || saved.genderPref === 'male' ? saved.genderPref : 'any',
      answers,
      index: Math.min(Math.max(saved.index ?? 0, 0), QUESTIONS.length - 1),
    }
  } catch {
    return initial
  }
}

const state = reactive<SoulTestState>(restore())

watch(
  state,
  () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* 隐私模式下 sessionStorage 不可用时静默降级 */
    }
  },
  { deep: true },
)

/** 访问码校验 —— 与原站点一致：8888 */
function unlock(code: string): boolean {
  if (code.trim() !== ACCESS_CODE) return false
  state.unlocked = true
  return true
}

function setPreference(pref: GenderPreference) {
  state.genderPref = pref
  // 重新选择镜子即重新开始一轮作答
  state.answers = new Array(QUESTIONS.length).fill(null)
  state.index = 0
}

function selectAnswer(questionIndex: number, optionIndex: number) {
  state.answers[questionIndex] = optionIndex
}

function goTo(index: number) {
  state.index = Math.min(Math.max(index, 0), QUESTIONS.length - 1)
}

function restart() {
  state.genderPref = 'any'
  state.answers = new Array(QUESTIONS.length).fill(null)
  state.index = 0
}

export const isComplete = computed(() => state.answers.every((answer) => answer !== null))
export const result = computed(() => buildResult(state.answers, state.genderPref))

export function useSoulTest() {
  return {
    state,
    isComplete,
    result,
    unlock,
    setPreference,
    selectAnswer,
    goTo,
    restart,
  }
}
