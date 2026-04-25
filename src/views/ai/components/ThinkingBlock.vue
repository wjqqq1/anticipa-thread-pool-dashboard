<template>
  <div class="thinking-block">
    <div class="thinking-dots">
      <span class="dot" v-for="i in 3" :key="i"></span>
    </div>
    <div class="thinking-text">
      <span class="step-badge">步骤 {{ data.step }}</span>
      <span class="step-content">{{ data.content }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ThinkingData } from '../types'

defineProps<{
  data: ThinkingData
}>()
</script>

<style scoped>
.thinking-block {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--bg-color);
  border-radius: 10px;
  border: 1px solid var(--border-color);
  max-width: 500px;
}

.thinking-dots {
  display: flex;
  gap: 4px;
  padding: 4px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-color);
  animation: thinkingBounce 1.2s ease-in-out infinite;
}

.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }

@keyframes thinkingBounce {
  0%, 80%, 100% { transform: scale(0.5); opacity: 0.3; }
  40% { transform: scale(1); opacity: 1; }
}

.thinking-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-badge {
  font-size: 11px;
  font-weight: 600;
  color: white;
  background: var(--primary-color);
  padding: 1px 7px;
  border-radius: 4px;
  white-space: nowrap;
}

.step-content {
  font-size: 13px;
  color: var(--text-secondary);
}
</style>
