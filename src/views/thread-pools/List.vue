<template>
  <div class="thread-pools-page">
    <div class="page-header">
      <div class="page-header-content">
        <div class="page-header-icon">
          <el-icon :size="20"><Setting /></el-icon>
        </div>
        <div class="page-header-text">
          <h2 class="page-title">动态线程池</h2>
          <p class="page-desc">管理所有动态线程池配置和参数</p>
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

    <!-- Table -->
    <el-card shadow="never" class="main-card">
      <el-table
        :data="list || []"
        stripe
        v-loading="loading"
        style="width: 100%"
        :header-cell-style="{ background: 'var(--bg-color)', color: 'var(--text-secondary)', fontWeight: 600 }"
        row-key="threadPoolId"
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
        <el-table-column prop="threadPoolId" label="线程池ID" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-mono">{{ row.threadPoolId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="corePoolSize" label="核心线程" width="100" align="center">
          <template #default="{ row }">
            <span class="count-badge primary">{{ row.corePoolSize }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="maximumPoolSize" label="最大线程" width="100" align="center">
          <template #default="{ row }">
            <span class="count-badge">{{ row.maximumPoolSize }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="queueCapacity" label="队列容量" width="100" align="center">
          <template #default="{ row }">
            <span class="count-badge accent">{{ row.queueCapacity }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="workQueue" label="队列类型" width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <el-tag :type="getQueueTagType(row.workQueue)" size="small" effect="plain">{{ row.workQueue }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rejectedHandler" label="拒绝策略" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-mono-sm">{{ row.rejectedHandler }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="keepAliveTime" label="保活时间" width="100" align="center">
          <template #default="{ row }">
            <span class="time-badge">{{ row.keepAliveTime }}s</span>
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
      :title="'编辑线程池配置'"
      size="720px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="editForm" :rules="formRules" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="命名空间" prop="namespace">
              <el-input v-model="editForm.namespace" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务名称" prop="serviceName">
              <el-input v-model="editForm.serviceName" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="线程池ID" prop="threadPoolId">
              <el-input v-model="editForm.threadPoolId" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据ID" prop="dataId">
              <el-input v-model="editForm.dataId" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">线程池参数</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="核心线程" prop="corePoolSize">
              <el-input type="number" v-model.number="editForm.corePoolSize" placeholder="核心线程数" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最大线程" prop="maximumPoolSize">
              <el-input type="number" v-model.number="editForm.maximumPoolSize" placeholder="最大线程数" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="队列容量" prop="queueCapacity">
              <el-input type="number" v-model.number="editForm.queueCapacity" placeholder="队列容量" :disabled="editForm.workQueue !== 'ResizableCapacityLinkedBlockingQueue'" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="队列类型" prop="workQueue">
              <el-tooltip :content="getQueueTypeDescription(editForm.workQueue)" placement="top">
                <el-input :model-value="editForm.workQueue" disabled style="width: 100%" />
              </el-tooltip>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拒绝策略" prop="rejectedHandler">
              <el-select v-model="editForm.rejectedHandler" style="width: 100%">
                <el-option label="AbortPolicy" value="AbortPolicy" />
                <el-option label="CallerRunsPolicy" value="CallerRunsPolicy" />
                <el-option label="DiscardPolicy" value="DiscardPolicy" />
                <el-option label="DiscardOldestPolicy" value="DiscardOldestPolicy" />
                <el-option label="AiAnalysisRejectedPolicy" value="AiAnalysisRejectedPolicy" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保活时间(s)" prop="keepAliveTime">
              <el-input type="number" v-model.number="editForm.keepAliveTime" placeholder="保活时间" />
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
              <el-input type="number" v-model.number="editForm.alarm.queueThreshold" :disabled="!editForm.alarm.enable" placeholder="0-100" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="活跃阈值%" prop="alarm.activeThreshold">
              <el-input type="number" v-model.number="editForm.alarm.activeThreshold" :disabled="!editForm.alarm.enable" placeholder="0-100" />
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
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ThreadPools' })
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { threadPoolApi } from '@/api'
import type { ThreadPoolItem } from '@/types'

const route = useRoute()
const router = useRouter()
const list = ref<ThreadPoolItem[]>([])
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

const defaultForm = (): ThreadPoolItem => ({
  namespace: '',
  serviceName: '',
  dataId: '',
  group: '',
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
  notify: {
    receives: '',
    interval: 5,
  },
})

const editForm = ref<ThreadPoolItem>(defaultForm())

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

function editPool(row: ThreadPoolItem) {
  const data = JSON.parse(JSON.stringify(row)) as Record<string, any>
  const defaults = defaultForm()

  const form: ThreadPoolItem = {
    namespace: data.namespace ?? defaults.namespace,
    serviceName: data.serviceName ?? defaults.serviceName,
    dataId: data.dataId ?? defaults.dataId,
    group: data.group ?? defaults.group,
    threadPoolId: data.threadPoolId ?? defaults.threadPoolId,
    corePoolSize: Number(data.corePoolSize) || defaults.corePoolSize,
    maximumPoolSize: Number(data.maximumPoolSize) || defaults.maximumPoolSize,
    queueCapacity: Number(data.queueCapacity) ?? defaults.queueCapacity,
    workQueue: data.workQueue ?? defaults.workQueue,
    rejectedHandler: data.rejectedHandler ?? defaults.rejectedHandler,
    keepAliveTime: Number(data.keepAliveTime) ?? defaults.keepAliveTime,
    allowCoreThreadTimeOut: !!data.allowCoreThreadTimeOut,
    alarm: (data.alarm === null || data.alarm === undefined)
      ? { enable: false, queueThreshold: 80, activeThreshold: 90 }
      : {
          enable: !!data.alarm.enable,
          queueThreshold: Number(data.alarm.queueThreshold) ?? 80,
          activeThreshold: Number(data.alarm.activeThreshold) ?? 90,
        },
    notify: data.notify ?? defaults.notify,
  }

  editForm.value = form
  drawerVisible.value = true
}

async function handleSave() {
  saving.value = true
  try {
    await threadPoolApi.update(editForm.value)
    ElMessage.success('更新成功')
    drawerVisible.value = false
    await fetchData()
  } catch {
    // Error handled by interceptor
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
    LinkedBlockingQueue: 'success',
    ResizableCapacityLinkedBlockingQueue: 'primary',
    ArrayBlockingQueue: 'info',
    SynchronousQueue: 'warning',
    DelayQueue: 'danger',
  }
  return types[queue] || 'info'
}

function getQueueTypeDescription(queue: string): string {
  const descriptions: Record<string, string> = {
    LinkedBlockingQueue: '基于链表的阻塞队列，默认无界，支持构造时指定容量',
    ResizableCapacityLinkedBlockingQueue: '支持运行时动态调整容量的阻塞队列',
    ArrayBlockingQueue: '基于数组的有界阻塞队列，FIFO 顺序',
    SynchronousQueue: '同步队列，不存储元素，每个插入操作必须等待一个移除操作',
    DelayQueue: '延迟队列，元素需实现 Delayed 接口，到期才能被消费',
  }
  return descriptions[queue] || queue
}
</script>

<style scoped>
.thread-pools-page {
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

.cell-mono {
  font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--bg-color);
  padding: 2px 8px;
  border-radius: 4px;
}

.cell-mono-sm {
  font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
  font-size: 12px;
  color: var(--text-secondary);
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
