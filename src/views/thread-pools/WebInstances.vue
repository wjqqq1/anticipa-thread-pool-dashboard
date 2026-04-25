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
      <el-table :data="list || []" stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="networkAddress" label="节点地址" width="180" />
        <el-table-column prop="corePoolSize" label="最小线程" width="100" align="center" />
        <el-table-column prop="maximumPoolSize" label="最大线程" width="100" align="center" />
        <el-table-column prop="keepAliveTime" label="保活时间" width="100" align="center">
          <template #default="{ row }">{{ row.keepAliveTime }}s</template>
        </el-table-column>
        <el-table-column prop="workQueueName" label="IO模型" width="140" />
        <el-table-column label="连接使用" width="200">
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
        <el-table-column prop="rejectCount" label="拒绝次数" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.rejectCount > 0 ? 'danger' : 'success'" size="small" effect="plain">{{ row.rejectCount }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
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
</style>
