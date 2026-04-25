<template>
  <div class="tool-call-card" :class="[statusClass]">
    <div class="tc-header">
      <div class="tc-icon" :style="{ background: data.color + '20', color: data.color }">
        <el-icon :size="18"><component :is="iconComp" /></el-icon>
      </div>
      <div class="tc-info">
        <span class="tc-name">{{ data.label }}</span>
        <span class="tc-status" :class="data.status">{{ statusText }}</span>
      </div>
      <div class="tc-time" v-if="data.endTime">
        {{ ((data.endTime - data.startTime) / 1000).toFixed(1) }}s
      </div>
    </div>
    <div class="tc-params">
      <div class="param-item" v-for="(v, k) in data.params" :key="k">
        <span class="param-key">{{ k }}</span>
        <span class="param-val">{{ v }}</span>
      </div>
    </div>
    <div class="tc-progress" v-if="data.status === 'running'">
      <div class="progress-bar"></div>
    </div>
    <div class="tc-error" v-if="data.status === 'failed' && data.errorMessage">
      <el-icon><WarningFilled /></el-icon>
      <span>{{ data.errorMessage }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef, markRaw } from 'vue'
import * as icons from '@element-plus/icons-vue'
import type { ToolCallData } from '../types'

const props = defineProps<{
  data: ToolCallData
}>()

const iconComp = computed(() => {
  const name = props.data.icon as keyof typeof icons
  return (icons[name] || icons.Tools) as any
})

const statusClass = computed(() => `status-${props.data.status}`)

const statusText = computed(() => {
  const map = { pending: '等待中', running: '执行中...', completed: '已完成', failed: '失败' }
  return map[props.data.status]
})
</script>

<style scoped>
.tool-call-card {
  border: 1px solid var(--border-color);
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-white);
  transition: all 0.3s;
  max-width: 480px;
}

.tool-call-card.status-completed {
  border-color: #d1fae5;
  background: #f0fdf4;
}

.tool-call-card.status-failed {
  border-color: #fecaca;
  background: #fef2f2;
}

.tool-call-card.status-running {
  border-color: #dbeafe;
  background: #f8fafc;
}

.tc-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
}

.tc-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tc-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.tc-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.tc-status {
  font-size: 11px;
  font-weight: 500;
}

.tc-status.running { color: #3b82f6; }
.tc-status.completed { color: #10b981; }
.tc-status.failed { color: #ef4444; }
.tc-status.pending { color: var(--text-tertiary); }

.tc-time {
  font-size: 11px;
  color: var(--text-tertiary);
  font-family: monospace;
  background: var(--bg-color);
  padding: 2px 8px;
  border-radius: 4px;
}

.tc-params {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 0 14px 10px;
}

.param-item {
  display: flex;
  gap: 4px;
  font-size: 11px;
  background: var(--bg-color);
  padding: 2px 8px;
  border-radius: 4px;
}

.param-key {
  color: var(--text-tertiary);
}

.param-val {
  color: var(--text-primary);
  font-weight: 500;
  font-family: monospace;
}

.tc-progress {
  height: 2px;
  background: #e5e7eb;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  width: 30%;
  background: linear-gradient(90deg, #6366f1, #818cf8);
  border-radius: 1px;
  animation: progressSlide 1.5s ease-in-out infinite;
}

@keyframes progressSlide {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(400%); }
}

.tc-error {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px 10px;
  font-size: 12px;
  color: #ef4444;
}
</style>
