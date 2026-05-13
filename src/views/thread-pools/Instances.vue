<template>
  <div class="instances-page">
    <div class="page-header">
      <div class="page-header-text">
        <div class="breadcrumb-nav">
          <el-button text @click="router.back()">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
          <h2 class="page-title">线程池实例</h2>
        </div>
        <p class="page-desc">线程池 ID: {{ route.query.threadPoolId }} | 服务: {{ route.query.serviceName }}</p>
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
        <el-table-column prop="activeProfile" label="运行环境" width="100">
          <template #default="{ row }">
            <el-tag :type="row.activeProfile === 'prod' ? 'danger' : 'info'" size="small" effect="light">{{ row.activeProfile }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="corePoolSize" label="核心线程" width="90" align="center" />
        <el-table-column prop="maximumPoolSize" label="最大线程" width="90" align="center" />
        <el-table-column prop="keepAliveTime" label="保活时间" width="90" align="center">
          <template #default="{ row }">{{ row.keepAliveTime }}s</template>
        </el-table-column>
        <el-table-column prop="workQueueName" label="队列类型" min-width="140" show-overflow-tooltip />
        <el-table-column label="队列使用" width="180">
          <template #default="{ row }">
            <div class="queue-usage">
              <el-progress
                :percentage="getQueueUsagePercent(row)"
                :color="getQueueUsageColor(getQueueUsagePercent(row))"
                :stroke-width="12"
                :text-inside="true"
                :format="() => `${row.workQueueSize}/${row.workQueueCapacity}`"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="rejectCount" label="拒绝次数" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.rejectCount > 0 ? 'danger' : 'success'" size="small" effect="plain">
              {{ row.rejectCount }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="viewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Detail Drawer -->
    <el-drawer v-model="drawerVisible" title="实例详情" size="500px">
      <template v-if="detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="节点地址">{{ detail.networkAddress }}</el-descriptions-item>
          <el-descriptions-item label="运行环境">{{ detail.activeProfile }}</el-descriptions-item>
          <el-descriptions-item label="核心线程数">{{ detail.corePoolSize }}</el-descriptions-item>
          <el-descriptions-item label="最大线程数">{{ detail.maximumPoolSize }}</el-descriptions-item>
          <el-descriptions-item label="保活时间">{{ detail.keepAliveTime }}s</el-descriptions-item>
          <el-descriptions-item label="队列类型">{{ detail.workQueueName }}</el-descriptions-item>
          <el-descriptions-item label="队列容量">{{ detail.workQueueCapacity }}</el-descriptions-item>
          <el-descriptions-item label="队列已用">{{ detail.workQueueSize }}</el-descriptions-item>
          <el-descriptions-item label="队列剩余">{{ detail.workQueueRemainingCapacity }}</el-descriptions-item>
          <el-descriptions-item label="拒绝策略">{{ detail.rejectedHandlerName }}</el-descriptions-item>
          <el-descriptions-item label="拒绝次数">
            <el-tag :type="detail.rejectCount > 0 ? 'danger' : 'success'" size="small">
              {{ detail.rejectCount }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ThreadPoolInstances' })
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { threadPoolApi } from '@/api'
import type { InstanceItem } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<InstanceItem[]>([])
const loading = ref(false)
const drawerVisible = ref(false)
const detail = ref<InstanceItem | null>(null)

onMounted(async () => {
  const { namespace, serviceName, threadPoolId } = route.query as Record<string, string>
  if (namespace && serviceName && threadPoolId) {
    loading.value = true
    try {
      const result: any = await threadPoolApi.getInstancesList(namespace, serviceName, threadPoolId)
      // API returns { items: [...], total: ... } or plain array — handle both
      list.value = result?.items ?? (Array.isArray(result) ? result : [])
    } catch {
      list.value = []
    } finally {
      loading.value = false
    }
  }
})

function getQueueUsagePercent(row: InstanceItem) {
  if (!row.workQueueCapacity) return 0
  return Math.round((row.workQueueSize / row.workQueueCapacity) * 100)
}

function getQueueUsageColor(percent: number) {
  if (percent >= 80) return '#ef4444'
  if (percent >= 50) return '#f59e0b'
  return '#10b981'
}

function viewDetail(row: InstanceItem) {
  detail.value = row
  drawerVisible.value = true
}
</script>

<style scoped>
.instances-page {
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

.queue-usage {
  padding: 4px 0;
}
</style>
