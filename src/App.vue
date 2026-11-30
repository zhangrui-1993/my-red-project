<script setup lang="ts">
import RouteProgress from '@/components/RouteProgress.vue'
</script>

<template>
  <!-- 全局加载进度条：由路由守卫驱动，覆盖所有页面（含后续新增路由） -->
  <RouteProgress />
  <router-view />
</template>
