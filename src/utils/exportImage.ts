import type { ExportBundle, SoulResult } from '@/types'
import { avatarUrl } from '@/utils/avatar'

const FONT_FAMILY = '"PingFang SC","Microsoft YaHei",sans-serif'

export const phoneSaveMode = () =>
  window.matchMedia('(max-width:900px)').matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

export const isWeChat = () => /MicroMessenger/i.test(navigator.userAgent)

export const mobileOS = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

export const canShareFile = (file: File | null) => {
  try {
    return !!file && typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

/** 把头像加载成可绘制到 canvas 的位图（同源 SVG，不会污染画布） */
function loadAvatar(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null)
      return
    }
    let done = false
    const finish = (value: HTMLImageElement | null) => {
      if (!done) {
        done = true
        resolve(value)
      }
    }
    const image = new Image()
    image.onload = () => finish(image)
    image.onerror = () => finish(null)
    image.src = url
    // 兜底：某些 WebView 解码较慢，4s 后不再阻塞导出
    setTimeout(() => finish(null), 4000)
  })
}

function roundedRectPath(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.max(0, Math.min(Number(r) || 0, Math.abs(w) / 2, Math.abs(h) / 2))
  c.beginPath()
  if (typeof c.roundRect === 'function') {
    c.roundRect(x, y, w, h, radius)
    return
  }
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

/**
 * 绘制整张结果长图，版式与原站点导出的 PNG 保持一致。
 * 尺寸固定 1000px 宽，高度按文案行数动态计算。
 */
export function drawResultCanvas(result: SoulResult, avatar: HTMLImageElement | null): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d')
  if (!c) throw new Error('canvas 2d context unavailable')

  const W = 1000
  const margin = 50
  const cardW = W - margin * 2
  const gap = 24
  const pad = 34
  const font = (size: number, weight?: number | string) => String(weight || 400) + ' ' + size + 'px ' + FONT_FAMILY
  const split = (value: string, maxWidth: number, size?: number, weight?: number) => {
    c.font = font(size || 24, weight || 400)
    const rows: string[] = []
    String(value || '')
      .split('\n')
      .forEach((part) => {
        let line = ''
        for (const ch of part) {
          const next = line + ch
          if (line && c.measureText(next).width > maxWidth) {
            rows.push(line)
            line = ch
          } else {
            line = next
          }
        }
        if (line) rows.push(line)
      })
    return rows.length ? rows : ['']
  }
  const blockHeight = (value: string, maxWidth: number, size: number, lineHeight: number, weight?: number) =>
    split(value, maxWidth, size, weight).length * lineHeight

  const common = result.common
  const risks = [
    { title: '可能的盲点', body: result.primary.blind },
    { title: '风险提醒', body: result.risk },
    { title: '给你的建议', body: result.primary.advice },
  ]
  const lines = result.lines
  const portrait = result.portrait
  const reality = result.reality
  const quote = '“' + result.primary.quote + '”'

  const innerW = cardW - pad * 2
  const colGap = 20
  const colW = (innerW - colGap * 2) / 3
  const portraitH = 112 + blockHeight(portrait, innerW, 25, 42, 400) + 36
  const dimensionsH = 560
  const commonInnerH = Math.max(...common.map((item) => 88 + blockHeight(item.body, colW - 36, 21, 36, 400)), 210)
  const commonH = 112 + commonInnerH + 34
  const realityH = 112 + blockHeight(reality, innerW - 36, 23, 39, 400) + 70
  const riskInnerH = Math.max(...risks.map((item) => 88 + blockHeight(item.body, colW - 36, 21, 36, 400)), 220)
  const riskH = 112 + riskInnerH + 34
  const linesInnerH = Math.max(...lines.map((value) => 54 + blockHeight(value, colW - 36, 22, 38, 400)), 145)
  const linesH = 112 + linesInnerH + 34
  const topH = 730
  const totalH = margin + topH + gap + portraitH + gap + dimensionsH + gap + commonH + gap + realityH + gap + riskH + gap + linesH + 118

  canvas.width = W
  canvas.height = Math.ceil(totalH)

  const round = (x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string) => {
    roundedRectPath(c, x, y, w, h, r)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = 2
      c.stroke()
    }
  }
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color?: string,
    weight?: number,
    align?: CanvasTextAlign,
  ) => {
    c.font = font(size, weight)
    c.fillStyle = color || '#2D2458'
    c.textAlign = align || 'left'
    c.textBaseline = 'top'
    c.fillText(String(value), x, y)
  }
  const paragraph = (
    value: string,
    x: number,
    y: number,
    maxWidth: number,
    size: number,
    lineHeight: number,
    color?: string,
    weight?: number,
    align?: CanvasTextAlign,
  ) => {
    const rows = split(value, maxWidth, size, weight)
    rows.forEach((row, index) => text(row, x, y + index * lineHeight, size, color, weight, align))
    return y + rows.length * lineHeight
  }
  const section = (title: string, y: number, h: number) => {
    round(margin, y, cardW, h, 28, '#FFFFFF', '#E2DCF5')
    text(title, margin + pad, y + 34, 29, '#2D2458', 900)
    return y + 94
  }

  // 背景
  const bg = c.createLinearGradient(0, 0, W, totalH)
  bg.addColorStop(0, '#F7F4FD')
  bg.addColorStop(0.55, '#EFEAF7')
  bg.addColorStop(1, '#E8E4F2')
  c.fillStyle = bg
  c.fillRect(0, 0, W, totalH)

  let y = margin
  round(margin, y, cardW, topH, 34, '#FFFFFF', '#E2DCF5')
  text('你的历史人物匹配结果', W / 2, y + 42, 25, '#7B68C8', 800, 'center')

  // 圆形卡通头像
  if (avatar && avatar.complete !== false && avatar.naturalWidth) {
    const d = 176
    const ax = W / 2 - d / 2
    const ay = y + 76
    const acy = ay + d / 2
    c.save()
    c.beginPath()
    c.arc(W / 2, acy, d / 2, 0, Math.PI * 2)
    c.closePath()
    c.fillStyle = '#FFFFFF'
    c.fill()
    c.clip()
    c.drawImage(avatar, ax, ay, d, d)
    c.restore()
    c.beginPath()
    c.arc(W / 2, acy, d / 2 + 4, 0, Math.PI * 2)
    c.strokeStyle = '#E2DCF5'
    c.lineWidth = 4
    c.stroke()
  } else {
    text('🏛️', W / 2, y + 100, 54, '#2D2458', 400, 'center')
  }

  const pctGradient = c.createLinearGradient(W / 2 - 120, 0, W / 2 + 120, 0)
  pctGradient.addColorStop(0, '#7B68C8')
  pctGradient.addColorStop(1, '#6B5DB8')
  c.font = font(72, 900)
  c.fillStyle = pctGradient
  c.textAlign = 'center'
  c.textBaseline = 'top'
  c.fillText(result.match + '%', W / 2, y + 272)

  text(result.primary.name, W / 2, y + 358, 50, '#2D2458', 900, 'center')
  text(result.primary.title, W / 2, y + 420, 24, '#8279AE', 500, 'center')

  // 标签
  const tagValues = result.primary.tags
  c.font = font(21, 700)
  const tagWidths = tagValues.map((value) => c.measureText(value).width + 40)
  const tagTotal = tagWidths.reduce((sum, width) => sum + width, 0) + (tagValues.length - 1) * 12
  let tagX = (W - tagTotal) / 2
  tagValues.forEach((value, index) => {
    round(tagX, y + 462, tagWidths[index], 42, 21, '#F1EDF9', '#DDD8EE')
    text(value, tagX + tagWidths[index] / 2, y + 470, 21, '#6B5DB8', 700, 'center')
    tagX += tagWidths[index] + 12
  })

  const dominant = result.dominant
  c.font = font(21, 700)
  const dominantW = c.measureText(dominant).width + 44
  round((W - dominantW) / 2, y + 522, dominantW, 44, 22, '#F1EDF9')
  text(dominant, W / 2, y + 530, 21, '#6B5DB8', 700, 'center')

  round(margin + pad, y + 594, innerW, 104, 20, '#F7F4FD', '#E2DCF5')
  text('人物心声', margin + pad + 24, y + 614, 21, '#6B5DB8', 800)
  paragraph(quote, margin + pad + 24, y + 649, innerW - 48, 23, 36, '#514A75', 400)
  y += topH + gap

  let bodyY = section('01 · 人物自画像', y, portraitH)
  paragraph(portrait, margin + pad, bodyY, innerW, 25, 42, '#514A75', 400)
  y += portraitH + gap

  bodyY = section('02 · 八维能力结构', y, dimensionsH)
  {
    const n = result.dims.length
    const rcx = W / 2
    const rcy = bodyY + 215
    const rr = 150
    const lr = rr + 42
    const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n
    const pt = (i: number, r: number): [number, number] => [rcx + Math.cos(ang(i)) * r, rcy + Math.sin(ang(i)) * r]
    ;[0.25, 0.5, 0.75, 1].forEach((ratio) => {
      c.beginPath()
      result.dims.forEach((_, i) => {
        const [px, py] = pt(i, rr * ratio)
        if (i) c.lineTo(px, py)
        else c.moveTo(px, py)
      })
      c.closePath()
      c.strokeStyle = '#E2DCF5'
      c.lineWidth = 2
      c.stroke()
    })
    result.dims.forEach((_, i) => {
      const [px, py] = pt(i, rr)
      c.beginPath()
      c.moveTo(rcx, rcy)
      c.lineTo(px, py)
      c.strokeStyle = '#E2DCF5'
      c.lineWidth = 2
      c.stroke()
    })
    c.beginPath()
    result.dims.forEach((d, i) => {
      const [px, py] = pt(i, (rr * d.value) / 100)
      if (i) c.lineTo(px, py)
      else c.moveTo(px, py)
    })
    c.closePath()
    c.fillStyle = 'rgba(123,104,200,.28)'
    c.fill()
    c.strokeStyle = '#7B68C8'
    c.lineWidth = 3
    c.stroke()
    result.dims.forEach((d, i) => {
      const [px, py] = pt(i, (rr * d.value) / 100)
      c.beginPath()
      c.arc(px, py, 5, 0, Math.PI * 2)
      c.fillStyle = '#6B5DB8'
      c.fill()
      const [lx, ly] = pt(i, lr)
      const a = ang(i)
      const cs = Math.cos(a)
      const sn = Math.sin(a)
      const align: CanvasTextAlign = Math.abs(cs) < 0.25 ? 'center' : cs > 0 ? 'left' : 'right'
      const ny = ly + (sn < -0.5 ? -22 : sn > 0.5 ? 12 : -8)
      text(d.label, lx, ny, 21, '#655D8F', 700, align)
      text(String(d.value), lx, ny + 26, 21, '#7B68C8', 800, align)
    })
  }
  y += dimensionsH + gap

  bodyY = section('03 · 与你同频的三种底色', y, commonH)
  common.forEach((item, index) => {
    const x = margin + pad + index * (colW + colGap)
    round(x, bodyY, colW, commonInnerH, 20, '#FAF8FF', '#E2DCF5')
    text(item.title, x + 18, bodyY + 24, 21, '#2D2458', 800)
    paragraph(item.body, x + 18, bodyY + 62, colW - 36, 21, 36, '#625B86', 400)
  })
  y += commonH + gap

  bodyY = section('04 · 现实中的你', y, realityH)
  round(margin + pad, bodyY, innerW, realityH - 128, 20, '#FAF8FF', '#E2DCF5')
  text('现实互动方式', margin + pad + 22, bodyY + 24, 22, '#2D2458', 800)
  paragraph(reality, margin + pad + 22, bodyY + 64, innerW - 44, 23, 39, '#625B86', 400)
  y += realityH + gap

  bodyY = section('05 · 性格盲点与风险提醒', y, riskH)
  risks.forEach((item, index) => {
    const x = margin + pad + index * (colW + colGap)
    round(x, bodyY, colW, riskInnerH, 20, '#FAF8FF', '#E2DCF5')
    text(item.title, x + 18, bodyY + 24, 21, '#2D2458', 800)
    paragraph(item.body, x + 18, bodyY + 62, colW - 36, 21, 36, '#625B86', 400)
  })
  y += riskH + gap

  bodyY = section('06 · 你的三句人物台词', y, linesH)
  lines.forEach((value, index) => {
    const x = margin + pad + index * (colW + colGap)
    round(x, bodyY, colW, linesInnerH, 20, '#FAF8FF', '#E2DCF5')
    paragraph(value, x + 18, bodyY + 28, colW - 36, 22, 38, '#625B86', 400)
  })
  y += linesH

  text('如果生在古代你是哪位名人 · 趣味性自我探索结果', W / 2, y + 48, 19, '#8D86AE', 600, 'center')
  return canvas
}

