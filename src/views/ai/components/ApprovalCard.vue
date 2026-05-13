<template>
  <div class="approval-card" :class="[`risk-${data.risk}`, `status-${data.status}`]">
    <!-- Header -->
    <div class="ac-header">
      <div class="ac-header-left">
        <div class="ac-icon" :class="`risk-${data.risk}`">
          <el-icon :size="20"><WarningFilled /></el-icon>
        </div>
        <div class="ac-header-info">
          <h4 class="ac-title">需要审批：{{ data.title }}</h4>
          <span class="ac-service">{{ data.serviceName }} · {{ data.action }}</span>
        </div>
      </div>
      <div class="ac-risk-badge" :class="`risk-${data.risk}`">
        {{ riskLabel }}
      </div>
    </div>

    <!-- Reasoning -->
    <div class="ac-section">
      <div class="ac-section-title">
        <el-icon><ChatDotRound /></el-icon> AI 分析
      </div>
      <p class="ac-reasoning">{{ data.reasoning }}</p>
    </div>

    <!-- Changed Parameters -->
    <div class="ac-section">
      <div class="ac-section-title">
        <el-icon><Setting /></el-icon> 变更参数
      </div>
      <div class="ac-params">
        <div class="ac-param" v-for="p in data.params" :key="p.name">
          <span class="ap-label">{{ p.label }}</span>
          <span class="ap-old">{{ p.oldValue }}{{ p.unit || '' }}</span>
          <el-icon class="ap-arrow"><ArrowRight /></el-icon>
          <span class="ap-new" v-if="editingParam !== p.name">{{ p.newValue }}{{ p.unit || '' }}</span>
          <el-input
            v-else
            v-model="editValues[p.name]"
            size="small"
            class="ap-edit-input"
            @blur="finishEdit(p.name)"
            @keyup.enter="finishEdit(p.name)"
          />
          <el-button
            v-if="data.status === 'pending' && editingParam !== p.name"
            text
            size="small"
            class="ap-edit-btn"
            @click="startEdit(p)"
          >
            <el-icon><Edit /></el-icon>
          </el-button>
        </div>
      </div>
    </div>

    <!-- Risk Tips -->
    <div class="ac-section" v-if="data.riskTips.length > 0">
      <div class="ac-section-title">
        <el-icon><Warning /></el-icon> 风险提示
      </div>
      <ul class="ac-risk-tips">
        <li v-for="(tip, i) in data.riskTips" :key="i">{{ tip }}</li>
      </ul>
    </div>

    <!-- Timer -->
    <div class="ac-timer" v-if="data.status === 'pending'">
      <el-icon><Timer /></el-icon>
      <span>审批超时：</span>
      <span class="timer-countdown" :class="{ urgent: remaining <= 15 }">{{ formatTime(remaining) }}</span>
    </div>

    <!-- Actions -->
    <div class="ac-actions" v-if="data.status === 'pending'">
      <el-button
        type="danger"
        plain
        :icon="Close"
        :disabled="actionLoading"
        @click="$emit('reject')"
      >
        拒绝
      </el-button>
      <el-button
        type="warning"
        plain
        :icon="Edit"
        :disabled="actionLoading"
        @click="$emit('modify')"
      >
        修改后批准
      </el-button>
      <el-button
        type="primary"
        :icon="Check"
        :loading="actionLoading"
        @click="$emit('approve')"
      >
        批准
      </el-button>
    </div>

    <!-- Result status -->
    <div class="ac-result" v-if="data.status !== 'pending'">
      <el-icon v-if="data.status === 'approved'" color="#10b981"><CircleCheck /></el-icon>
      <el-icon v-else-if="data.status === 'rejected'" color="#ef4444"><CircleClose /></el-icon>
      <el-icon v-else-if="data.status === 'timeout'" color="#f59e0b"><Clock /></el-icon>
      <el-icon v-else color="#f59e0b"><EditPen /></el-icon>
      <span>{{ resultLabel }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { WarningFilled, ChatDotRound, Setting, Warning, Timer, Close, Edit, Check, ArrowRight, CircleCheck, CircleClose, Clock, EditPen } from '@element-plus/icons-vue'
import type { ApprovalData, ApprovalParam } from '../types'

const props = defineProps<{
  data: ApprovalData
  actionLoading: boolean
}>()

const emit = defineEmits<{
  approve: []
  reject: []
  modify: []
}>()

const remaining = ref(Math.max(0, Math.floor((props.data.timeoutAt - Date.now()) / 1000)))
const editingParam = ref<string | null>(null)
const editValues = ref<Record<string, any>>({})

let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  if (props.data.status === 'pending') {
    timer = setInterval(() => {
      remaining.value = Math.max(0, Math.floor((props.data.timeoutAt - Date.now()) / 1000))
    }, 1000)
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const riskLabel = computed(() => {
  const map = { low: '低风险', medium: '中风险', high: '高风险' }
  return map[props.data.risk]
})

const resultLabel = computed(() => {
  const map: Record<string, string> = { approved: '已批准', rejected: '已拒绝', timeout: '已超时', modified: '已修改后批准' }
  return map[props.data.status] || ''
})

function startEdit(p: ApprovalParam) {
  editingParam.value = p.name
  editValues.value[p.name] = p.newValue
}

function finishEdit(name: string) {
  editingParam.value = null
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.approval-card {
  border: 1.5px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  background: var(--bg-white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: var(--transition-smooth);
}

.approval-card:hover {
  box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.08);
}

.approval-card.status-approved {
  border-color: rgba(16, 185, 129, 0.3);
}

.approval-card.status-rejected {
  border-color: rgba(239, 68, 68, 0.3);
}

.approval-card.status-timeout {
  border-color: rgba(245, 158, 11, 0.3);
}

.approval-card.risk-high {
  border-color: rgba(239, 68, 68, 0.25);
}

.approval-card.risk-medium {
  border-color: rgba(245, 158, 11, 0.25);
}

/* Header */
.ac-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid var(--border-light);
  background: linear-gradient(135deg, var(--bg-color) 0%, var(--bg-white) 100%);
}

.ac-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ac-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-smooth);
}

