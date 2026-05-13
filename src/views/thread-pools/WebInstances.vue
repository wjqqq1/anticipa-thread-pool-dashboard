<template>
  <div class="web-instances-page">
    <div class="page-header">
      <div class="page-header-text">
        <div class="breadcrumb-nav">
          <el-button text @click="router.back()">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
          <h2 class="page-title">Web 线程池实例</h2>
        </div>
        <p class="page-desc">服务: {{ route.query.serviceName }}</p>
      </div>
    </div>

    <el-card shadow="never" class="main-card">
      <el-table
        :data="list || []"
        stripe
        v-loading="loading"
        style="width: 100%"
        :header-cell-style="{ background: 'var(--el-fill-color-light)', color: 'var(--el-text-color-primary)', fontWeight: 600 }"
      >
        <el-table-column prop="networkAddress" label="节点地址" min-width="150" show-overflow-tooltip />
        <el-table-column prop="corePoolSize" label="最小线程" width="90" align="center" />
        <el-table-column prop="maximumPoolSize" label="最大线程" width="90" align="center" />
        <el-table-column prop="keepAliveTime" label="保活时间" width="90" align="center">
          <template #default="{ row }">{{ row.keepAliveTime }}s</template>
        </el-table-column>
        <el-table-column prop="workQueueName" label="队列类型" min-width="120" show-overflow-tooltip />
        <el-table-column label="队列使用" width="200">
          <template #default="{ row }">
            <el-progress
              :percentage="getUsagePercent(row)"
              :color="getUsageColor(getUsagePercent(row))"
              :stroke-width="14"
              :text-inside="true"
              :format="() => `${row.workQueueSize}/${row.workQueueCapacity}`"
            />
          </template>
        </el-table-column>
        <el-table-column prop="rejectCount" label="拒绝次数" width="120" align="center">
          <template #default="{ row }">
            <div class="reject-badge" :class="row.rejectCount > 0 ? 'has-reject' : 'no-reject'">
              <span class="reject-dot"></span>
              <span class="reject-num">{{ formatRejectCount(row.rejectCount) }}</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'WebThreadPoolInstances' })
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { webThreadPoolApi } from '@/api'
import type { InstanceItem } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<InstanceItem[]>([])
const loading = ref(false)

onMounted(async () => {
  const { namespace, serviceName } = route.query as Record<string, string>
  if (namespace && serviceName) {
    loading.value = true
    try {
      list.value = await webThreadPoolApi.getInstancesList(namespace, serviceName)
    } catch {
      list.value = []
    } finally {
      loading.value = false
    }
  }
})

function getUsagePercent(row: InstanceItem) {
  if (!row.workQueueCapacity) return 0
  return Math.round((row.workQueueSize / row.workQueueCapacity) * 100)
}

function getUsageColor(percent: number) {
  if (percent >= 80) return '#ef4444'
  if (percent >= 50) return '#f59e0b'
  return '#10b981'
}

function formatRejectCount(count: number) {
  if (!count) return '0'
  if (count >= 10000) return (count / 10000).toFixed(1) + '万'
  if (count >= 1000) return (count / 1000).toFixed(1) + 'k'
  return String(count)
}
</script>

<style scoped>
.web-instances-page {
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

.breadcrumb-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
}

.page-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-left: 44px;
}

.main-card {
  border-radius: 12px;
}

.main-card :deep(.el-table) {
  --el-table-border-color: var(--el-border-color-light);
}

.main-card :deep(.el-table th.el-table__cell) {
  font-size: 13px;
}

.main-card :deep(.el-table .el-table__row:hover td) {
  background-color: var(--el-color-primary-light-9);
}

.main-card :deep(.el-table td.el-table__cell) {
  padding: 8px 0;
}

/* ── Reject Badge ── */
.reject-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  transition: var(--el-transition-duration);
}

.reject-badge.no-reject {
  background: rgba(16, 185, 129, 0.08);
  color: #059669;
}

.reject-badge.has-reject {
  background: rgba(239, 68, 68, 0.08);
  color: #dc2626;
}

.reject-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.no-reject .reject-dot {
  background: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
}

.has-reject .reject-dot {
  background: #ef4444;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
  animation: rejectPulse 2s ease-in-out infinite;
}

@keyframes rejectPulse {
  0%, 100% { box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2); }
  50% { box-shadow: 0 0 0 5px rgba(239, 68, 68, 0.1); }
}
</style>
