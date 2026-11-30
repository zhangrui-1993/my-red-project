<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import RadarChart from '@/components/RadarChart.vue'
import { useSoulTest } from '@/composables/useSoulTest'
import { showToast } from '@/composables/useToast'
import type { ExportBundle } from '@/types'
import { avatarUrl } from '@/utils/avatar'
import {
  buildExportBundle,
  canShareFile,
  isWeChat,
  phoneSaveMode,
  triggerDownload,
} from '@/utils/exportImage'

const router = useRouter()
const { result, isComplete, restart } = useSoulTest()

const exporting = ref(false)
const saveModalVisible = ref(false)
const saveTip = ref('')
const saveTitle = ref('PNG 结果图已生成')
const previewSrc = ref('')
const downloadUrl = ref('')
const downloadName = ref('')
let bundle: ExportBundle | null = null
const viewportTick = ref(0)

// 视口变化时重新判断「手机 / 桌面」文案
const exportLabel = computed(() => {
  viewportTick.value
  return phoneSaveMode() ? '导出 PNG 到手机' : '下载 PNG 结果图'
})

function releaseBundle() {
  if (bundle?.url.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(bundle.url)
    } catch {
      /* ignore */
    }
  }
  bundle = null
}

async function ensureBundle(): Promise<ExportBundle> {
  if (!bundle && result.value) bundle = await buildExportBundle(result.value)
  return bundle as ExportBundle
}

function closeSaveModal() {
  saveModalVisible.value = false
  previewSrc.value = ''
}

function openSaveModal(mode: 'save' | 'share') {
  if (!bundle) return
  // 移动端长按保存需要 data: 图片；blob: 在部分 WebView 无法「保存图像」
  previewSrc.value = bundle.dataUrl || bundle.url
  downloadUrl.value = bundle.url
  downloadName.value = bundle.fileName
  saveTitle.value = mode === 'share' ? '分享 PNG 结果图' : 'PNG 结果图已生成'
  saveTip.value = isWeChat()
    ? '微信内置浏览器不支持直接下载文件。请长按下方 PNG 图片选择「保存图像」存入相册；或点右上角 ··· →「在浏览器打开」，再点导出即可直接下载到手机。'
    : mode === 'share'
      ? 'PNG 结果图已生成：长按下方图片即可转发给好友，或点下面的按钮调起系统分享。'
      : 'PNG 已开始下载到手机「文件 / 下载」目录。iPhone 请到「文件」App 的下载项查看；想存进相册，长按下方图片选择「保存图像」。'
  saveModalVisible.value = true
  showToast(isWeChat() ? '长按图片保存到相册' : 'PNG 已开始下载')
}

async function onExport() {
  if (!result.value) {
    showToast('请先完成测试')
    return
  }
  exporting.value = true
  try {
    const exp = await ensureBundle()
    // 微信内置浏览器会拦截 download，直接给出可长按保存的 PNG 图片
    if (isWeChat()) {
      openSaveModal('save')
      return
    }
    triggerDownload(exp) // 一键直接导出 PNG 文件
    if (phoneSaveMode()) openSaveModal('save') // 手机兜底：可长按存进相册
    else showToast('PNG 结果图已下载')
  } catch (error) {
    console.error(error)
    showToast('图片生成失败，请刷新后重试')
  } finally {
    exporting.value = false
  }
}

function onDownloadClick(event: MouseEvent) {
  if (isWeChat()) {
    event.preventDefault()
    showToast('微信内请长按上方图片保存到相册')
    return
  }
  showToast('PNG 已开始下载，请到手机「文件 / 下载」查看')
}

async function onShare() {
  if (!bundle) return
  const file = bundle.file
  if (file && canShareFile(file)) {
    try {
      await navigator.share({
        files: [file],
        title: '如果生在古代你是哪位名人',
        text: result.value
          ? `【如果生在古代你是哪位名人】我最像 ${result.value.primary.name}（${result.value.match}%）· ${result.value.primary.tags.join(' / ')}`
          : '',
      })
      showToast('已调起系统分享')
      closeSaveModal()
      return
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') {
        closeSaveModal()
        return
      }
    }
  }
  showToast(isWeChat() ? '请长按上方图片，选择「发送给朋友」' : '请长按上方图片转发给好友')
}

