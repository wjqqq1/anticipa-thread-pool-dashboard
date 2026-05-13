<template>
  <div class="scheduled-tasks-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header-content">
        <div class="page-header-icon">
          <el-icon :size="20"><Timer /></el-icon>
        </div>
        <div class="page-header-text">
          <h2 class="page-title">AI 定时分析</h2>
          <p class="page-desc">管理定时巡检与自动分析任务，查看执行历史</p>
        </div>
      </div>
      <el-button type="primary" @click="openCreateDialog" class="create-btn">
        <el-icon><Plus /></el-icon> 创建任务
      </el-button>
    </div>

    <!-- Filter Section -->
    <div class="filter-section">
      <div class="status-tabs">
        <div
          v-for="tab in statusTabs"
          :key="tab.value"
          class="status-tab"
          :class="{ active: activeStatus === tab.value }"
          @click="activeStatus = tab.value"
        >
          <span class="tab-label">{{ tab.label }}</span>
          <span v-if="tab.count > 0" class="tab-count">{{ tab.count }}</span>
        </div>
      </div>
    </div>

    <!-- Task Table -->
    <el-card shadow="never" class="main-card">
      <el-table
        :data="filteredTasks"
        stripe
        v-loading="loading"
        style="width: 100%"
        :header-cell-style="{ background: 'var(--bg-color)', color: 'var(--text-secondary)', fontWeight: 600 }"
        row-key="taskId"
        @row-click="handleRowClick"
        class="task-table"
      >
        <el-table-column prop="taskName" label="任务名称" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="task-name-cell">
              <el-icon :size="16" class="task-icon"><Timer /></el-icon>
              <span class="cell-bold">{{ row.taskName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="threadPoolId" label="目标线程池" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-mono">{{ row.threadPoolId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="instanceId" label="目标实例" width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-mono">{{ row.instanceId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="cronExpression" label="Cron 表达式" width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cron-badge">{{ row.cronExpression }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="执行策略" width="130" align="center">
          <template #default="{ row }">
            <el-tag :type="getActionTagType(row.action)" size="small" effect="light">
              {{ getActionLabel(row.action) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="110" align="center">
          <template #default="{ row }">
            <div class="status-cell">
              <span class="status-dot" :class="getStatusClass(row.status)"></span>
              <span class="status-text" :class="getStatusClass(row.status)">{{ getStatusLabel(row.status) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.source === 'AI' ? 'primary' : 'success'" size="small" effect="plain" round>
              {{ row.source || '手动' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="nextExecTime" label="下次执行" width="170" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.nextExecTime" class="time-text">{{ formatTime(row.nextExecTime) }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <div class="action-group">
              <el-button
                text
                :type="isTaskActive(row.status) ? 'warning' : 'success'"
                size="small"
                @click.stop="handleToggle(row)"
                :loading="toggleLoading === row.taskId"
                class="action-btn"
              >
                <el-icon><VideoPause v-if="isTaskActive(row.status)" /><VideoPlay v-else /></el-icon>
                {{ isTaskActive(row.status) ? '停用' : '启用' }}
              </el-button>
              <el-button
                text
                type="primary"
                size="small"
                @click.stop="handleExecuteNow(row)"
                :loading="execLoading === row.taskId"
                class="action-btn"
              >
                <el-icon><CaretRight /></el-icon> 执行
              </el-button>
              <el-button
                text
                type="danger"
                size="small"
                @click.stop="handleDelete(row)"
                class="action-btn"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="filteredTasks.length === 0 && !loading" class="empty-state">
        <el-icon :size="48" class="empty-icon"><Timer /></el-icon>
        <p class="empty-text">暂无定时任务</p>
        <p class="empty-desc">点击右上角创建任务，或在 AI 对话中让助手帮你创建</p>
      </div>
    </el-card>

    <!-- Detail Drawer -->
    <el-drawer
      v-model="detailVisible"
      :title="'任务详情'"
      size="680px"
      :close-on-click-modal="true"
    >
      <template v-if="currentTask">
        <div class="detail-section">
          <h3 class="section-title">基本信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">任务名称</span>
              <span class="detail-value">{{ currentTask.taskName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">状态</span>
              <span class="detail-value">
                <span class="status-dot" :class="getStatusClass(currentTask.status)"></span>
                <span :class="getStatusClass(currentTask.status)">{{ getStatusLabel(currentTask.status) }}</span>
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">目标线程池</span>
              <span class="detail-value cell-mono">{{ currentTask.threadPoolId }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">目标实例</span>
              <span class="detail-value cell-mono">{{ currentTask.instanceId }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Cron 表达式</span>
              <span class="detail-value cron-badge">{{ currentTask.cronExpression }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">执行策略</span>
              <span class="detail-value">
                <el-tag :type="getActionTagType(currentTask.action)" size="small" effect="light">
                  {{ getActionLabel(currentTask.action) }}
                </el-tag>
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">来源</span>
              <span class="detail-value">
                <el-tag :type="currentTask.source === 'AI' ? 'primary' : 'success'" size="small" effect="plain" round>
                  {{ currentTask.source || '手动' }}
                </el-tag>
              </span>
            </div>
            <div class="detail-item" v-if="currentTask.description">
              <span class="detail-label">描述</span>
              <span class="detail-value">{{ currentTask.description }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">自动调整</span>
              <span class="detail-value">{{ currentTask.autoAdjust ? '是' : '否' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">完成通知</span>
              <span class="detail-value">{{ currentTask.notifyOnComplete ? '是' : '否' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">上次执行</span>
              <span class="detail-value">{{ currentTask.lastExecTime ? formatTime(currentTask.lastExecTime) : '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">下次执行</span>
              <span class="detail-value">{{ currentTask.nextExecTime ? formatTime(currentTask.nextExecTime) : '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">创建时间</span>
              <span class="detail-value">{{ currentTask.createdAt ? formatTime(currentTask.createdAt) : '-' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="section-header">
            <h3 class="section-title">执行历史</h3>
            <el-button text type="primary" size="small" @click="loadExecutions(currentTask.taskId)">
              <el-icon><Refresh /></el-icon> 刷新
            </el-button>
          </div>
          <div v-if="executionsLoading" class="executions-loading">
            <el-icon class="is-loading"><Loading /></el-icon> 加载中...
          </div>
          <div v-else-if="executions.length === 0" class="executions-empty">
            暂无执行记录
          </div>
          <div v-else class="execution-timeline">
            <div
              v-for="log in executions"
              :key="log.logId"
              class="execution-item"
              :class="{ 'is-failed': log.result === 'FAILED' }"
            >
              <div class="execution-dot" :class="log.result === 'SUCCESS' ? 'success' : 'failed'"></div>
              <div class="execution-content">
                <div class="execution-header">
                  <span class="execution-result" :class="log.result === 'SUCCESS' ? 'success' : 'failed'">
                    {{ log.result === 'SUCCESS' ? '成功' : '失败' }}
                  </span>
                  <span class="execution-duration">{{ log.durationMs }}ms</span>
                  <span class="execution-time">{{ formatTime(log.startTime) }}</span>
                </div>
                <div v-if="log.errorMessage" class="execution-error">{{ log.errorMessage }}</div>
                <div v-if="log.adjusted" class="execution-adjust">
                  <el-tag type="warning" size="small" effect="light">自动调整</el-tag>
                  <span class="adjust-detail" v-if="log.adjustDetail">{{ log.adjustDetail }}</span>
                </div>
                <div v-if="log.analysisReport" class="execution-report">
                  <el-button text type="primary" size="small" @click="toggleReport(log.logId)">
                    {{ expandedReports.has(log.logId) ? '收起报告' : '查看分析报告' }}
                  </el-button>
                  <div v-if="expandedReports.has(log.logId)" class="report-content">
                    {{ log.analysisReport }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </el-drawer>

    <!-- Create Dialog -->
    <el-dialog
      v-model="createVisible"
      title="创建定时分析任务"
      width="560px"
      :close-on-click-modal="false"
    >
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="110px">
        <el-form-item label="任务名称" prop="taskName">
          <el-input v-model="createForm.taskName" placeholder="例如：每日巡检-订单线程池" />
        </el-form-item>
        <el-form-item label="目标线程池" prop="threadPoolId">
          <el-input v-model="createForm.threadPoolId" placeholder="输入线程池 ID" />
        </el-form-item>
        <el-form-item label="目标实例" prop="instanceId">
          <el-input v-model="createForm.instanceId" placeholder="例如：192.168.1.10:8080" />
        </el-form-item>
        <el-form-item label="Cron 表达式" prop="cronExpression">
          <el-input v-model="createForm.cronExpression" placeholder="例如：0 0 14 * * ?（每天14点）" />
        </el-form-item>
        <el-form-item label="执行策略" prop="action">
          <el-select v-model="createForm.action" style="width: 100%">
            <el-option label="仅分析日志" value="LOG_ONLY" />
            <el-option label="分析并通知" value="NOTIFY_ONLY" />
            <el-option label="分析并自动调整" value="AUTO_ADJUST" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="createForm.description" type="textarea" :rows="2" placeholder="任务用途说明（选填）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="handleCreate">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { scheduledTaskApi } from '@/api'
import type { ScheduledTask, TaskExecutionLog, TaskAction, TaskStatus } from './types'

defineOptions({ name: 'ScheduledTasks' })

// ========== State ==========
const tasks = ref<ScheduledTask[]>([])
const loading = ref(false)
const activeStatus = ref<string>('ALL')
const toggleLoading = ref('')
const execLoading = ref('')

// Detail drawer
const detailVisible = ref(false)
const currentTask = ref<ScheduledTask | null>(null)
const executions = ref<TaskExecutionLog[]>([])
const executionsLoading = ref(false)
const expandedReports = ref<Set<string>>(new Set())

// Create dialog
const createVisible = ref(false)
const creating = ref(false)
const createFormRef = ref()
const createForm = reactive({
  taskName: '',
  threadPoolId: '',
  instanceId: '',
  cronExpression: '',
  action: 'LOG_ONLY' as TaskAction,
  description: '',
})

const createRules = {
  taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  threadPoolId: [{ required: true, message: '请输入目标线程池 ID', trigger: 'blur' }],
  instanceId: [{ required: true, message: '请输入目标实例地址（ip:port）', trigger: 'blur' }],
  cronExpression: [{ required: true, message: '请输入 Cron 表达式', trigger: 'blur' }],
  action: [{ required: true, message: '请选择执行策略', trigger: 'change' }],
}

// ========== Status Tabs ==========
const statusTabs = computed(() => {
  const counts: Record<string, number> = { ALL: tasks.value.length }
  for (const t of tasks.value) {
    counts[t.status] = (counts[t.status] || 0) + 1
  }
  return [
    { label: '全部', value: 'ALL', count: counts.ALL || 0 },
    { label: '已启用', value: 'ENABLED', count: counts.ENABLED || 0 },
    { label: '已停用', value: 'DISABLED', count: counts.DISABLED || 0 },
    { label: '运行中', value: 'RUNNING', count: counts.RUNNING || 0 },
    { label: '已暂停', value: 'PAUSED', count: counts.PAUSED || 0 },
    { label: '失败', value: 'FAILED', count: counts.FAILED || 0 },
  ]
})

const filteredTasks = computed(() => {
  if (activeStatus.value === 'ALL') return tasks.value
  return tasks.value.filter(t => t.status === activeStatus.value)
})

// ========== Data Loading ==========
onMounted(async () => {
  await fetchTasks()
})

async function fetchTasks() {
  loading.value = true
  try {
    const result: any = await scheduledTaskApi.list()
    tasks.value = Array.isArray(result) ? result : (result?.data ?? [])
  } catch {
    tasks.value = []
  } finally {
    loading.value = false
  }
}

async function loadExecutions(taskId: string) {
  executionsLoading.value = true
  try {
    const result: any = await scheduledTaskApi.getExecutions(taskId, 20)
    executions.value = Array.isArray(result) ? result : (result?.data ?? [])
  } catch {
    executions.value = []
  } finally {
    executionsLoading.value = false
  }
}

// ========== Actions ==========
function isTaskActive(status: string): boolean {
  return status === 'ENABLED' || status === 'RUNNING'
}

async function handleToggle(row: ScheduledTask) {
  const action = isTaskActive(row.status) ? '停用' : '启用'
  try {
    await ElMessageBox.confirm(
      `确定要${action}任务「${row.taskName}」吗？`,
      '确认操作',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    )
    toggleLoading.value = row.taskId
    await scheduledTaskApi.toggle(row.taskId)
    ElMessage.success(`${action}成功`)
    await fetchTasks()
    // If detail drawer is open, refresh it too
    if (detailVisible.value && currentTask.value?.taskId === row.taskId) {
      await loadTaskDetail(row.taskId)
    }
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  } finally {
    toggleLoading.value = ''
  }
}

async function handleExecuteNow(row: ScheduledTask) {
  try {
    await ElMessageBox.confirm(
      `确定要立即执行任务「${row.taskName}」吗？`,
      '确认执行',
      { confirmButtonText: '执行', cancelButtonText: '取消', type: 'info' }
    )
    execLoading.value = row.taskId
    await scheduledTaskApi.executeNow(row.taskId)
    ElMessage.success('任务已触发执行')
    await fetchTasks()
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error('执行失败')
    }
  } finally {
    execLoading.value = ''
  }
}

async function handleDelete(row: ScheduledTask) {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务「${row.taskName}」吗？删除后任务将不再执行。`,
      '确认删除',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'error' }
    )
    await scheduledTaskApi.delete(row.taskId)
    ElMessage.success('删除成功')
    if (detailVisible.value && currentTask.value?.taskId === row.taskId) {
      detailVisible.value = false
    }
    await fetchTasks()
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

async function handleRowClick(row: ScheduledTask) {
  await loadTaskDetail(row.taskId)
  detailVisible.value = true
}

async function loadTaskDetail(taskId: string) {
  try {
    const result: any = await scheduledTaskApi.getDetail(taskId)
    currentTask.value = result?.data ?? result
  } catch {
    currentTask.value = tasks.value.find(t => t.taskId === taskId) || null
  }
  await loadExecutions(taskId)
}

// ========== Create ==========
function openCreateDialog() {
  createForm.taskName = ''
  createForm.threadPoolId = ''
  createForm.instanceId = ''
  createForm.cronExpression = ''
  createForm.action = 'LOG_ONLY'
  createForm.description = ''
  createVisible.value = true
}

async function handleCreate() {
  try {
    await createFormRef.value?.validate()
  } catch {
    return
  }
  creating.value = true
  try {
    await scheduledTaskApi.create({
      taskName: createForm.taskName,
      threadPoolId: createForm.threadPoolId,
      instanceId: createForm.instanceId,
      cronExpression: createForm.cronExpression,
      action: createForm.action,
      description: createForm.description,
      autoAdjust: createForm.action === 'AUTO_ADJUST',
      notifyOnComplete: true,
      enabled: true,
      source: 'USER',
    })
    ElMessage.success('创建成功')
    createVisible.value = false
    await fetchTasks()
  } catch {
    ElMessage.error('创建失败')
  } finally {
    creating.value = false
  }
}

// ========== Report Toggle ==========
function toggleReport(logId: string) {
  if (expandedReports.value.has(logId)) {
    expandedReports.value.delete(logId)
  } else {
    expandedReports.value.add(logId)
  }
}

// ========== Formatting Helpers ==========
function formatTime(timeStr: string): string {
  if (!timeStr) return '-'
  try {
    const d = new Date(timeStr)
    if (isNaN(d.getTime())) return timeStr
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  } catch {
    return timeStr
  }
}

function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    ENABLED: '已启用',
    DISABLED: '已停用',
    RUNNING: '运行中',
    FAILED: '失败',
    PAUSED: '已暂停',
  }
  return map[status] || status
}

function getStatusClass(status: string): string {
  const map: Record<string, string> = {
    ENABLED: 'status-enabled',
    DISABLED: 'status-disabled',
    RUNNING: 'status-running',
    FAILED: 'status-failed',
    PAUSED: 'status-paused',
  }
  return map[status] || ''
}

function getActionLabel(action: string): string {
  const map: Record<string, string> = {
    LOG_ONLY: '仅分析',
    NOTIFY_ONLY: '分析+通知',
    AUTO_ADJUST: '自动调整',
  }
  return map[action] || action
}

function getActionTagType(action: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
    LOG_ONLY: 'info',
    NOTIFY_ONLY: 'primary',
    AUTO_ADJUST: 'warning',
  }
  return map[action] || 'info'
}
</script>

<style scoped>
.scheduled-tasks-page {
  max-width: 1400px;
}

/* ═══ Page Header ═══ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 20px 24px;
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

.create-btn {
  border-radius: 10px;
  font-weight: 500;
}

/* ═══ Filter Section ═══ */
.filter-section {
  margin-bottom: 20px;
  padding: 16px 24px;
  background: var(--bg-white);
  border-radius: 14px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
}

.status-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition-fast);
  user-select: none;
}

.status-tab:hover {
  background: var(--bg-color);
  color: var(--text-primary);
}

.status-tab.active {
  background: var(--primary-bg);
  color: var(--primary-color);
  font-weight: 600;
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-color);
  color: var(--text-tertiary);
}

.status-tab.active .tab-count {
  background: var(--primary-color);
  color: #fff;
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

.task-table :deep(.el-table__row) {
  cursor: pointer;
}

.main-card :deep(.el-table .el-table__row:hover td) {
  background-color: var(--primary-bg) !important;
}

/* ── Cell Styles ── */
.task-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-icon {
  color: var(--primary-color);
  flex-shrink: 0;
}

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

.cron-badge {
  font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
  font-size: 12px;
  color: var(--primary-color);
  background: var(--primary-bg);
  padding: 2px 8px;
  border-radius: 4px;
}

.time-text {
  font-size: 13px;
  color: var(--text-secondary);
}

.text-muted {
  color: var(--text-tertiary);
}

/* ── Status ── */
.status-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-dot.status-enabled {
  background: var(--success-color);
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.4);
}

.status-dot.status-disabled {
  background: var(--text-tertiary);
}

.status-dot.status-running {
  background: var(--primary-color);
  box-shadow: 0 0 6px rgba(99, 102, 241, 0.4);
  animation: pulse 1.5s ease-in-out infinite;
}

.status-dot.status-failed {
  background: var(--danger-color);
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);
}

.status-dot.status-paused {
  background: var(--warning-color);
}

.status-text {
  font-size: 13px;
  font-weight: 500;
}

.status-text.status-enabled { color: var(--success-color); }
.status-text.status-disabled { color: var(--text-tertiary); }
.status-text.status-running { color: var(--primary-color); }
.status-text.status-failed { color: var(--danger-color); }
.status-text.status-paused { color: var(--warning-color); }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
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

/* ── Empty State ── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 8px;
}

.empty-icon {
  color: var(--text-tertiary);
  opacity: 0.4;
}

.empty-text {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary);
}

.empty-desc {
  font-size: 13px;
  color: var(--text-tertiary);
}

/* ═══ Detail Drawer ═══ */
:deep(.el-drawer__body) {
  padding: 24px;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 28px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.detail-value {
  font-size: 14px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ── Execution Timeline ── */
.executions-loading,
.executions-empty {
  text-align: center;
  padding: 40px 0;
  color: var(--text-tertiary);
  font-size: 13px;
}

.execution-timeline {
  position: relative;
  padding-left: 20px;
}

.execution-timeline::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--border-color);
}

.execution-item {
  position: relative;
  padding-bottom: 20px;
  padding-left: 20px;
}

.execution-dot {
  position: absolute;
  left: -18px;
  top: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid;
}

.execution-dot.success {
  background: #d1fae5;
  border-color: var(--success-color);
}

.execution-dot.failed {
  background: #fee2e2;
  border-color: var(--danger-color);
}

.execution-content {
  background: var(--bg-color);
  border-radius: 10px;
  padding: 14px 16px;
}

.execution-item.is-failed .execution-content {
  background: #fef2f2;
}

.execution-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.execution-result {
  font-size: 13px;
  font-weight: 600;
}

.execution-result.success { color: var(--success-color); }
.execution-result.failed { color: var(--danger-color); }

.execution-duration {
  font-size: 12px;
  color: var(--text-tertiary);
  font-family: 'SF Mono', 'Fira Code', monospace;
  background: var(--bg-white);
  padding: 1px 6px;
  border-radius: 4px;
}

.execution-time {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-left: auto;
}

.execution-error {
  font-size: 13px;
  color: var(--danger-color);
  margin-top: 4px;
  padding: 6px 10px;
  background: var(--bg-white);
  border-radius: 6px;
}

.execution-adjust {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  font-size: 13px;
}

.adjust-detail {
  color: var(--text-secondary);
  font-size: 12px;
}

.execution-report {
  margin-top: 8px;
}

.report-content {
  margin-top: 8px;
  padding: 12px;
  background: var(--bg-white);
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
  white-space: pre-wrap;
  max-height: 300px;
  overflow-y: auto;
}

/* ═══ Create Dialog ═══ */
:deep(.el-dialog) {
  border-radius: 16px;
}
</style>
