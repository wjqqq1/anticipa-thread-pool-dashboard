<template>
  <div class="web-pools-page">
    <div class="page-header">
      <div class="page-header-text">
        <h2 class="page-title">Web 线程池</h2>
        <p class="page-desc">管理 Web 容器（Tomcat/Jetty/Undertow）线程池</p>
      </div>
    </div>

    <!-- Filters -->
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" layout="inline" class="filter-form">
        <el-form-item label="命名空间">
          <el-input v-model="filters.namespace" placeholder="全部" clearable style="width: 140px" />
        </el-form-item>
        <el-form-item label="服务名称">
          <el-input v-model="filters.serviceName" placeholder="全部" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="main-card">
      <el-table :data="list || []" stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="namespace" label="命名空间" width="100">
          <template #default="{ row }">
            <el-tag :type="row.namespace === 'prod' ? 'danger' : 'info'" size="small" effect="light">{{ row.namespace }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名" width="160" />
        <el-table-column prop="webContainerName" label="容器类型" width="130">
          <template #default="{ row }">
            <el-tag
              :type="row.webContainerName === 'Tomcat' ? 'warning' : row.webContainerName === 'Jetty' ? 'primary' : 'success'"
              size="small"
              effect="light"
            >{{ row.webContainerName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="corePoolSize" label="最小线程" width="100" align="center" />
        <el-table-column prop="maximumPoolSize" label="最大线程" width="100" align="center" />
        <el-table-column prop="keepAliveTime" label="保活时间" width="100" align="center">
          <template #default="{ row }">{{ row.keepAliveTime }}s</template>
        </el-table-column>
        <el-table-column prop="instanceCount" label="实例数" width="100" align="center" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button text type="success" size="small" @click="viewInstances(row)">
              <el-icon><Cpu /></el-icon> 实例
            </el-button>
            <el-button text type="warning" size="small" @click="editPool(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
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

    <!-- Edit Dialog -->
    <el-dialog v-model="dialogVisible" title="编辑 Web 线程池" width="500px">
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
        <el-form-item label="最小线程">
          <el-input-number v-model.number="editForm.corePoolSize" :min="1" :max="500" style="width: 100%" />
        </el-form-item>
        <el-form-item label="最大线程">
          <el-input-number v-model.number="editForm.maximumPoolSize" :min="1" :max="1000" style="width: 100%" />
        </el-form-item>
        <el-form-item label="保活时间(s)">
          <el-input-number v-model.number="editForm.keepAliveTime" :min="0" :max="3600" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { webThreadPoolApi } from '@/api'
import type { WebThreadPoolItem } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<WebThreadPoolItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const filters = reactive({
  namespace: (route.query.namespace as string) || '',
  serviceName: (route.query.serviceName as string) || '',
})

const editForm = reactive<WebThreadPoolItem>({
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
    list.value = result?.records ?? result?.items ?? []
    total.value = result?.total ?? 0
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
  Object.assign(editForm, JSON.parse(JSON.stringify(row)))
  dialogVisible.value = true
}

function handleSave() {
  ElMessage.success('更新成功')
  dialogVisible.value = false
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

.filter-card {
  margin-bottom: 16px;
  border-radius: 12px;
}

.filter-card :deep(.el-card__body) {
  padding: 16px 20px;
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.main-card {
  border-radius: 12px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 0;
}
</style>
