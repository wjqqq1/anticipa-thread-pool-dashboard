<template>
  <div class="thread-pools-page">
    <div class="page-header">
      <div class="page-header-text">
        <h2 class="page-title">动态线程池</h2>
        <p class="page-desc">管理所有动态线程池配置和参数</p>
      </div>
      <div class="page-actions">
        <el-button type="primary" @click="showCreateDialog">
          <el-icon><Plus /></el-icon>
          新建线程池
        </el-button>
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

    <!-- Table -->
    <el-card shadow="never" class="main-card">
      <el-table :data="list || []" stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="namespace" label="命名空间" width="100">
          <template #default="{ row }">
            <el-tag :type="row.namespace === 'prod' ? 'danger' : 'info'" size="small" effect="light">{{ row.namespace }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名" width="150" />
        <el-table-column prop="threadPoolId" label="线程池ID" width="150" />
        <el-table-column prop="corePoolSize" label="核心线程" width="100" align="center" />
        <el-table-column prop="maximumPoolSize" label="最大线程" width="100" align="center" />
        <el-table-column prop="queueCapacity" label="队列容量" width="110" align="center" />
        <el-table-column prop="workQueue" label="队列类型" width="160">
          <template #default="{ row }">
            <el-tag :type="getQueueTagType(row.workQueue)" size="small" effect="plain">{{ row.workQueue }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rejectedHandler" label="拒绝策略" width="140" />
        <el-table-column prop="keepAliveTime" label="保活时间" width="100" align="center">
          <template #default="{ row }">{{ row.keepAliveTime }}s</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="editPool(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button text type="success" size="small" @click="viewInstances(row)">
              <el-icon><Cpu /></el-icon> 实例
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
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑线程池配置' : '新建线程池'" width="640px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="editForm" :rules="formRules" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="命名空间" prop="namespace">
              <el-input v-model="editForm.namespace" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务名称" prop="serviceName">
              <el-input v-model="editForm.serviceName" :disabled="isEdit" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="线程池ID" prop="threadPoolId">
              <el-input v-model="editForm.threadPoolId" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据ID" prop="dataId">
              <el-input v-model="editForm.dataId" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">线程池参数</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="核心线程" prop="corePoolSize">
              <el-input-number v-model.number="editForm.corePoolSize" :min="1" :max="200" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最大线程" prop="maximumPoolSize">
              <el-input-number v-model.number="editForm.maximumPoolSize" :min="1" :max="500" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="队列容量" prop="queueCapacity">
              <el-input-number v-model.number="editForm.queueCapacity" :min="0" :max="999999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="队列类型" prop="workQueue">
              <el-select v-model="editForm.workQueue" style="width: 100%">
                <el-option label="ArrayBlockingQueue" value="ArrayBlockingQueue" />
                <el-option label="LinkedBlockingQueue" value="LinkedBlockingQueue" />
                <el-option label="SynchronousQueue" value="SynchronousQueue" />
                <el-option label="DelayQueue" value="DelayQueue" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拒绝策略" prop="rejectedHandler">
              <el-select v-model="editForm.rejectedHandler" style="width: 100%">
                <el-option label="AbortPolicy" value="AbortPolicy" />
                <el-option label="CallerRunsPolicy" value="CallerRunsPolicy" />
                <el-option label="DiscardPolicy" value="DiscardPolicy" />
                <el-option label="DiscardOldestPolicy" value="DiscardOldestPolicy" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保活时间(s)" prop="keepAliveTime">
              <el-input-number v-model.number="editForm.keepAliveTime" :min="0" :max="3600" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="核心超时">
              <el-switch v-model="editForm.allowCoreThreadTimeOut" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">告警配置</el-divider>
        <el-row :gutter="20" v-if="editForm.alarm">
          <el-col :span="8">
            <el-form-item label="启用告警">
              <el-switch v-model="editForm.alarm.enable" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="队列阈值%" prop="alarm.queueThreshold">
              <el-input-number v-model.number="editForm.alarm.queueThreshold" :min="0" :max="100" :disabled="!editForm.alarm.enable" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="活跃阈值%" prop="alarm.activeThreshold">
              <el-input-number v-model.number="editForm.alarm.activeThreshold" :min="0" :max="100" :disabled="!editForm.alarm.enable" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-else>
          <el-col :span="24">
            <el-empty description="告警配置不可用" :image-size="60" />
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { threadPoolApi } from '@/api'
import type { ThreadPoolItem } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<ThreadPoolItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const saving = ref(false)
const isEdit = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const filters = reactive({
  namespace: (route.query.namespace as string) || '',
  serviceName: (route.query.serviceName as string) || '',
})

const defaultForm = (): ThreadPoolItem => ({
  namespace: '',
  serviceName: '',
  dataId: '',
  threadPoolId: '',
  corePoolSize: 4,
  maximumPoolSize: 8,
  queueCapacity: 2000,
  workQueue: 'LinkedBlockingQueue',
  rejectedHandler: 'AbortPolicy',
  keepAliveTime: 60,
  allowCoreThreadTimeOut: false,
  alarm: {
    enable: true,
    queueThreshold: 80,
    activeThreshold: 90,
  },
})

const editForm = reactive<ThreadPoolItem>(defaultForm())

const formRules = {
  namespace: [{ required: true, message: '请输入命名空间' }],
  serviceName: [{ required: true, message: '请输入服务名称' }],
  threadPoolId: [{ required: true, message: '请输入线程池ID' }],
  corePoolSize: [{ required: true, message: '请输入核心线程数' }],
  maximumPoolSize: [{ required: true, message: '请输入最大线程数' }],
}

onMounted(async () => {
  await fetchData()
})

async function fetchData() {
  loading.value = true
  try {
    const result: any = await threadPoolApi.getList(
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

function editPool(row: ThreadPoolItem) {
  isEdit.value = true
  Object.assign(editForm, JSON.parse(JSON.stringify(row)))
  if (!editForm.alarm) editForm.alarm = { enable: true, queueThreshold: 80, activeThreshold: 90 }
  dialogVisible.value = true
}

function showCreateDialog() {
  isEdit.value = false
  Object.assign(editForm, defaultForm())
  dialogVisible.value = true
}

async function handleSave() {
  saving.value = true
  try {
    await threadPoolApi.update(editForm)
    ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
    dialogVisible.value = false
    await fetchData()
  } catch {
    // Error handled by interceptor or caller
  } finally {
    saving.value = false
  }
}

function viewInstances(row: ThreadPoolItem) {
  router.push({
    path: '/thread-pools/instances',
    query: {
      namespace: row.namespace,
      serviceName: row.serviceName,
      threadPoolId: row.threadPoolId,
    },
  })
}

function getQueueTagType(queue: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  const types: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
    ArrayBlockingQueue: 'primary',
    LinkedBlockingQueue: 'success',
    SynchronousQueue: 'warning',
    DelayQueue: 'danger',
  }
  return types[queue] || 'info'
}
</script>

<style scoped>
.thread-pools-page {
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
