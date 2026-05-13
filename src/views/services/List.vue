<template>
  <div class="services-page">
    <div class="page-header">
      <div class="page-header-content">
        <div class="page-header-icon">
          <el-icon :size="20"><Monitor /></el-icon>
        </div>
        <div class="page-header-text">
          <h2 class="page-title">服务列表</h2>
          <p class="page-desc">管理所有已注册的服务和项目</p>
        </div>
      </div>
      <div class="page-header-stats" v-if="total > 0">
        <div class="stat-item">
          <span class="stat-value">{{ total }}</span>
          <span class="stat-label">服务总数</span>
        </div>
      </div>
    </div>

    <el-card shadow="never" class="main-card">
      <el-table
        :data="projects || []"
        stripe
        style="width: 100%"
        v-loading="loading"
        :header-cell-style="{ background: 'var(--bg-color)', color: 'var(--text-secondary)', fontWeight: 600 }"
      >
        <el-table-column prop="namespace" label="命名空间" width="130">
          <template #default="{ row }">
            <el-tag :type="row.namespace === 'prod' ? 'danger' : 'info'" effect="light" size="small">
              {{ row.namespace }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名称" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="service-name">
              <span class="service-name-text">{{ row.serviceName }}</span>
              <el-tag v-if="row.hasWebThreadPool" type="success" size="small" effect="plain" class="web-tag">Web</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="threadPoolCount" label="线程池数" width="120" align="center">
          <template #default="{ row }">
            <span class="count-badge primary">{{ row.threadPoolCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="instanceCount" label="实例数" width="110" align="center">
          <template #default="{ row }">
            <span class="count-badge">{{ row.instanceCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-group">
              <el-button text type="primary" size="small" @click="viewThreadPools(row)" class="action-btn">
                <el-icon><Setting /></el-icon> 线程池
              </el-button>
              <el-button text type="success" size="small" @click="viewWebPools(row)" v-if="row.hasWebThreadPool" class="action-btn">
                <el-icon><Connection /></el-icon> Web
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="fetchData"
          @size-change="fetchData"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Services' })
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { projectApi } from '@/api'
import type { ProjectItem } from '@/types'

const router = useRouter()
const projects = ref<ProjectItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

async function fetchData() {
  loading.value = true
  try {
    const result = await projectApi.getList(currentPage.value, pageSize.value)
    if (Array.isArray(result)) {
      projects.value = result
      total.value = result.length
    } else {
      total.value = result?.total ?? 0
      projects.value = result?.records ?? []
    }
  } catch {
    projects.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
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

/* ═══ Page Header ═══ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
  padding: 24px 28px;
  background: var(--bg-white);
  border-radius: 16px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
}

.page-header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-header-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--primary-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
  flex-shrink: 0;
}

.page-header-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.01em;
}

.page-desc {
  font-size: 13px;
  color: var(--text-tertiary);
}

.page-header-stats {
  display: flex;
  align-items: center;
  gap: 24px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color);
  letter-spacing: -0.02em;
}

.stat-label {
  font-size: 11px;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

/* ═══ Main Card ═══ */
.main-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.main-card :deep(.el-card__body) {
  padding: 0;
}

.main-card :deep(.el-table) {
  --el-table-border-color: var(--border-light);
}

.main-card :deep(.el-table th.el-table__cell) {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 16px 0;
}

.main-card :deep(.el-table td.el-table__cell) {
  padding: 16px 0;
}

.main-card :deep(.el-table .el-table__row:hover td) {
  background-color: var(--primary-50) !important;
}

/* ── Service Name ── */
.service-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-name-text {
  font-weight: 600;
  color: var(--text-primary);
}

.web-tag {
  font-size: 11px;
}

/* ── Count Badge ── */
.count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--bg-color);
}

.count-badge.primary {
  color: var(--primary-color);
  background: var(--primary-bg);
}

/* ── Action Group ── */
.action-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-btn {
  border-radius: 6px;
  transition: var(--transition-fast);
}

.action-btn:hover {
  background: var(--primary-50);
}

/* ── Pagination ── */
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 20px 24px;
  border-top: 1px solid var(--border-light);
}
</style>
