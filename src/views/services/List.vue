<template>
  <div class="services-page">
    <div class="page-header">
      <div class="page-header-text">
        <h2 class="page-title">服务列表</h2>
        <p class="page-desc">管理所有已注册的服务和项目</p>
      </div>
      <div class="page-actions">
        <el-button type="primary">
          <el-icon><Plus /></el-icon>
          新建服务
        </el-button>
      </div>
    </div>

    <el-card shadow="never" class="main-card">
      <el-table
        :data="projects || []"
        stripe
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="namespace" label="命名空间" width="120">
          <template #default="{ row }">
            <el-tag :type="row.namespace === 'prod' ? 'danger' : 'info'" effect="light" size="small">
              {{ row.namespace }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名称" min-width="180">
          <template #default="{ row }">
            <div class="service-name">
              <span class="service-name-text">{{ row.serviceName }}</span>
              <el-tag v-if="row.hasWebThreadPool" type="success" size="small" effect="plain" class="web-tag">Web</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="threadPoolCount" label="线程池数" width="110" align="center">
          <template #default="{ row }">
            <el-tag type="primary" effect="plain" size="small">{{ row.threadPoolCount }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="instanceCount" label="实例数" width="100" align="center" />
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="viewThreadPools(row)">
              <el-icon><Setting /></el-icon> 线程池
            </el-button>
            <el-button text type="success" size="small" @click="viewWebPools(row)" v-if="row.hasWebThreadPool">
              <el-icon><Connection /></el-icon> Web
            </el-button>
            <el-button text type="warning" size="small" @click="viewInstances(row)">
              <el-icon><Cpu /></el-icon> 实例
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { projectApi } from '@/api'
import type { ProjectItem } from '@/types'

const router = useRouter()
const projects = ref<ProjectItem[]>([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const result = await projectApi.getList()
    projects.value = result?.records ?? result?.items ?? result ?? []
  } catch {
    // Interceptor already handled error; just reset
    projects.value = []
  } finally {
    loading.value = false
  }
})

function viewThreadPools(row: ProjectItem) {
  router.push({ path: '/thread-pools', query: { namespace: row.namespace, serviceName: row.serviceName } })
}

function viewWebPools(row: ProjectItem) {
  router.push({ path: '/thread-pools/web', query: { namespace: row.namespace, serviceName: row.serviceName } })
}

function viewInstances(row: ProjectItem) {
  router.push({ path: '/thread-pools/instances', query: { namespace: row.namespace, serviceName: row.serviceName } })
}
</script>

<style scoped>
.services-page {
  max-width: 1400px;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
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
}

.service-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-name-text {
  font-weight: 500;
}

.web-tag {
  font-size: 11px;
}
</style>
