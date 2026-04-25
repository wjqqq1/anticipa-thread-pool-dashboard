<template>
  <div class="dashboard">
    <div class="page-header">
      <div class="page-header-text">
        <h2 class="page-title">概览</h2>
        <p class="page-desc">系统整体运行状态一览</p>
      </div>
    </div>

    <!-- Stats Cards -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="stat in stats" :key="stat.label">
        <el-card shadow="never" class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <p class="stat-label">{{ stat.label }}</p>
              <p class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</p>
            </div>
            <div class="stat-icon" :style="{ background: stat.bg }">
              <el-icon :size="24" :color="stat.color"><component :is="stat.icon" /></el-icon>
            </div>
          </div>
          <div class="stat-footer">
            <span>{{ stat.change }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts Row -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="16">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">服务线程池分布</span>
            </div>
          </template>
          <div class="chart-area">
            <div class="bar-chart">
              <div
                v-for="(item, index) in serviceChartData"
                :key="index"
                class="bar-item"
              >
                <div class="bar-label">{{ item.name }}</div>
                <div class="bar-track">
                  <div
                    class="bar-fill"
                    :style="{ width: item.percent + '%', background: item.color }"
                  >
                    <span class="bar-value" v-if="item.percent > 15">{{ item.value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">告警概览</span>
            </div>
          </template>
          <div class="alerts-list">
            <div v-for="alert in alerts" :key="alert.title" class="alert-item">
              <div class="alert-dot" :style="{ background: alert.color }"></div>
              <div class="alert-info">
                <span class="alert-title">{{ alert.title }}</span>
                <span class="alert-desc">{{ alert.desc }}</span>
              </div>
              <el-tag :type="alert.type as any" size="small" effect="plain">{{ alert.level }}</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recent Services -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">最近更新的服务</span>
          <el-button text type="primary" @click="router.push('/services')">查看全部</el-button>
        </div>
      </template>
      <el-table :data="recentServices || []" stripe style="width: 100%">
        <el-table-column prop="serviceName" label="服务名称" min-width="160">
          <template #default="{ row }">
            <div class="service-name-cell">
              <el-tag size="small" :type="row.namespace === 'prod' ? 'danger' : 'info'" class="ns-tag">{{ row.namespace }}</el-tag>
              <span>{{ row.serviceName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="threadPoolCount" label="线程池数" width="100" align="center" />
        <el-table-column prop="instanceCount" label="实例数" width="100" align="center" />
        <el-table-column prop="hasWebThreadPool" label="Web线程池" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="row.hasWebThreadPool ? 'success' : 'info'" size="small" effect="plain">
              {{ row.hasWebThreadPool ? '已启用' : '未启用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { mockProjects, mockThreadPools } from '@/mock/data'

const router = useRouter()

const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6']

const stats = [
  { label: '服务总数', value: '8', color: 'var(--primary-color)', bg: 'var(--primary-bg)', icon: 'Monitor', change: '较昨日 +1' },
  { label: '线程池总数', value: '38', color: 'var(--success-color)', bg: '#ecfdf5', icon: 'Setting', change: '较昨日 +2' },
  { label: '运行实例', value: '23', color: 'var(--info-color)', bg: '#eff6ff', icon: 'Cpu', change: '全部正常' },
  { label: '今日告警', value: '3', color: 'var(--warning-color)', bg: '#fffbeb', icon: 'Warning', change: '较昨日 -1' },
]

const serviceChartData = ref(
  mockProjects.slice(0, 6).map((p, i) => ({
    name: p.serviceName,
    value: p.threadPoolCount,
    percent: (p.threadPoolCount / 10) * 100,
    color: colors[i % colors.length],
  }))
)

const alerts = [
  { title: 'order-service 队列积压', desc: '队列使用率 34%，持续上升', color: '#f59e0b', type: 'warning', level: '警告' },
  { title: 'payment-service 拒绝请求', desc: '1小时内拒绝 5 次请求', color: '#ef4444', type: 'danger', level: '严重' },
  { title: 'gateway-service 高负载', desc: '活跃线程数达到最大线程 85%', color: '#f59e0b', type: 'warning', level: '警告' },
]

const recentServices = ref(mockProjects.slice(0, 5))
</script>

<style scoped>
.dashboard {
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

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-footer {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-tertiary);
}

.charts-row {
  margin-bottom: 20px;
}

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.chart-area {
  padding: 8px 0;
}

.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bar-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar-label {
  width: 110px;
  font-size: 13px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.bar-track {
  flex: 1;
  height: 28px;
  background: var(--bg-color);
  border-radius: 6px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 8px;
  transition: width 0.8s ease;
  min-width: 40px;
}

.bar-value {
  font-size: 12px;
  color: white;
  font-weight: 600;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-light);
}

.alert-item:last-child {
  border-bottom: none;
}

.alert-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.alert-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.alert-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.alert-desc {
  font-size: 12px;
  color: var(--text-tertiary);
}

.table-card {
  margin-bottom: 20px;
}

.service-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ns-tag {
  min-width: 40px;
  text-align: center;
}
</style>
