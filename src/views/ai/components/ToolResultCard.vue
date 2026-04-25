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
</script>

<style scoped>
.tool-result-card {
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 14px;
  background: var(--bg-white);
  max-width: 560px;
}

.tr-header {
  margin-bottom: 12px;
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
  margin-top: 2px;
}

/* Table */
.tr-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.tr-table th {
  text-align: left;
  padding: 6px 10px;
  background: var(--bg-color);
  color: var(--text-secondary);
  font-weight: 600;
  border-bottom: 1px solid var(--border-color);
}

.tr-table td {
  padding: 6px 10px;
  border-bottom: 1px solid var(--border-light);
  color: var(--text-primary);
}

.tr-table tr.row-success td:last-child { color: #10b981; font-weight: 500; }
.tr-table tr.row-warning td:last-child { color: #f59e0b; font-weight: 500; }
.tr-table tr.row-danger td:last-child { color: #ef4444; font-weight: 500; }
.tr-table tr.row-highlight { background: #fffbeb; }

/* Metrics */
.tr-metrics {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.metric-item {

}

.metric-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.metric-value {
  font-size: 13px;
  font-weight: 700;
  font-family: monospace;
}

.metric-track {
  height: 8px;
  background: var(--bg-color);
  border-radius: 4px;
  overflow: hidden;
}

.metric-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.8s ease;
  min-width: 2px;
}

.metric-footer {
  margin-top: 2px;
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
  padding: 6px 0;
  border-bottom: 1px solid var(--border-light);
}

.comp-header {
  color: var(--text-secondary);
  font-weight: 600;
  border-bottom: 1px solid var(--border-color);
}

.comp-cell {

}

.old-badge {
  background: #fef2f2;
  color: #dc2626;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 11px;
  text-decoration: line-through;
}

.new-badge {
  background: #f0fdf4;
  color: #16a34a;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 11px;
  font-weight: 600;
}

.diff-badge {
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 500;
}

.diff-badge.success { background: #dcfce7; color: #16a34a; }
.diff-badge.warning { background: #fef3c7; color: #d97706; }
.diff-badge.danger { background: #fef2f2; color: #dc2626; }

/* History */
.history-chart {
  padding: 4px 0;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 100px;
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
  background: linear-gradient(180deg, #6366f1, #818cf8);
  border-radius: 3px 3px 0 0;
  transition: height 0.5s ease;
  min-height: 2px;
}

.bar-label {
  font-size: 9px;
  color: var(--text-tertiary);
  margin-top: 4px;
}
</style>
