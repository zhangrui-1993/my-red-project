import type { TestResult } from './types'

const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
const W = 750
const H = 1180

export interface PosterBundle {
  dataUrl: string
  blob: Blob | null
  fileName: string
}

function roundedRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))
  c.beginPath()
  c.moveTo(x + radius, y)
  c.lineTo(x + w - radius, y)
  c.quadraticCurveTo(x + w, y, x + w, y + radius)
  c.lineTo(x + w, y + h - radius)
  c.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  c.lineTo(x + radius, y + h)
  c.quadraticCurveTo(x, y + h, x, y + h - radius)
  c.lineTo(x, y + radius)
  c.quadraticCurveTo(x, y, x + radius, y)
  c.closePath()
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',')
    const mime = (parts[0].match(/:(.*?);/) ?? [])[1] ?? 'image/png'
    const binary = atob(parts[1])
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return new Blob([bytes], { type: mime })
  } catch {
    return null
  }
}

/** 按字符折行（中文按字宽逐字判断），返回下一行的起始 y */
function wrapText(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  let line = ''
  let cursor = y
  for (const char of text) {
    if (line && c.measureText(line + char).width > maxWidth) {
      c.fillText(line, x, cursor)
      line = char
      cursor += lineHeight
    } else {
      line += char
    }
  }
  if (line) c.fillText(line, x, cursor)
  return cursor
}

/** 绘制 750×1180 的结果卡片，返回 dataURL 与 Blob */
export function buildPoster(result: TestResult): PosterBundle {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) throw new Error('canvas 2d context unavailable')

  const { level, index, dims } = result

  // 背景
  const bg = c.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#fff0f3')
  bg.addColorStop(0.5, '#fdf5f8')
  bg.addColorStop(1, '#f2ebff')
  c.fillStyle = bg
  c.fillRect(0, 0, W, H)

  c.fillStyle = 'rgba(255,180,200,.35)'
  c.beginPath()
  c.arc(60, 90, 150, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = 'rgba(190,160,235,.28)'
  c.beginPath()
  c.arc(720, 1090, 170, 0, Math.PI * 2)
  c.fill()

  // 主卡
  c.save()
  c.shadowColor = 'rgba(180,110,140,.18)'
  c.shadowBlur = 40
  c.shadowOffsetY = 16
  c.fillStyle = '#ffffff'
  roundedRect(c, 48, 64, 654, 1052, 40)
  c.fill()
  c.restore()

  const accent = c.createLinearGradient(88, 0, 662, 0)
  accent.addColorStop(0, '#f2688f')
  accent.addColorStop(0.6, '#f9808d')
  accent.addColorStop(1, '#ff9a76')
  c.fillStyle = accent
  roundedRect(c, 88, 64, 574, 7, 4)
  c.fill()

  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'

  c.fillStyle = '#f2688f'
  c.font = `600 22px ${FONT}`
  c.fillText('恋爱脑程度测试 · 15 题看清你的安全感', W / 2, 140)

  c.fillStyle = '#332733'
  c.font = `700 40px ${FONT}`
  c.fillText('我的安全感报告', W / 2, 200)

  // 指数环
  const cx = 375
  const cy = 336
  const r = 96
  c.lineWidth = 16
  c.strokeStyle = '#f7e9ee'
  c.beginPath()
  c.arc(cx, cy, r, 0, Math.PI * 2)
  c.stroke()

  const ringGradient = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
  ringGradient.addColorStop(0, '#f2688f')
  ringGradient.addColorStop(1, '#ff9a76')
  c.strokeStyle = ringGradient
  c.lineCap = 'round'
  c.beginPath()
  c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (index / 100))
  c.stroke()
  c.lineCap = 'butt'

  c.fillStyle = '#f2688f'
  c.font = `800 76px ${FONT}`
  c.fillText(`${index}%`, cx, cy + 14)
  c.fillStyle = '#a2919d'
  c.font = `20px ${FONT}`
  c.fillText('恋爱脑指数', cx, cy + 58)

  // 档位徽章
  c.font = `600 20px ${FONT}`
  const badgeWidth = Math.max(176, c.measureText(level.badge).width + 52)
  c.fillStyle = '#ffe6ee'
  roundedRect(c, cx - badgeWidth / 2, 468, badgeWidth, 40, 20)
  c.fill()
  c.fillStyle = '#f2688f'
  c.fillText(level.badge, cx, 495)

  c.fillStyle = '#332733'
  c.font = `700 46px ${FONT}`
  c.fillText(level.name, cx, 568)

  c.fillStyle = '#f2688f'
  c.font = `600 24px ${FONT}`
  c.fillText(level.slogan, cx, 610)

  // 五维条
  c.textAlign = 'left'
  let y = 670
  dims.forEach((dim) => {
    c.fillStyle = '#6d5b68'
    c.font = `600 21px ${FONT}`
    c.fillText(dim.name, 90, y + 6)

    c.fillStyle = '#f2e7ec'
    roundedRect(c, 230, y - 12, 400, 12, 6)
    c.fill()

    c.fillStyle = accent
    roundedRect(c, 230, y - 12, Math.max(12, (400 * dim.value) / 100), 12, 6)
    c.fill()

    c.fillStyle = '#f2688f'
    c.font = `700 20px ${FONT}`
    c.fillText(`${dim.value}%`, 645, y + 7)
    y += 52
  })

  // 金句
  c.fillStyle = '#fdf5f8'
  roundedRect(c, 80, 948, 590, 108, 22)
  c.fill()
  c.textAlign = 'left'
  c.fillStyle = '#332733'
  c.font = `600 23px ${FONT}`
  wrapText(c, `「${level.quote}」`, 110, 986, 530, 34)
  c.textAlign = 'center'

  const now = new Date()
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`
  c.fillStyle = '#a2919d'
  c.font = `19px ${FONT}`
  c.fillText(`${date} · 答案仅在本机计算，不上传`, W / 2, 1082)

  const dataUrl = canvas.toDataURL('image/png')
  return {
    dataUrl,
    blob: dataUrlToBlob(dataUrl),
    fileName: `恋爱脑程度测试-${level.name}.png`,
  }
}
