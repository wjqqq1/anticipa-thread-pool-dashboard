// ============================
// Agent Message Types
// ============================

/** Tool definition */
export interface AgentTool {
  name: string
  label: string
  icon: string
  color: string
  description: string
}

/** Tool call status */
export type ToolStatus = 'pending' | 'running' | 'completed' | 'failed'

/** Tool call data attached to a message */
export interface ToolCallData {
  name: string
  label: string
  params: Record<string, any>
  status: ToolStatus
  icon: string
  color: string
  startTime: number
  endTime?: number
  errorMessage?: string
}

/** Row in a result table */
export interface ResultTableRow {
  cells: (string | number)[]
  highlight?: boolean
  status?: 'success' | 'warning' | 'danger'
}

/** Result table */
export interface ResultTable {
  headers: string[]
  rows: ResultTableRow[]
  title?: string
}

/** Metric gauge / progress */
export interface ResultMetric {
  label: string
  value: number
  max: number
  unit: string
  status: 'success' | 'warning' | 'danger'
  color: string
}

/** Comparison item */
export interface ComparisonItem {
  label: string
  oldValue: string
  newValue: string
  status: 'success' | 'warning' | 'danger'
  diff: string
}

/** Structured result data */
export interface ToolResultData {
  type: 'table' | 'metric' | 'comparison' | 'history' | 'summary' | 'taskList' | 'configUpdate'
  title: string
  description?: string
  table?: ResultTable
  metrics?: ResultMetric[]
  comparisons?: ComparisonItem[]
  history?: { time: string; value: number }[]
  /** 趋势摘要数据（analyze_trends 返回） */
  summary?: TrendSummary
  /** 定时任务列表（list_scheduled_tasks 返回） */
  taskList?: TaskListItem[]
  /** 配置文件更新结果（update_thread_pool_config 返回） */
  configUpdate?: {
    threadPoolId: string
    dataId: string
    group: string
    affectedInstanceCount: number
    before: Record<string, any>
    after: Record<string, any>
  }
}

/** 趋势摘要统计 */
export interface TrendSummary {
  threadPoolId: string
  recordCount: number
  avgActiveCount: number
  maxActiveCount: number
  avgPoolSize: number
  maxPoolSize: number
  avgQueueUsagePercent: number
  maxQueueUsagePercent: number
  totalRejectCount: number
}

/** 定时任务列表项 */
export interface TaskListItem {
  taskId: string
  taskName: string
  threadPoolId: string
  cronExpression: string
  action: string
  status: string
  enabled: boolean
  source: string
  nextExecTime: string
}

/** 定时任务详情 */
export interface ScheduledTask {
  taskId: string
  taskName: string
  description: string
  threadPoolId: string
  instanceId: string
  cronExpression: string
  enabled: boolean
  action: TaskAction
  notifyOnComplete: boolean
  notifyWebhookUrl: string
  autoAdjust: boolean
  status: TaskStatus
  lastExecTime: string
  nextExecTime: string
  createdAt: string
  updatedAt: string
  source: string
}

export type TaskAction = 'LOG_ONLY' | 'NOTIFY_ONLY' | 'AUTO_ADJUST'
export type TaskStatus = 'ENABLED' | 'DISABLED' | 'RUNNING' | 'FAILED' | 'PAUSED'

/** 定时任务执行日志 */
export interface TaskExecutionLog {
  logId: string
  taskId: string
  taskName: string
  threadPoolId: string
  startTime: string
  endTime: string
  durationMs: number
  result: string
  errorMessage: string
  analysisReport: string
  action: string
  adjusted: boolean
  adjustDetail: string
  notified: boolean
  notifyResult: string
  createdAt: string
}

/** Risk level */
export type RiskLevel = 'low' | 'medium' | 'high'

/** Approval param change */
export interface ApprovalParam {
  name: string
  label: string
  oldValue: string | number
  newValue: string | number
  type: 'increase' | 'decrease' | 'change'
  unit?: string
}

