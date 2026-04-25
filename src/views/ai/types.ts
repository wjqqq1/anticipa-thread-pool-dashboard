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
  type: 'table' | 'metric' | 'comparison' | 'history'
  title: string
  description?: string
  table?: ResultTable
  metrics?: ResultMetric[]
  comparisons?: ComparisonItem[]
  history?: { time: string; value: number }[]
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

/** Agent step type */
export type AgentStepType = 'thinking' | 'tool_call' | 'tool_result' | 'approval' | 'text'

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

// ============================
// Available Tools
// ============================

export const AVAILABLE_TOOLS: AgentTool[] = [
  { name: 'getPoolStatus', label: '查询线程池状态', icon: 'Search', color: '#6366f1', description: '获取线程池当前配置和运行状态' },
  { name: 'analyzeQueue', label: '分析队列使用', icon: 'DataLine', color: '#10b981', description: '分析线程池队列积压和使用率' },
  { name: 'getHistoryMetrics', label: '获取历史指标', icon: 'Histogram', color: '#3b82f6', description: '获取线程池历史运行指标数据' },
  { name: 'adjustPool', label: '调整线程池配置', icon: 'Setting', color: '#f59e0b', description: '修改线程池参数配置' },
  { name: 'getRecommendation', label: '获取优化建议', icon: 'Lightning', color: '#8b5cf6', description: '基于运行数据生成优化建议' },
]

export const TOOL_MAP = new Map(AVAILABLE_TOOLS.map(t => [t.name, t]))
