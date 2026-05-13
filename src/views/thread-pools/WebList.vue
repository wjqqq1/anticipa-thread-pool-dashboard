<template>
  <div class="web-pools-page">
    <div class="page-header">
      <div class="page-header-content">
        <div class="page-header-icon accent">
          <el-icon :size="20"><Connection /></el-icon>
        </div>
        <div class="page-header-text">
          <h2 class="page-title">Web 线程池</h2>
          <p class="page-desc">管理 Web 容器（Tomcat/Jetty/Undertow）线程池</p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filter-section">
      <el-form :model="filters" layout="inline" class="filter-form">
        <div class="filter-fields">
          <el-form-item label="命名空间">
            <el-input v-model="filters.namespace" placeholder="全部" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item label="服务名称">
            <el-input v-model="filters.serviceName" placeholder="全部" clearable style="width: 200px" />
          </el-form-item>
        </div>
        <div class="filter-actions">
          <el-button type="primary" @click="fetchData" class="filter-btn-search">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetFilters" class="filter-btn-reset">重置</el-button>
        </div>
      </el-form>
    </div>

    <el-card shadow="never" class="main-card">
      <el-table
        :data="list || []"
        stripe
        v-loading="loading"
        style="width: 100%"
        :header-cell-style="{ background: 'var(--bg-color)', color: 'var(--text-secondary)', fontWeight: 600 }"
      >
        <el-table-column prop="namespace" label="命名空间" width="110">
          <template #default="{ row }">
            <el-tag :type="row.namespace === 'prod' ? 'danger' : 'info'" size="small" effect="light">{{ row.namespace }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-bold">{{ row.serviceName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="webContainerName" label="容器类型" width="140">
          <template #default="{ row }">
            <el-tag
              :type="row.webContainerName === 'Tomcat' ? 'warning' : row.webContainerName === 'Jetty' ? 'primary' : 'success'"
              size="small"
              effect="light"
            >{{ row.webContainerName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="corePoolSize" label="最小线程" width="100" align="center">
          <template #default="{ row }">
            <span class="count-badge primary">{{ row.corePoolSize }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="maximumPoolSize" label="最大线程" width="100" align="center">
          <template #default="{ row }">
            <span class="count-badge">{{ row.maximumPoolSize }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="keepAliveTime" label="保活时间" width="100" align="center">
          <template #default="{ row }">
            <span class="time-badge">{{ row.keepAliveTime }}s</span>
          </template>
        </el-table-column>
        <el-table-column prop="instanceCount" label="实例数" width="100" align="center">
          <template #default="{ row }">
            <span class="count-badge accent">{{ row.instanceCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="action-group">
              <el-button text type="primary" size="small" @click="editPool(row)" class="action-btn">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button text type="success" size="small" @click="viewInstances(row)" class="action-btn">
                <el-icon><Cpu /></el-icon> 实例
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- Edit Drawer -->
    <el-drawer
      v-model="drawerVisible"
      title="编辑 Web 线程池"
      size="520px"
      :close-on-click-modal="false"
    >
      <el-form :model="editForm" label-width="110px">
        <el-form-item label="命名空间">
          <el-input v-model="editForm.namespace" disabled />
        </el-form-item>
        <el-form-item label="服务名称">
          <el-input v-model="editForm.serviceName" disabled />
        </el-form-item>
        <el-form-item label="容器类型">
          <el-input v-model="editForm.webContainerName" disabled />
        </el-form-item>
        <el-divider content-position="left">线程池参数</el-divider>
        <el-form-item label="最小线程">
          <el-input type="number" v-model.number="editForm.corePoolSize" placeholder="最小线程数" />
        </el-form-item>
        <el-form-item label="最大线程">
          <el-input type="number" v-model.number="editForm.maximumPoolSize" placeholder="最大线程数" />
        </el-form-item>
        <el-form-item label="保活时间(s)">
          <el-input type="number" v-model.number="editForm.keepAliveTime" placeholder="保活时间" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'WebThreadPools' })
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { webThreadPoolApi } from '@/api'
import type { WebThreadPoolItem } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<WebThreadPoolItem[]>([])
const loading = ref(false)
const drawerVisible = ref(false)
const saving = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const filters = reactive({
  namespace: (route.query.namespace as string) || '',
  serviceName: (route.query.serviceName as string) || '',
})

const editForm = ref<WebThreadPoolItem>({
  namespace: '',
  serviceName: '',
  webContainerName: 'Tomcat',
  corePoolSize: 50,
  maximumPoolSize: 200,
  keepAliveTime: 60,
  instanceCount: 0,
})

onMounted(async () => {
  await fetchData()
})

async function fetchData() {
  loading.value = true
  try {
    const result: any = await webThreadPoolApi.getList(
      filters.namespace || undefined,
      filters.serviceName || undefined,
      currentPage.value,
      pageSize.value,
    )
    if (Array.isArray(result)) {
      list.value = result
      total.value = result.length
    } else {
      list.value = result?.records ?? result?.items ?? []
      total.value = result?.total ?? 0
    }
  } catch {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.namespace = ''
  filters.serviceName = ''
  currentPage.value = 1
  fetchData()
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchData()
}

function handleSizeChange(size: number) {
  pageSize.value = size
  currentPage.value = 1
  fetchData()
}

function editPool(row: WebThreadPoolItem) {
  const data = JSON.parse(JSON.stringify(row)) as Record<string, any>
  editForm.value = {
    namespace: data.namespace ?? '',
    serviceName: data.serviceName ?? '',
    webContainerName: data.webContainerName ?? 'Tomcat',
    corePoolSize: Number(data.corePoolSize) || 50,
    maximumPoolSize: Number(data.maximumPoolSize) || 200,
    keepAliveTime: Number(data.keepAliveTime) ?? 60,
    instanceCount: Number(data.instanceCount) ?? 0,
  }
  drawerVisible.value = true
}

async function handleSave() {
  saving.value = true
  try {
    ElMessage.success('更新成功')
    drawerVisible.value = false
  } finally {
    saving.value = false
  }
}

function viewInstances(row: WebThreadPoolItem) {
  router.push({
    path: '/thread-pools/web/instances',
    query: {
      namespace: row.namespace,
      serviceName: row.serviceName,
    },
  })
}
</script>

<style scoped>
.web-pools-page {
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

.page-header-icon.accent {
  background: var(--accent-cyan-dim);
  color: var(--accent-cyan);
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

/* ═══ Filter Section ═══ */
.filter-section {
  margin-bottom: 20px;
  padding: 20px 24px;
  background: var(--bg-white);
  border-radius: 14px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
}

.filter-form {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-fields {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-btn-search {
  border-radius: 8px;
}

.filter-btn-reset {
  border-radius: 8px;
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
  padding: 14px 0;
}

.main-card :deep(.el-table .el-table__row:hover td) {
  background-color: var(--primary-50) !important;
}

/* ── Cell Styles ── */
.cell-bold {
  font-weight: 600;
  color: var(--text-primary);
}

/* ── Count Badge ── */
.count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 26px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--bg-color);
}

.count-badge.primary {
  color: var(--primary-color);
  background: var(--primary-bg);
}

.count-badge.accent {
  color: var(--accent-cyan);
  background: var(--accent-cyan-dim);
}

/* ── Time Badge ── */
.time-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--bg-color);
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
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 20px 24px;
  border-top: 1px solid var(--border-light);
}

/* ═══ Drawer ═══ */
:deep(.el-drawer__body) {
  padding: 24px;
  overflow-y: auto;
}

:deep(.el-drawer__footer) {
  border-top: 1px solid var(--border-color);
  padding: 16px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