/** Approval card data */
export interface ApprovalData {
  id: string
  title: string
  serviceName: string
  action: string
  params: ApprovalParam[]
  risk: RiskLevel
  riskTips: string[]
  reasoning: string
  status: 'pending' | 'approved' | 'rejected' | 'modified' | 'timeout'
  timeoutAt: number
}

/** Intent data carried by intent events */
export interface IntentData {
  type: string
  label: string
}

/** Agent step type */
export type AgentStepType = 'intent' | 'thinking' | 'tool_call' | 'tool_result' | 'approval' | 'text'

/** Thinking state */
export interface ThinkingData {
  step: number
  content: string
}

/** Agent message wrapper for display */
export interface AgentMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  timestamp: number
  agentType: AgentStepType
  content?: string
  toolCall?: ToolCallData
  toolResult?: ToolResultData
  approval?: ApprovalData
  thinking?: ThinkingData
  textStream?: string
}

/** Intent type → Chinese label mapping */
export const INTENT_MAP: Record<string, { label: string }> = {
  QUERY:          { label: '查询' },
  ADJUST:         { label: '调整' },
  DIAGNOSE:       { label: '诊断' },
  OPTIMIZE:       { label: '优化' },
  SCHEDULE_TASK:  { label: '调度' },
  BATCH_OPERATE:  { label: '批量' },
  EXPLAIN:        { label: '解释' },
  CHAT:           { label: '对话' },
}

// ============================
// Available Tools
// ============================

export const AVAILABLE_TOOLS: AgentTool[] = [
  { name: 'query_thread_pool', label: '查询线程池状态', icon: 'Search', color: '#6366f1', description: '获取线程池当前配置和运行状态' },
  { name: 'list_thread_pools', label: '列举线程池', icon: 'List', color: '#8b5cf6', description: '列出所有可用的线程池 ID' },
  { name: 'list_instance_thread_pools', label: '查询实例线程池', icon: 'Grid', color: '#7c3aed', description: '查询指定实例上的线程池列表及运行指标' },
  { name: 'list_instances', label: '查询实例列表', icon: 'Monitor', color: '#3b82f6', description: '查询所有服务实例信息' },
  { name: 'query_history', label: '查询历史指标', icon: 'Histogram', color: '#0ea5e9', description: '查询线程池历史运行指标数据' },
  { name: 'analyze_trends', label: '趋势分析', icon: 'TrendCharts', color: '#14b8a6', description: '分析线程池运行趋势与摘要统计' },
  { name: 'check_logs_exists', label: '检查日志数据', icon: 'CircleCheck', color: '#06b6d4', description: '检查线程池是否存在历史运行日志' },
  { name: 'adjust_thread_pool', label: '调整线程池配置', icon: 'Setting', color: '#f59e0b', description: '修改线程池参数配置（需审批）' },
  { name: 'update_thread_pool_config', label: '修改线程池配置文件', icon: 'EditPen', color: '#e11d48', description: '修改 Nacos 配置文件（持久化，需审批）' },
  { name: 'create_scheduled_task', label: '创建定时任务', icon: 'Timer', color: '#ec4899', description: '创建定时分析任务' },
  { name: 'list_scheduled_tasks', label: '查询定时任务', icon: 'List', color: '#a855f7', description: '查询所有定时巡检任务' },
  { name: 'delete_scheduled_task', label: '删除定时任务', icon: 'Delete', color: '#ef4444', description: '删除指定的定时任务' },
  { name: 'pause_scheduled_task', label: '暂停定时任务', icon: 'VideoPause', color: '#f97316', description: '暂停定时任务的调度' },
  { name: 'resume_scheduled_task', label: '恢复定时任务', icon: 'VideoPlay', color: '#22c55e', description: '恢复暂停的定时任务' },
  { name: 'query_task_logs', label: '查询任务日志', icon: 'Document', color: '#6366f1', description: '查询定时任务执行日志' },
]

export const TOOL_MAP = new Map(AVAILABLE_TOOLS.map(t => [t.name, t]))