.ac-icon.risk-low { background: rgba(16, 185, 129, 0.1); color: #16a34a; }
.ac-icon.risk-medium { background: rgba(217, 119, 6, 0.1); color: #d97706; }
.ac-icon.risk-high { background: rgba(220, 38, 38, 0.1); color: #dc2626; }

.ac-header-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ac-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.ac-service {
  font-size: 11px;
  color: var(--text-tertiary);
  font-weight: 500;
}

.ac-risk-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  white-space: nowrap;
  letter-spacing: 0.02em;
}

.ac-risk-badge.risk-low { background: rgba(16, 185, 129, 0.1); color: #16a34a; }
.ac-risk-badge.risk-medium { background: rgba(217, 119, 6, 0.1); color: #d97706; }
.ac-risk-badge.risk-high { background: rgba(220, 38, 38, 0.1); color: #dc2626; }

/* Sections */
.ac-section {
  padding: 14px 18px;
  border-bottom: 1px solid var(--border-light);
}

.ac-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 10px;
  letter-spacing: 0.02em;
}

.ac-reasoning {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.7;
  margin: 0;
}

/* Params */
.ac-params {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ac-param {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  padding: 8px 12px;
  background: var(--bg-color);
  border-radius: 8px;
  border: 1px solid var(--border-light);
  transition: var(--transition-fast);
}

.ac-param:hover {
  border-color: var(--border-color);
}

.ap-label {
  width: 100px;
  color: var(--text-secondary);
  flex-shrink: 0;
  font-weight: 500;
}

.ap-old {
  color: #dc2626;
  text-decoration: line-through;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 12px;
}

.ap-arrow {
  color: var(--text-tertiary);
  font-size: 12px;
}

.ap-new {
  color: #16a34a;
  font-weight: 600;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 12px;
}

.ap-edit-input {
  width: 120px;
}

.ap-edit-btn {
  color: var(--text-tertiary);
  margin-left: auto;
  transition: var(--transition-fast);
}

.ap-edit-btn:hover {
  color: var(--primary-color);
}

/* Risk Tips */
.ac-risk-tips {
  margin: 0;
  padding-left: 18px;
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.9;
}

/* Timer */
.ac-timer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  font-size: 12px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-light);
  font-weight: 500;
}

.timer-countdown {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-weight: 600;
  color: var(--text-primary);
  font-size: 13px;
}

.timer-countdown.urgent {
  color: #dc2626;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Actions */
.ac-actions {
  display: flex;
  gap: 10px;
  padding: 14px 18px;
  justify-content: flex-end;
  background: linear-gradient(180deg, var(--bg-color) 0%, var(--bg-white) 100%);
}

.ac-actions .el-button {
  border-radius: 10px;
  font-weight: 500;
  padding: 8px 18px;
}

/* Result */
.ac-result {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px;
  font-size: 13px;
  font-weight: 600;
  background: linear-gradient(180deg, var(--bg-color) 0%, var(--bg-white) 100%);
}

.status-approved .ac-result { color: #16a34a; }
.status-rejected .ac-result { color: #dc2626; }
.status-timeout .ac-result { color: #d97706; }
.status-modified .ac-result { color: #d97706; }
</style>