function blobFromDataUrl(dataUrl: string): Blob | null {
  try {
    const parts = String(dataUrl).split(',')
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/png'
    const bin = atob(parts[1])
    const arr = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
    return new Blob([arr], { type: mime })
  } catch {
    return null
  }
}

/** 生成可下载、可长按保存、可系统分享的 PNG 结果包 */
export async function buildExportBundle(result: SoulResult): Promise<ExportBundle> {
  const avatar = await loadAvatar(avatarUrl(result.primary))
  const canvas = drawResultCanvas(result, avatar)
  const fileName = `如果生在古代你是哪位名人-${result.primary.name}-完整结果.png`
  const needPreview = isWeChat() || mobileOS() || phoneSaveMode()

  let blob: Blob | null = null
  let dataUrl: string | null = null
  // 移动端一次编码同时拿到「可长按保存的图片」与下载用 Blob，避免长图编码两次
  if (needPreview) {
    try {
      dataUrl = canvas.toDataURL('image/png')
      blob = blobFromDataUrl(dataUrl)
    } catch {
      blob = null
    }
  }
  if (!blob || !blob.size) {
    try {
      blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    } catch {
      blob = null
    }
  }
  if ((!blob || !blob.size) && !dataUrl) {
    try {
      dataUrl = canvas.toDataURL('image/png')
      blob = blobFromDataUrl(dataUrl)
    } catch {
      blob = null
    }
  }
  if (!blob || !blob.size) throw new Error('empty image')

  let file: File | null = null
  try {
    file = new File([blob], fileName, { type: 'image/png' })
  } catch {
    file = null
  }
  let url = ''
  try {
    url = URL.createObjectURL(blob)
  } catch {
    url = dataUrl || ''
  }
  return { blob, url, dataUrl, fileName, file }
}

/** 直接把 PNG 文件下载到系统（桌面 → 下载目录；手机 → 「文件 / 下载」） */
export function triggerDownload(bundle: ExportBundle) {
  const link = document.createElement('a')
  link.href = bundle.url
  link.download = bundle.fileName
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
}
