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
    <div class="tc-params" v-if="hasParams">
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

const hasParams = computed(() => {
  const p = props.data.params
  return p && Object.keys(p).length > 0
})
</script>

<style scoped>
.tool-call-card {
  border: 1px solid var(--border-color);
  border-radius: 14px;
  overflow: hidden;
  background: var(--bg-white);
  transition: var(--transition-smooth);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
}

.tool-call-card:hover {
  box-shadow: 0 4px 16px -4px rgba(0, 0, 0, 0.08);
}

.tool-call-card.status-completed {
  border-color: rgba(16, 185, 129, 0.2);
  background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
}

.tool-call-card.status-failed {
  border-color: rgba(239, 68, 68, 0.2);
  background: linear-gradient(135deg, #fef2f2 0%, #ffffff 100%);
}

.tool-call-card.status-running {
  border-color: rgba(99, 102, 241, 0.2);
  background: linear-gradient(135deg, #f8faff 0%, #ffffff 100%);
}

.tc-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
}

.tc-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: var(--transition-smooth);
}

.tc-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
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

.tc-status.running { color: var(--primary-color); }
.tc-status.completed { color: #10b981; }
.tc-status.failed { color: #ef4444; }
.tc-status.pending { color: var(--text-tertiary); }

.tc-time {
  font-size: 11px;
  color: var(--text-tertiary);
  font-family: 'SF Mono', 'Fira Code', monospace;
  background: var(--bg-color);
  padding: 3px 10px;
  border-radius: 6px;
}

.tc-params {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 16px 12px;
}

.param-item {
  display: flex;
  gap: 4px;
  font-size: 11px;
  background: var(--bg-color);
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-light);
}

.param-key {
  color: var(--text-tertiary);
}

.param-val {
  color: var(--text-primary);
  font-weight: 500;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.tc-progress {
  height: 2px;
  background: var(--border-light);
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  width: 30%;
  background: var(--gradient-primary);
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
  padding: 8px 16px 12px;
  font-size: 12px;
  color: #ef4444;
}
</style>
