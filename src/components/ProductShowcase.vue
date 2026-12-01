<script setup lang="ts">
import { computed } from 'vue'
import {
  Card,
  Tag,
  Button,
  Tabs,
  TabPane,
  Progress,
  Divider,
  Typography,
  ConfigProvider,
} from 'ant-design-vue'
import type { ProductConfig } from '@/types/funtest'

const props = defineProps<{
  config: ProductConfig
}>()

const { Title, Text, Paragraph } = Typography

/** antd 主题 token：跟随每款的主色，统一圆角与字体 */
const antdTheme = computed(() => ({
  token: {
    colorPrimary: props.config.theme.main,
    colorText: '#3A3348',
    colorTextSecondary: '#6f6680',
    colorBgContainer: '#ffffff',
    borderRadius: 14,
    borderRadiusLG: 18,
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
  },
  components: {
    Card: { headerBg: 'transparent' },
  },
}))

/** 封面大字拆成「高亮 + 剩余」两段，便于渐变着色 */
const coverParts = computed(() => {
  const { coverText, coverHighlight } = props.config
  const idx = coverText.indexOf(coverHighlight)
  if (idx < 0) return { before: '', highlight: coverText, after: '' }
  return {
    before: coverText.slice(0, idx),
    highlight: coverHighlight,
    after: coverText.slice(idx + coverHighlight.length),
  }
})

const tierTabs = computed(() =>
  props.config.tiers.map((tier) => ({
    key: tier.name,
    label: tier.name,
    tier,
  })),
)
</script>

<template>
  <ConfigProvider :theme="antdTheme">
    <div class="ft-page" :data-theme="config.theme.key">
      <div class="ft-blob ft-blob-a" aria-hidden="true"></div>
      <div class="ft-blob ft-blob-b" aria-hidden="true"></div>

      <main class="ft-wrap">
        <!-- 顶部：系列品牌 + 返回 -->
        <header class="ft-head">
          <router-link to="/" class="ft-brand">
            <i class="ft-brand-dot"></i>
            <span>趣味测试研究所</span>
          </router-link>
          <router-link to="/" class="ft-back">← 返回系列</router-link>
        </header>

        <!-- 封面 -->
        <Card class="ft-hero" :bordered="false">
          <div class="ft-hero-inner">
            <div class="ft-eyebrow">{{ config.eyebrow }}</div>
            <Title :level="1" class="ft-cover">
              {{ coverParts.before }}<em>{{ coverParts.highlight }}</em
              >{{ coverParts.after }}
            </Title>
            <Paragraph class="ft-subtitle">{{ config.subtitle }}</Paragraph>
            <div class="ft-meta">
              <Tag class="ft-meta-tag" color="default">创意库编号 {{ config.no }}</Tag>
              <Tag class="ft-meta-tag" color="default">{{ config.meta }}</Tag>
            </div>
            <Button type="primary" size="large" class="ft-hero-btn" href="#moodboard">
              查看视觉方向 ↓
            </Button>
          </div>
        </Card>

        <!-- 备选标题 -->
        <Card class="ft-card" :bordered="false" title="备选标题">
          <p class="ft-card-sub">挑一条做封面标题</p>
          <Tabs size="small" class="ft-title-tabs">
            <TabPane
              v-for="(title, i) in config.titles"
              :key="title"
              :tab="`标题 ${i + 1}`"
            >
              <div class="ft-title-item">
                <span class="ft-title-no">{{ String(i + 1).padStart(2, '0') }}</span>
                <Text strong class="ft-title-text">{{ title }}</Text>
              </div>
            </TabPane>
          </Tabs>
        </Card>

        <!-- 正文钩子 + 互动钩子 -->
        <Card class="ft-card" :bordered="false">
          <div class="ft-label">正文钩子</div>
          <blockquote class="ft-hook">{{ config.hook }}</blockquote>
          <Divider class="ft-divider" />
          <div class="ft-label">评论区互动钩子</div>
          <div class="ft-comment-hook">{{ config.commentHook }}</div>
        </Card>

        <!-- 结果档位 -->
        <Card class="ft-card" :bordered="false" title="结果档位">
          <Tabs class="ft-tier-tabs">
            <TabPane v-for="tab in tierTabs" :key="tab.key" :tab="tab.key">
              <Paragraph class="ft-tier-desc">{{ tab.tier.desc }}</Paragraph>
              <div class="ft-tier-progress">
                <Text type="secondary" class="ft-tier-progress-label">档位强度</Text>
                <Progress
                  :percent="tab.tier.intensity"
                  :stroke-color="config.theme.grad"
                  :show-info="false"
                  :stroke-width="12"
                />
                <Text strong class="ft-tier-value">{{ tab.tier.intensity }}%</Text>
              </div>
            </TabPane>
          </Tabs>
        </Card>

        <!-- 情绪板 -->
        <Card class="ft-card ft-mood" :bordered="false" id="moodboard" title="情绪板 · Moodboard">
          <Paragraph class="ft-mood-concept">
            <Text strong>视觉概念：</Text>{{ config.theme.concept }}
          </Paragraph>
          <p class="ft-mood-imagery">情绪意象 · {{ config.theme.imagery }}</p>

          <div class="ft-swatches">
            <div
              v-for="swatch in [
                { label: '主色', value: config.theme.main },
                { label: '深阶', value: config.theme.deep },
                { label: '浅底', value: config.theme.soft },
              ]"
              :key="swatch.label"
              class="ft-swatch"
            >
              <span class="ft-swatch-chip" :style="{ background: swatch.value }"></span>
              <span class="ft-swatch-meta">
                <Text strong>{{ swatch.label }}</Text>
                <Text type="secondary" class="ft-swatch-hex">{{ swatch.value }}</Text>
              </span>
            </div>
          </div>
          <div class="ft-gradient-bar" :style="{ background: config.theme.grad }"></div>

          <Divider class="ft-divider" />
          <div class="ft-label">参考图 Prompt（供配图生成）</div>
          <div class="ft-prompt-list">
            <div v-for="(img, i) in config.moodImages" :key="img.scene" class="ft-prompt">
              <span class="ft-prompt-no">{{ String(i + 1).padStart(2, '0') }}</span>
              <div>
                <Text strong class="ft-prompt-scene">{{ img.scene }}</Text>
                <Paragraph class="ft-prompt-text">{{ img.prompt }}</Paragraph>
              </div>
            </div>
          </div>
        </Card>

        <!-- 话题 -->
        <Card class="ft-card" :bordered="false" title="话题标签">
          <div class="ft-topics">
            <Tag v-for="topic in config.topics" :key="topic" class="ft-topic">
              {{ topic }}
            </Tag>
          </div>
        </Card>

        <!-- 转化 + 合规 -->
        <Card class="ft-card ft-convert" :bordered="false">
          <Paragraph class="ft-conversion">{{ config.conversion }}</Paragraph>
          <Button type="primary" size="large" block class="ft-cta">查看完整版 10 款体验包</Button>
          <p class="ft-compliance">娱乐向趣味测试，结果仅供参考，不构成心理诊断或医疗建议。</p>
        </Card>

        <footer class="ft-footer">趣味测试研究所 · 不定义你，只陪你笑一笑</footer>
      </main>
    </div>
  </ConfigProvider>
