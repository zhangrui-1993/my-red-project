<script setup lang="ts">
import ProductShowcase from '@/components/ProductShowcase.vue'
import { config } from './data'
</script>

<template>
  <ProductShowcase :config="config" />
</template>
