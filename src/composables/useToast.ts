import { reactive } from 'vue'

export const toastState = reactive({
  message: '',
  visible: false,
  timer: 0 as number | ReturnType<typeof setTimeout>,
})

export function showToast(message: string, duration = 1800) {
  toastState.message = message
  toastState.visible = true
  clearTimeout(toastState.timer as ReturnType<typeof setTimeout>)
  toastState.timer = setTimeout(() => {
    toastState.visible = false
  }, duration)
}