</template>

<style scoped>
.ft-page {
  position: relative;
  min-height: 100vh;
  padding: 20px 16px 48px;
  overflow-x: hidden;
  color: var(--ft-ink);
  background: linear-gradient(160deg, #fffbf5 0%, #fdf8f2 50%, #f6f1fb 100%);
  font-family: var(--ft-font);
}
.ft-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(64px);
  pointer-events: none;
  opacity: 0.5;
  z-index: 0;
}
.ft-blob-a {
  width: 300px;
  height: 300px;
  top: -110px;
  left: -90px;
  background: var(--ft-theme-soft);
}
.ft-blob-b {
  width: 280px;
  height: 280px;
  bottom: -80px;
  right: -80px;
  background: var(--ft-brand-soft);
}
.ft-wrap {
  position: relative;
  z-index: 1;
  max-width: 520px;
  margin: 0 auto;
}

.ft-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.ft-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--ft-theme-deep);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-decoration: none;
}
.ft-brand-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--ft-theme-grad);
  box-shadow: 0 0 0 4px var(--ft-theme-soft);
}
.ft-back {
  color: var(--ft-muted);
  font-size: 12px;
  text-decoration: none;
}

.ft-hero,
.ft-card {
  margin-bottom: 16px;
  border-radius: var(--ft-radius-lg) !important;
  box-shadow: var(--ft-shadow);
  overflow: hidden;
}
.ft-hero {
  background: var(--ft-paper) !important;
}
.ft-hero::before {
  content: '';
  display: block;
  height: 5px;
  background: var(--ft-theme-grad);
}
.ft-hero-inner {
  padding: 24px 24px 28px;
  text-align: center;
}
.ft-eyebrow {
  display: inline-block;
  padding: 5px 12px;
  border-radius: var(--ft-radius-pill);
  background: var(--ft-theme-soft);
  color: var(--ft-theme-deep);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.16em;
}
.ft-cover {
  margin: 18px 0 10px !important;
  font-size: 28px !important;
  font-weight: 800 !important;
  line-height: 1.4 !important;
}
.ft-cover em {
  font-style: normal;
  background: var(--ft-theme-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.ft-subtitle {
  margin: 0 0 18px !important;
  color: var(--ft-ink-soft);
  font-size: 14px;
}
.ft-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 22px;
}
.ft-meta-tag {
  border-radius: var(--ft-radius-pill) !important;
  background: var(--ft-soft) !important;
  color: var(--ft-ink-soft) !important;
  margin: 0 !important;
}
.ft-hero-btn {
  border-radius: var(--ft-radius) !important;
  font-weight: 700;
}

.ft-label {
  margin-bottom: 10px;
  color: var(--ft-theme-deep);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
}
.ft-card-sub {
  margin: -6px 0 14px;
  color: var(--ft-muted);
  font-size: 12px;
}
.ft-hook {
  margin: 0;
  padding: 16px 18px;
  border-left: 3px solid var(--ft-theme-main);
  border-radius: 0 var(--ft-radius) var(--ft-radius) 0;
  background: var(--ft-theme-soft);
  color: var(--ft-ink);
  font-size: 14px;
  line-height: 1.9;
}
.ft-comment-hook {
  padding: 14px 16px;
  border-radius: var(--ft-radius);
  background: var(--ft-soft);
  color: var(--ft-ink-soft);
  font-size: 13.5px;
  line-height: 1.8;
}
.ft-divider {
  margin: 20px 0 !important;
  border-color: var(--ft-line) !important;
}

.ft-title-tabs :deep(.ant-tabs-nav),
.ft-tier-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 14px !important;
}
.ft-title-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 14px 16px;
  border-radius: var(--ft-radius);
  background: var(--ft-theme-soft);
}
.ft-title-no {
  flex: 0 0 auto;
  color: var(--ft-theme-deep);
  font-size: 20px;
  font-weight: 800;
  line-height: 1.4;
}
.ft-title-text {
  font-size: 15px;
  line-height: 1.7;
}
.ft-tier-desc {
  margin-bottom: 14px !important;
  color: var(--ft-ink-soft);
  font-size: 13.5px;
  line-height: 1.8;
}
.ft-tier-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ft-tier-progress-label {
  flex: 0 0 auto;
  font-size: 12px;
}
.ft-tier-progress :deep(.ant-progress) {
  flex: 1;
  margin: 0;
}
.ft-tier-value {
  flex: 0 0 auto;
  color: var(--ft-theme-deep);
  font-size: 13px;
}

