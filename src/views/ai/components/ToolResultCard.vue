<template>
  <div class="tool-result-card">
    <div class="tr-header">
      <h4 class="tr-title">{{ data.title }}</h4>
      <span class="tr-desc" v-if="data.description">{{ data.description }}</span>
    </div>

    <!-- Table result -->
    <div class="tr-table" v-if="data.type === 'table' && data.table">
      <table>
        <thead>
          <tr>
            <th v-for="h in data.table.headers" :key="h">{{ h }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, i) in data.table.rows"
            :key="i"
            :class="{
              'row-highlight': row.highlight,
              [`row-${row.status}`]: row.status,
            }"
          >
            <td v-for="(cell, j) in row.cells" :key="j">{{ cell }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Metric result -->
    <div class="tr-metrics" v-if="data.type === 'metric' && data.metrics">
      <div
        class="metric-item"
        v-for="m in data.metrics"
        :key="m.label"
      >
        <div class="metric-header">
          <span class="metric-label">{{ m.label }}</span>
          <span class="metric-value" :style="{ color: m.color }">
            {{ m.value }}{{ m.unit }}
          </span>
        </div>
        <div class="metric-track">
          <div
            class="metric-fill"
            :style="{ width: (m.value / m.max * 100) + '%', background: m.color }"
          >
          </div>
        </div>
        <div class="metric-footer">
          <span class="metric-status" :class="m.status">{{ statusLabel(m.status) }}</span>
        </div>
      </div>
    </div>

    <!-- Comparison result -->
    <div class="tr-comparison" v-if="data.type === 'comparison' && data.comparisons">
      <div class="comparison-table">
        <div class="comp-header">
          <span class="comp-cell comp-label">参数</span>
          <span class="comp-cell comp-old">调整前</span>
          <span class="comp-cell comp-new">调整后</span>
          <span class="comp-cell comp-diff">变化</span>
        </div>
        <div
          class="comp-row"
          v-for="c in data.comparisons"
          :key="c.label"
        >
          <span class="comp-cell comp-label">{{ c.label }}</span>
          <span class="comp-cell comp-old">
            <span class="old-badge">{{ c.oldValue }}</span>
          </span>
          <span class="comp-cell comp-new">
            <span class="new-badge" :class="c.status">{{ c.newValue }}</span>
          </span>
          <span class="comp-cell comp-diff">
            <span class="diff-badge" :class="c.status">{{ c.diff }}</span>
          </span>
        </div>
      </div>
    </div>

    <!-- History result -->
    <div class="tr-history" v-if="data.type === 'history' && data.history">
      <div class="history-chart">
        <div class="chart-bars">
          <div
            v-for="(point, i) in data.history"
            :key="i"
            class="bar-wrap"
            :title="`${point.time}: ${point.value}次`"
          >
            <div
              class="history-bar"
              :style="{ height: barHeight(point.value) + '%' }"
            ></div>
            <span class="bar-label">{{ point.time }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Trend summary result -->
    <div class="tr-summary" v-if="data.type === 'summary' && data.summary">
      <div class="summary-grid">
        <div class="summary-item">
          <span class="summary-label">数据点数</span>
          <span class="summary-value">{{ data.summary.recordCount }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">活跃线程</span>
          <span class="summary-value">{{ data.summary.avgActiveCount }} <span class="summary-sub">/ 峰值 {{ data.summary.maxActiveCount }}</span></span>
        </div>
        <div class="summary-item">
          <span class="summary-label">线程数</span>
          <span class="summary-value">{{ data.summary.avgPoolSize }} <span class="summary-sub">/ 峰值 {{ data.summary.maxPoolSize }}</span></span>
        </div>
        <div class="summary-item">
          <span class="summary-label">队列使用率</span>
          <span class="summary-value" :class="queueUsageClass(data.summary.avgQueueUsagePercent)">{{ data.summary.avgQueueUsagePercent }}% <span class="summary-sub">/ 峰值 {{ data.summary.maxQueueUsagePercent }}%</span></span>
        </div>
        <div class="summary-item">
          <span class="summary-label">总拒绝次数</span>
          <span class="summary-value" :class="{ 'text-danger': data.summary.totalRejectCount > 0 }">{{ data.summary.totalRejectCount }}</span>
        </div>
      </div>
    </div>

    <!-- Config update result (update_thread_pool_config) -->
    <div class="tr-config-update" v-if="data.type === 'configUpdate'">
      <!-- Comparison table (reuse comparison layout) -->
      <div class="comparison-table" v-if="data.comparisons && data.comparisons.length > 0">
        <div class="comp-header">
          <span class="comp-cell comp-label">参数</span>
          <span class="comp-cell comp-old">修改前</span>
          <span class="comp-cell comp-new">修改后</span>
          <span class="comp-cell comp-diff">变化</span>
        </div>
        <div
          class="comp-row"
          v-for="c in data.comparisons"
          :key="c.label"
        >
          <span class="comp-cell comp-label">{{ c.label }}</span>
          <span class="comp-cell comp-old">
            <span class="old-badge">{{ c.oldValue }}</span>
          </span>
          <span class="comp-cell comp-new">
            <span class="new-badge" :class="c.status">{{ c.newValue }}</span>
          </span>
          <span class="comp-cell comp-diff">
            <span class="diff-badge" :class="c.status">{{ c.diff }}</span>
          </span>
        </div>
      </div>
      <!-- Config info banner -->
      <div class="config-info" v-if="data.configUpdate">
        <div class="config-info-row">
          <span class="config-info-label">配置文件</span>
          <span class="config-info-value monospace">{{ data.configUpdate.dataId }}</span>
        </div>
        <div class="config-info-row">
          <span class="config-info-label">分组</span>
          <span class="config-info-value monospace">{{ data.configUpdate.group }}</span>
        </div>
        <div class="config-info-row">
          <span class="config-info-label">影响实例数</span>
          <span class="config-info-value highlight">{{ data.configUpdate.affectedInstanceCount }} 个实例</span>
        </div>
        <div class="config-warning">
          此修改通过 Nacos 配置中心持久化，将影响所有使用该配置的实例
        </div>
      </div>
    </div>

    <!-- Task list result -->
    <div class="tr-task-list" v-if="data.type === 'taskList' && data.taskList && data.taskList.length > 0">
      <div class="task-item" v-for="task in data.taskList" :key="task.taskId">
        <div class="task-main">
          <span class="task-name">{{ task.taskName }}</span>
          <span class="task-status" :class="'status-' + task.status.toLowerCase()">{{ statusText(task.status) }}</span>
        </div>
        <div class="task-detail">
          <span class="task-pool">线程池: {{ task.threadPoolId }}</span>
          <span class="task-cron">Cron: {{ task.cronExpression }}</span>
          <span class="task-action">策略: {{ task.action }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ToolResultData } from '../types'

defineProps<{
  data: ToolResultData
}>()

function statusLabel(s: string) {
  const map: Record<string, string> = { success: '健康', warning: '需关注', danger: '异常' }
  return map[s] || s
}

function barHeight(value: number): number {
  const maxVal = 15
  return Math.min((value / maxVal) * 100, 100)
}

function queueUsageClass(percent: number): string {
  if (percent >= 80) return 'text-danger'
  if (percent >= 50) return 'text-warning'
  return 'text-success'
}

function statusText(status: string): string {
  const map: Record<string, string> = {
    enabled: '运行中', disabled: '已禁用', running: '执行中',
    failed: '失败', paused: '已暂停'
  }
  return map[status.toLowerCase()] || status
}
</script>

<style scoped>
.tool-result-card {
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 16px;
  background: var(--bg-white);
  max-width: 560px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  transition: var(--transition-smooth);
}

.tool-result-card:hover {
  box-shadow: 0 4px 16px -4px rgba(0, 0, 0, 0.06);
}

.tr-header {
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
}

.tr-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.tr-desc {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 3px;
  display: block;
}

/* Table */
.tr-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.tr-table th {
  text-align: left;
  padding: 8px 12px;
  background: var(--bg-color);
  color: var(--text-secondary);
  font-weight: 600;
  border-bottom: 2px solid var(--border-color);
}

.tr-table td {
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-light);
  color: var(--text-primary);
}

.tr-table tr.row-success td:last-child { color: #10b981; font-weight: 500; }
.tr-table tr.row-warning td:last-child { color: #f59e0b; font-weight: 500; }
.tr-table tr.row-danger td:last-child { color: #ef4444; font-weight: 500; }
.tr-table tr.row-highlight { background: rgba(245, 158, 11, 0.05); }

/* Metrics */
.tr-metrics {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.metric-label {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

.metric-value {
  font-size: 13px;
  font-weight: 700;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.metric-track {
  height: 8px;
  background: var(--bg-color);
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--border-light);
}

.metric-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.8s ease;
  min-width: 2px;
}

.metric-footer {
  margin-top: 3px;
}

.metric-status {
  font-size: 11px;
  font-weight: 500;
}

.metric-status.success { color: #10b981; }
.metric-status.warning { color: #f59e0b; }
.metric-status.danger { color: #ef4444; }

/* Comparison */
.comparison-table {
  font-size: 12px;
}

.comp-header, .comp-row {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr 0.8fr 0.6fr;
  gap: 8px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-light);
}

.comp-header {
  color: var(--text-secondary);
  font-weight: 600;
  border-bottom: 2px solid var(--border-color);
}

.old-badge {
  background: rgba(220, 38, 38, 0.06);
  color: #dc2626;
  padding: 3px 10px;
  border-radius: 6px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 11px;
  text-decoration: line-through;
  display: inline-block;
}

.new-badge {
  background: rgba(22, 163, 74, 0.06);
  color: #16a34a;
  padding: 3px 10px;
  border-radius: 6px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 600;
  display: inline-block;
}

.diff-badge {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  display: inline-block;
}

.diff-badge.success { background: rgba(22, 163, 74, 0.08); color: #16a34a; }
.diff-badge.warning { background: rgba(217, 119, 6, 0.08); color: #d97706; }
.diff-badge.danger { background: rgba(220, 38, 38, 0.08); color: #dc2626; }

/* History */
.history-chart {
  padding: 8px 0;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 110px;
}

.bar-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
}

.history-bar {
  width: 100%;
  max-width: 28px;
  background: var(--gradient-primary);
  border-radius: 4px 4px 0 0;
  transition: height 0.5s ease;
  min-height: 2px;
  opacity: 0.85;
}

.history-bar:hover {
  opacity: 1;
}

.bar-label {
  font-size: 9px;
  color: var(--text-tertiary);
  margin-top: 6px;
}

/* Summary */
.tr-summary {
  padding: 4px 0;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 11px;
  color: var(--text-tertiary);
  font-weight: 500;
}

.summary-value {
  font-size: 14px;
  font-weight: 700;
  font-family: 'SF Mono', 'Fira Code', monospace;
  color: var(--text-primary);
}

.summary-sub {
  font-size: 11px;
  font-weight: 400;
  color: var(--text-tertiary);
}

.text-success { color: #10b981; }
.text-warning { color: #f59e0b; }
.text-danger { color: #ef4444; }

/* Config update */
.tr-config-update {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.config-info {
  background: var(--bg-color);
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-info-label {
  font-size: 12px;
  color: var(--text-tertiary);
  font-weight: 500;
}

.config-info-value {
  font-size: 12px;
  color: var(--text-primary);
  font-weight: 600;
}

.config-info-value.monospace {
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.config-info-value.highlight {
  color: #e11d48;
}

.config-warning {
  margin-top: 6px;
  padding: 8px 12px;
  background: rgba(245, 158, 11, 0.06);
  border: 1px solid rgba(245, 158, 11, 0.15);
  border-radius: 8px;
  font-size: 11px;
  color: #b45309;
  line-height: 1.5;
}

/* Task list */
.tr-task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-item {
  padding: 10px 12px;
  border: 1px solid var(--border-light);
  border-radius: 10px;
  background: var(--bg-color);
}

.task-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.task-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.task-status {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
}

.task-status.status-enabled, .task-status.status-running {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.task-status.status-paused, .task-status.status-disabled {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.task-status.status-failed {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.task-detail {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: var(--text-tertiary);
}

.task-pool, .task-cron, .task-action {
  font-family: 'SF Mono', 'Fira Code', monospace;
}
</style>