function onRestart() {
  releaseBundle()
  closeSaveModal()
  restart()
  router.push({ name: 'soul-intro' })
}

const onResize = () => { viewportTick.value += 1 }

onMounted(() => {
  if (!isComplete.value) router.replace({ name: 'soul-quiz' })
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  releaseBundle()
})
</script>

<template>
  <section v-if="result" class="result">
    <div class="top-card" :data-seal="result.primary.name.slice(0, 1)">
      <div class="top-sub">{{ result.subTitle }}</div>
      <div class="result-avatar">
        <img :src="avatarUrl(result.primary)" :alt="`${result.primary.name}的卡通形象`" />
      </div>
      <div class="match-pct">{{ result.match }}%</div>
      <h1 class="result-name">{{ result.primary.name }}</h1>
      <div class="person-title">{{ result.primary.title }}</div>
      <div class="tags">
        <span v-for="tag in result.primary.tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
      <div class="dominant-chip">{{ result.dominant }}</div>
      <div class="match-reason">
        <span class="reason-title">人物心声</span>
        <p class="quote">“{{ result.primary.quote }}”</p>
      </div>
    </div>

    <section class="report-section">
      <div class="section-title">01 · 人物自画像</div>
      <div class="bio">{{ result.portrait }}</div>
    </section>

    <section class="report-section">
      <div class="section-title">02 · 八维能力结构</div>
      <RadarChart :dims="result.dims" />
    </section>

    <section class="report-section">
      <div class="section-title">03 · 与你同频的三种底色</div>
      <div class="three">
        <div v-for="item in result.common" :key="item.title" class="note">
          <b>{{ item.title }}</b>{{ item.body }}
        </div>
      </div>
    </section>

    <section class="report-section">
      <div class="section-title">04 · 现实中的你</div>
      <div class="note"><b>现实互动方式</b>{{ result.reality }}</div>
    </section>

    <section class="report-section">
      <div class="section-title">05 · 性格盲点与风险提醒</div>
      <div class="three">
        <div class="note"><b>可能的盲点</b>{{ result.primary.blind }}</div>
        <div class="note"><b>风险提醒</b>{{ result.risk }}</div>
        <div class="note"><b>给你的建议</b>{{ result.primary.advice }}</div>
      </div>
    </section>

    <section class="report-section">
      <div class="section-title">06 · 你的三句人物台词</div>
      <div class="three">
        <div v-for="line in result.lines" :key="line" class="note">“{{ line }}”</div>
      </div>
    </section>

    <div class="share-actions">
      <button class="btn primary" type="button" :disabled="exporting" @click="onExport">
        {{ exporting ? '正在生成…' : exportLabel }}
      </button>
      <button class="btn ghost" type="button" @click="onRestart">重新测试</button>
    </div>
    <p class="micro">本测试用于趣味性自我探索，不构成心理测评或历史评价。</p>
  </section>

  <div v-if="saveModalVisible" class="save-modal" role="dialog" aria-modal="true" aria-labelledby="saveModalTitle" @click.self="closeSaveModal">
    <div class="save-panel">
      <div class="save-panel-head">
        <h2 id="saveModalTitle">{{ saveTitle }}</h2>
        <button class="save-close" type="button" aria-label="关闭" @click="closeSaveModal">×</button>
      </div>
      <p class="save-tip">{{ saveTip }}</p>
      <img class="save-preview" :src="previewSrc" alt="如果生在古代你是哪位名人 · 完整结果图" />
      <div class="save-actions">
        <a class="btn primary" :href="downloadUrl" :download="downloadName" @click="onDownloadClick">再次下载 PNG</a>
        <button class="btn ghost" type="button" @click="onShare">分享给好友</button>
      </div>
    </div>
  </div>
</template>