.ft-mood-concept {
  margin-bottom: 4px !important;
  font-size: 14px;
  line-height: 1.8;
}
.ft-mood-imagery {
  margin: 0 0 18px;
  color: var(--ft-muted);
  font-size: 12.5px;
}
.ft-swatches {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.ft-swatch {
  padding: 12px 10px;
  border: 1px solid var(--ft-line);
  border-radius: var(--ft-radius);
  background: var(--ft-paper);
  text-align: center;
}
.ft-swatch-chip {
  display: block;
  width: 100%;
  height: 34px;
  margin-bottom: 10px;
  border-radius: var(--ft-radius-sm);
}
.ft-swatch-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
}
.ft-swatch-hex {
  font-size: 10px;
}
.ft-gradient-bar {
  height: 18px;
  margin-top: 12px;
  border-radius: var(--ft-radius-pill);
}
.ft-prompt-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ft-prompt {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.ft-prompt-no {
  flex: 0 0 auto;
  color: var(--ft-theme-main);
  font-size: 14px;
  font-weight: 800;
}
.ft-prompt-scene {
  font-size: 13px;
}
.ft-prompt-text {
  margin: 4px 0 0 !important;
  color: var(--ft-muted);
  font-size: 11.5px;
  line-height: 1.7;
}

.ft-topics {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ft-topic {
  margin: 0 !important;
  padding: 4px 12px !important;
  border-radius: var(--ft-radius-pill) !important;
  background: var(--ft-theme-soft) !important;
  color: var(--ft-theme-deep) !important;
  font-size: 12.5px;
  font-weight: 600;
}
.ft-convert {
  text-align: center;
}
.ft-conversion {
  margin-bottom: 16px !important;
  color: var(--ft-ink);
  font-size: 14px;
  font-weight: 600;
}
.ft-cta {
  border-radius: var(--ft-radius) !important;
  font-weight: 700;
}
.ft-compliance {
  margin: 14px 0 0;
  color: var(--ft-muted);
  font-size: 11px;
  line-height: 1.7;
}
.ft-footer {
  margin-top: 26px;
  color: var(--ft-muted);
  font-size: 11px;
  text-align: center;
}

@media (max-width: 380px) {
  .ft-cover {
    font-size: 24px !important;
  }
  .ft-swatches {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
