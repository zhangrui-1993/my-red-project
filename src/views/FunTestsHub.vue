<script setup lang="ts">
import { Card, Tag, Button, Typography, ConfigProvider } from 'ant-design-vue'
import { config as lovebrain } from './lovebrain/data'
import { config as workplace } from './workplace/data'
import { config as socialbattery } from './socialbattery/data'
import { config as innerfriction } from './innerfriction/data'
import { config as yearkeyword } from './yearkeyword/data'
import type { ProductConfig } from '@/types/funtest'

const { Title, Paragraph } = Typography
const products: ProductConfig[] = [lovebrain, workplace, socialbattery, innerfriction, yearkeyword]

const antdTheme = {
  token: {
    colorPrimary: '#8A7BC4',
    colorText: '#3A3348',
    borderRadius: 14,
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
  },
}
</script>

<template>
  <ConfigProvider :theme="antdTheme">
    <div class="hub-page">
      <main class="hub-wrap">
        <header class="hub-head">
          <div class="hub-brand"><i></i>趣味测试研究所</div>
          <Title :level="1" class="hub-title">5 款引流款 · 上架素材</Title>
          <Paragraph class="hub-lead">不定义你，只陪你笑一笑。选一款查看它的标题、钩子、档位与情绪板。</Paragraph>
        </header>

        <Card
          v-for="(p, i) in products"
          :key="p.id"
          class="hub-card"
          :bordered="false"
          :style="{ '--hub-main': p.theme.main, '--hub-deep': p.theme.deep, '--hub-soft': p.theme.soft }"
        >
          <div class="hub-card-body">
            <div class="hub-index">{{ String(i + 1).padStart(2, '0') }}</div>
            <div class="hub-info">
              <div class="hub-name">{{ p.name }}</div>
              <div class="hub-cover">{{ p.coverText }}</div>
              <div class="hub-tags">
                <Tag v-for="topic in p.topics.slice(0, 3)" :key="topic" class="hub-tag">{{ topic }}</Tag>
              </div>
            </div>
            <router-link :to="{ name: p.id }">
              <Button type="primary">查看</Button>
            </router-link>
          </div>
        </Card>

        <footer class="hub-foot">娱乐向趣味测试，结果仅供参考，不构成心理诊断或医疗建议。</footer>
      </main>
    </div>
  </ConfigProvider>
</template>

<style scoped>
.hub-page {
  min-height: 100vh;
  padding: 28px 16px 48px;
  background: linear-gradient(160deg, #fffbf5, #f6f1fb);
  font-family: var(--ft-font);
}
.hub-wrap {
  max-width: 560px;
  margin: 0 auto;
}
.hub-head {
  margin-bottom: 28px;
  text-align: center;
}
.hub-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--ft-brand-deep);
  font-size: 13px;
  font-weight: 700;
}
.hub-brand i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--ft-brand);
  box-shadow: 0 0 0 4px var(--ft-brand-soft);
}
.hub-title {
  margin: 16px 0 8px !important;
  font-size: 26px !important;
  font-weight: 800 !important;
}
.hub-lead {
  color: var(--ft-ink-soft);
  font-size: 14px;
  line-height: 1.8;
}
.hub-card {
  margin-bottom: 14px;
  border-radius: var(--ft-radius-lg) !important;
  box-shadow: var(--ft-shadow);
  border-left: 4px solid var(--hub-main) !important;
}
.hub-card-body {
  display: flex;
  align-items: center;
  gap: 14px;
}
.hub-index {
  flex: 0 0 auto;
  color: var(--hub-main);
  font-size: 26px;
  font-weight: 800;
}
.hub-info {
  flex: 1;
  min-width: 0;
}
.hub-name {
  color: var(--hub-deep);
  font-size: 16px;
  font-weight: 800;
}
.hub-cover {
  margin: 2px 0 8px;
  color: var(--ft-ink);
  font-size: 13px;
}
.hub-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.hub-tag {
  margin: 0 !important;
  padding: 2px 8px !important;
  border-radius: var(--ft-radius-pill) !important;
  background: var(--hub-soft) !important;
  color: var(--hub-deep) !important;
  font-size: 11px;
}
.hub-foot {
  margin-top: 26px;
  color: var(--ft-muted);
  font-size: 11px;
  text-align: center;
  line-height: 1.7;
}
</style>
