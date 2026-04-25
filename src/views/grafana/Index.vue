<template>
  <div class="grafana-page">
    <div class="page-header">
      <div class="page-header-text">
        <h2 class="page-title">Grafana 监控</h2>
        <p class="page-desc">实时监控线程池运行指标和性能</p>
      </div>
    </div>

    <el-card shadow="never" class="main-card">
      <div class="grafana-placeholder">
        <div class="placeholder-icon">
          <el-icon :size="64"><DataAnalysis /></el-icon>
        </div>
        <h3 class="placeholder-title">Grafana 监控面板</h3>
        <p class="placeholder-desc">
          此处将嵌入 Grafana 仪表盘，实时展示线程池的运行状态、
          队列积压情况、拒绝次数等核心指标。
        </p>
        <el-button type="primary" @click="openGrafana" class="open-btn">
          <el-icon><Link /></el-icon>
          打开 Grafana 仪表盘
        </el-button>
      </div>
    </el-card>

    <!-- Mock Dashboard Preview -->
    <el-row :gutter="20" class="metrics-row">
      <el-col :span="8" v-for="metric in metrics" :key="metric.title">
        <el-card shadow="never" class="metric-card">
          <div class="metric-header">
            <span class="metric-title">{{ metric.title }}</span>
            <el-tag :type="metric.status" size="small" effect="plain">{{ metric.statusText }}</el-tag>
          </div>
          <div class="metric-chart">
            <div class="mini-chart">
              <div
                v-for="(val, i) in metric.data"
                :key="i"
                class="chart-bar"
                :style="{ height: val + '%', background: metric.color }"
              ></div>
            </div>
          </div>
          <div class="metric-footer">
            <span class="metric-value">{{ metric.current }}</span>
            <span class="metric-label">{{ metric.unit }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { grafanaApi } from '@/api'

const grafanaUrl = ref('')

onMounted(async () => {
  try {
    grafanaUrl.value = await grafanaApi.getUrl()
  } catch {
    grafanaUrl.value = 'https://grafana.com/d/onethread-dashboard'
  }
})

function openGrafana() {
  window.open(grafanaUrl.value, '_blank')
}

const metrics = [
  {
    title: '活跃线程数',
    status: 'success' as const,
    statusText: '正常',
    color: '#6366f1',
    current: '156',
    unit: '当前活跃',
    data: [30, 45, 60, 40, 55, 70, 65, 50, 75, 60, 45, 55, 80, 65, 50, 45, 60, 55, 70, 60],
  },
  {
    title: '队列使用率',
    status: 'warning' as const,
    statusText: '偏高',
    color: '#f59e0b',
    current: '45%',
    unit: '平均使用率',
    data: [20, 35, 50, 40, 55, 60, 45, 50, 65, 55, 45, 50, 70, 55, 40, 35, 50, 45, 55, 50],
  },
  {
    title: '请求拒绝数',
    status: 'danger' as const,
    statusText: '有拒绝',
    color: '#ef4444',
    current: '12',
    unit: '今日累计',
    data: [0, 0, 2, 1, 3, 5, 2, 1, 4, 3, 1, 0, 2, 3, 5, 4, 2, 1, 3, 2],
  },
]
</script>

<style scoped>
.grafana-page {
  max-width: 1400px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
}

.page-desc {
  font-size: 14px;
  color: var(--text-secondary);
}

.main-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.grafana-placeholder {
  text-align: center;
  padding: 60px 20px;
}

.placeholder-icon {
  width: 100px;
  height: 100px;
  border-radius: 20px;
  background: var(--primary-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: var(--primary-color);
}

.placeholder-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.placeholder-desc {
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 500px;
  margin: 0 auto 24px;
  line-height: 1.6;
}

.open-btn {
  height: 44px;
  padding: 0 28px;
  border-radius: 10px;
  font-size: 15px;
}

.metrics-row {
  margin-bottom: 20px;
}

.metric-card {
  border-radius: 12px;
}

.metric-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.metric-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.metric-chart {
  margin-bottom: 12px;
}

.mini-chart {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 60px;
}

.chart-bar {
  flex: 1;
  border-radius: 2px 2px 0 0;
  transition: height 0.3s ease;
  min-height: 2px;
  opacity: 0.7;
}

.metric-footer {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.metric-label {
  font-size: 13px;
  color: var(--text-tertiary);
}
</style>
