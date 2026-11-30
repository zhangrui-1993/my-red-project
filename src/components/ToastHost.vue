<script setup lang="ts">
import { toastState } from '@/composables/useToast'
</script>

<template>
  <div class="toast" :class="{ show: toastState.visible }" aria-live="polite">{{ toastState.message }}</div>
</template>
