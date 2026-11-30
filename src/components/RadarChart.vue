<script setup lang="ts">
import { computed } from 'vue'
import type { DimensionPoint } from '@/types'

const props = defineProps<{ dims: DimensionPoint[] }>()

const CX = 230
const CY = 228
const R = 142
const LABEL_R = R + 34
const f = (v: number) => Math.round(v * 10) / 10

const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / props.dims.length
const point = (i: number, r: number): [number, number] => [CX + Math.cos(angle(i)) * r, CY + Math.sin(angle(i)) * r]
const toPoints = (list: [number, number][]) => list.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')

const rings = computed(() => [0.25, 0.5, 0.75, 1].map((ratio) => toPoints(props.dims.map((_, i) => point(i, R * ratio)))))
const spokes = computed(() => props.dims.map((_, i) => point(i, R)))
const dataPoints = computed(() => toPoints(props.dims.map((d, i) => point(i, (R * d.value) / 100))))
const vertices = computed(() => props.dims.map((d, i) => point(i, (R * d.value) / 100)))
const labels = computed(() =>
  props.dims.map((d, i) => {
    const [lx, ly] = point(i, LABEL_R)
    const a = angle(i)
    const cos = Math.cos(a)
    const sin = Math.sin(a)
    const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end'
    const nameY = ly + (sin < -0.5 ? -6 : sin > 0.5 ? 16 : 4)
    return { label: d.label, value: d.value, x: f(lx), nameY: f(nameY), anchor }
  }),
)
</script>

<template>
  <div class="radar-wrap">
    <svg class="radar-svg" viewBox="0 0 460 456" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="八维能力雷达图">
      <polygon
        v-for="(ring, index) in rings"
        :key="`ring-${index}`"
        :points="ring"
        :fill="index === rings.length - 1 ? '#FBFAFF' : 'none'"
        stroke="#E2DCF5"
        stroke-width="1.4"
      />
      <line
        v-for="(spoke, index) in spokes"
        :key="`spoke-${index}`"
        :x1="CX"
        :y1="CY"
        :x2="f(spoke[0])"
        :y2="f(spoke[1])"
        stroke="#E2DCF5"
        stroke-width="1.4"
      />
      <polygon :points="dataPoints" fill="rgba(123,104,200,.26)" stroke="#7B68C8" stroke-width="2.6" stroke-linejoin="round" />
      <g v-for="(vertex, index) in vertices" :key="`vertex-${index}`">
        <circle :cx="f(vertex[0])" :cy="f(vertex[1])" r="4.4" fill="#6B5DB8" stroke="#fff" stroke-width="1.8" />
      </g>
      <g v-for="item in labels" :key="`label-${item.label}`">
        <text :x="item.x" :y="item.nameY" :text-anchor="item.anchor" font-size="14" font-weight="700" fill="#655D8F">
          {{ item.label }}
        </text>
        <text :x="item.x" :y="item.nameY + 18" :text-anchor="item.anchor" font-size="13" font-weight="800" fill="#7B68C8">
          {{ item.value }}
        </text>
      </g>
    </svg>
  </div>
</template>
