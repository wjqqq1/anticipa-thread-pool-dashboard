import type { AgentMessage, ApprovalData, ToolCallData, ToolResultData } from './types'
import { TOOL_MAP } from './types'

// Generate unique IDs
const uid = () => Math.random().toString(36).substring(2, 10)

// Simulate delay
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

type PushFn = (msg: AgentMessage) => void
type UpdateFn = (id: string, updater: (msg: AgentMessage) => AgentMessage) => void

/**
 * Available agent scenarios that simulate different ReAct loops.
 * Each scenario returns an async function that pushes messages.
 */
const scenarios: Record<string, (sessionId: string, push: PushFn, update: UpdateFn) => Promise<void>> = {
  'optimize': async (sessionId, push, update) => {
    const tool1 = TOOL_MAP.get('getPoolStatus')!
    const tool2 = TOOL_MAP.get('analyzeQueue')!
    const tool3 = TOOL_MAP.get('adjustPool')!

    // Step 1: Thinking
    const think1Id = uid()
    push({
      id: think1Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 1, content: '正在查询 user-service 线程池当前状态...' },
    })
    await sleep(1200)

    // Step 2: Tool call — getPoolStatus
    const tc1Id = uid()
    push({
      id: tc1Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_call',
      toolCall: { name: tool1.name, label: tool1.label, params: { serviceName: 'user-service', threadPoolId: 'tp-user-1' }, status: 'running', icon: tool1.icon, color: tool1.color, startTime: Date.now() },
    })
    await sleep(800)

    // Update tool call to completed
    update(tc1Id, (m) => ({
      ...m,
      toolCall: { ...m.toolCall!, status: 'completed', endTime: Date.now() },
    }))

    // Step 3: Tool result — status table
    await sleep(300)
    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_result',
      toolResult: {
        type: 'table', title: 'user-service 线程池状态',
        description: '当前配置及健康检查结果',
        table: {
          headers: ['参数', '当前值', '建议值', '状态'],
          rows: [
            { cells: ['corePoolSize', '4', '8', '不足'], status: 'warning' },
            { cells: ['maximumPoolSize', '8', '16', '不足'], status: 'warning' },
            { cells: ['queueCapacity', '2000', '5000', '偏低'], status: 'warning' },
            { cells: ['workQueue', 'ArrayBlockingQueue', 'LinkedBlockingQueue', '建议更换'], status: 'info' as any },
            { cells: ['rejectedHandler', 'AbortPolicy', 'CallerRunsPolicy', '建议更换'], status: 'info' as any },
            { cells: ['rejectCount(1h)', '5', '0', '有拒绝'], status: 'danger' },
          ],
        },
      },
    })
    await sleep(500)

    // Step 4: Thinking
    const think2Id = uid()
    push({
      id: think2Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 2, content: '正在分析队列使用情况和历史指标...' },
    })
    await sleep(1000)

    // Step 5: Tool call — analyzeQueue
    const tc2Id = uid()
    push({
      id: tc2Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_call',
      toolCall: { name: tool2.name, label: tool2.label, params: { serviceName: 'user-service' }, status: 'running', icon: tool2.icon, color: tool2.color, startTime: Date.now() },
    })
    await sleep(700)

    update(tc2Id, (m) => ({
      ...m,
      toolCall: { ...m.toolCall!, status: 'completed', endTime: Date.now() },
    }))

    // Step 6: Tool result — queue metrics
    await sleep(200)
    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_result',
      toolResult: {
        type: 'metric', title: '队列使用分析',
        description: '当前队列压力评估',
        metrics: [
          { label: '队列使用率', value: 78, max: 100, unit: '%', status: 'warning', color: '#f59e0b' },
          { label: '平均响应时间', value: 45, max: 200, unit: 'ms', status: 'success', color: '#10b981' },
          { label: '峰值队列积压', value: 1200, max: 2000, unit: '条', status: 'warning', color: '#f59e0b' },
          { label: '拒绝率趋势', value: 0.25, max: 1, unit: '%', status: 'danger', color: '#ef4444' },
        ],
      },
    })
    await sleep(400)

    // Step 7: Thinking and comparison
    const think3Id = uid()
    push({
      id: think3Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 3, content: '正在评估参数调整方案，请稍候...' },
    })
    await sleep(800)

    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_result',
      toolResult: {
        type: 'comparison', title: '参数调整对比',
        description: '调整前后效果预估',
        comparisons: [
          { label: '核心线程数', oldValue: '4', newValue: '8', status: 'success', diff: '+100%' },
          { label: '最大线程数', oldValue: '8', newValue: '16', status: 'success', diff: '+100%' },
          { label: '队列容量', oldValue: '2,000', newValue: '5,000', status: 'success', diff: '+150%' },
          { label: '队列类型', oldValue: 'ArrayBlockingQueue', newValue: 'LinkedBlockingQueue', status: 'success', diff: '更换' },
        ],
      },
    })
    await sleep(300)

    // Step 8: Thinking again
    const think4Id = uid()
    push({
      id: think4Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 4, content: 'SafetyGuard 正在进行风险评估...' },
    })
    await sleep(600)

    // Step 9: Approval card (core!)
    const approvalId = uid()
    const timeoutMs = 60000
    push({
      id: approvalId, sessionId, role: 'system', timestamp: Date.now(),
      agentType: 'approval',
      approval: {
        id: approvalId,
        title: '调整线程池配置',
        serviceName: 'user-service',
        action: 'adjustPool',
        params: [
          { name: 'corePoolSize', label: '核心线程数', oldValue: 4, newValue: 8, type: 'increase' },
          { name: 'maximumPoolSize', label: '最大线程数', oldValue: 8, newValue: 16, type: 'increase' },
          { name: 'queueCapacity', label: '队列容量', oldValue: 2000, newValue: 5000, type: 'increase' },
          { name: 'workQueue', label: '队列类型', oldValue: 'ArrayBlockingQueue', newValue: 'LinkedBlockingQueue', type: 'change' },
        ],
        risk: 'medium',
        riskTips: [
          '核心线程数翻倍可能导致内存开销增加约 15%',
          '队列容量增大可能影响极端情况下的响应时间',
          '建议在业务低峰期执行此操作',
        ],
        reasoning: '当前 user-service 线程池配置已无法满足业务高峰期需求。过去1小时内观察到5次任务拒绝，队列使用率峰值达到 60%。核心线程数从4提升到8可提高吞吐量，队列容量增加到5000可为突发流量提供缓冲。LinkedBlockingQueue 相比 ArrayBlockingQueue 在高并发场景下具有更好的性能表现。',
        status: 'pending',
        timeoutAt: Date.now() + timeoutMs,
      },
    })

    // Wait for approval (will be resolved by user interaction)
    // The scenario pauses here until user acts
    // We'll use a promise that resolves from outside
  },

  'analyze': async (sessionId, push, update) => {
    const tool1 = TOOL_MAP.get('getPoolStatus')!
    const tool5 = TOOL_MAP.get('getRecommendation')!

    const think1Id = uid()
    push({
      id: think1Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 1, content: '正在查询 order-service 线程池状态...' },
    })
    await sleep(1000)

    const tc1Id = uid()
    push({
      id: tc1Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_call',
      toolCall: { name: tool1.name, label: tool1.label, params: { serviceName: 'order-service', threadPoolId: 'tp-order-1' }, status: 'running', icon: tool1.icon, color: tool1.color, startTime: Date.now() },
    })
    await sleep(600)
    update(tc1Id, (m) => ({ ...m, toolCall: { ...m.toolCall!, status: 'completed', endTime: Date.now() } }))

    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_result',
      toolResult: {
        type: 'table', title: 'order-service 线程池状态',
        table: {
          headers: ['参数', '当前值', '健康状态'],
          rows: [
            { cells: ['corePoolSize', '10', '✅ 正常'], status: 'success' },
            { cells: ['maximumPoolSize', '20', '✅ 正常'], status: 'success' },
            { cells: ['queueCapacity', '10000', '⚠️ 偏高'], status: 'warning' },
            { cells: ['queueUsage', '34%', '⚠️ 需关注'], status: 'warning' },
            { cells: ['rejectCount', '12', '🔴 过高'], status: 'danger' },
          ],
        },
      },
    })
    await sleep(400)

    const think2Id = uid()
    push({
      id: think2Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 2, content: '正在生成优化建议...' },
    })
    await sleep(800)

    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_result',
      toolResult: {
        type: 'history', title: '近期拒绝趋势',
        description: '过去24小时拒绝次数分布',
        history: [
          { time: '00:00', value: 0 },
          { time: '04:00', value: 0 },
          { time: '08:00', value: 1 },
          { time: '10:00', value: 3 },
          { time: '12:00', value: 5 },
          { time: '14:00', value: 8 },
          { time: '16:00', value: 12 },
          { time: '18:00', value: 10 },
          { time: '20:00', value: 6 },
          { time: '22:00', value: 2 },
        ],
      },
    })
    await sleep(300)

    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'text',
      content: `## order-service 分析报告\n\n### 主要发现\n1. **线程池配置基本合理** — 核心线程10/最大线程20的配置能够应对大部分场景\n2. **队列使用率 34%** — 在可接受范围内，但需要关注增长趋势\n3. **拒绝次数偏高** — 过去24小时累计拒绝12次，集中在14:00-18:00高峰期\n\n### 优化建议\n1. 将 maxPoolSize 从 20 调整到 25，增加高峰期处理能力\n2. 考虑将拒绝策略从 AbortPolicy 改为 CallerRunsPolicy，避免直接丢弃任务\n3. 建议设置队列使用率超过 70% 时触发告警`,
    })
  },

  'history': async (sessionId, push, update) => {
    const tool4 = TOOL_MAP.get('getHistoryMetrics')!
    const tool5 = TOOL_MAP.get('getRecommendation')!

    const think1Id = uid()
    push({
      id: think1Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'thinking', thinking: { step: 1, content: '正在获取 payment-service 历史运行指标...' },
    })
    await sleep(900)

    const tc1Id = uid()
    push({
      id: tc1Id, sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_call',
      toolCall: { name: tool4.name, label: tool4.label, params: { serviceName: 'payment-service', period: '7d' }, status: 'running', icon: tool4.icon, color: tool4.color, startTime: Date.now() },
    })
    await sleep(600)
    update(tc1Id, (m) => ({ ...m, toolCall: { ...m.toolCall!, status: 'completed', endTime: Date.now() } }))

    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'tool_result',
      toolResult: {
        type: 'metric', title: 'payment-service 历史指标',
        description: '过去7天关键指标趋势',
        metrics: [
          { label: '平均活跃线程', value: 65, max: 100, unit: '%', status: 'warning', color: '#f59e0b' },
          { label: '峰值TPS', value: 1200, max: 2000, unit: 'req/s', status: 'success', color: '#10b981' },
          { label: 'P99响应时间', value: 180, max: 500, unit: 'ms', status: 'success', color: '#10b981' },
          { label: '错误率', value: 0.02, max: 1, unit: '%', status: 'success', color: '#10b981' },
        ],
      },
    })
    await sleep(300)

    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'text',
      content: `## payment-service 健康报告\n\n### 整体评估: ✅ 健康\n\n过去7天运行稳定，各项指标在正常范围内。\n\n| 指标 | 当前值 | 状态 |\n|------|--------|------|\n| 可用性 | 99.97% | ✅ |\n| 平均响应时间 | 45ms | ✅ |\n| P99响应时间 | 180ms | ✅ |\n| 错误率 | 0.02% | ✅ |\n\n无需调整，继续保持当前配置。`,
    })
  },
}

// ============================
// Agent Engine
// ============================

export interface AgentContext {
  /** Push a new message */
  push: PushFn
  /** Update an existing message by ID */
  update: UpdateFn
  /** Check if the agent should stop */
  isCancelled: () => boolean
  /** Wait for approval resolution */
  waitForApproval: (approvalId: string) => Promise<'approved' | 'rejected' | 'modified' | 'timeout'>
  /** Get modified params from user */
  getModifiedParams: () => Record<string, any> | null
}

export class AgentEngine {
  private cancelled = false
  private approvalResolve: ((v: 'approved' | 'rejected' | 'modified' | 'timeout') => void) | null = null
  private modifiedParams: Record<string, any> | null = null
  private onPush: PushFn = () => {}
  private onUpdate: UpdateFn = () => {}

  cancel() {
    this.cancelled = true
    if (this.approvalResolve) {
      this.approvalResolve('timeout')
      this.approvalResolve = null
    }
  }

  resolveApproval(result: 'approved' | 'rejected' | 'modified' | 'timeout', params?: Record<string, any>) {
    this.modifiedParams = params || null
    if (this.approvalResolve) {
      this.approvalResolve(result)
      this.approvalResolve = null
    }
  }

  getContext(sessionId: string): AgentContext {
    return {
      push: (msg) => { if (!this.cancelled) this.onPush(msg) },
      update: (id, updater) => { if (!this.cancelled) this.onUpdate(id, updater) },
      isCancelled: () => this.cancelled,
      waitForApproval: () => new Promise((resolve) => {
        this.approvalResolve = resolve
      }),
      getModifiedParams: () => this.modifiedParams,
    }
  }

  setHandlers(push: PushFn, update: UpdateFn) {
    this.onPush = push
    this.onUpdate = update
  }

  async runScenario(
    sessionId: string,
    scenarioType: string,
    push: PushFn,
    update: UpdateFn,
  ) {
    this.cancelled = false
    this.approvalResolve = null
    this.modifiedParams = null
    this.setHandlers(push, update)

    const scenario = scenarios[scenarioType]
    if (!scenario) return

    await scenario(sessionId, push, update)

    // If the scenario ended and we're waiting for approval, nothing more happens
    // The approval resolve is called from the UI
  }

  /** Determine which scenario to run based on user message */
  static detectScenario(message: string): string {
    const keywords: [RegExp, string][] = [
      [/优化|调优|调整|修改|扩容/, 'optimize'],
      [/分析|评估|检查|状态/, 'analyze'],
      [/历史|过去|近期|趋势|报告/, 'history'],
    ]
    for (const [regex, scenario] of keywords) {
      if (regex.test(message)) return scenario
    }
    return 'analyze'
  }
}

/** Simulate a complete agent cycle with post-approval continuation */
export async function continueAfterApproval(
  sessionId: string,
  approvalResult: 'approved' | 'rejected' | 'modified',
  push: PushFn,
  update: UpdateFn,
) {
  if (approvalResult === 'rejected') {
    push({
      id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
      agentType: 'text',
      content: `已取消配置变更操作。当前配置保持不变。如果您有其他优化需求，请随时告诉我。`,
    })
    return
  }

  // Execute the adjustPool tool
  const tool3 = TOOL_MAP.get('adjustPool')!
  const tc3Id = uid()
  push({
    id: tc3Id, sessionId, role: 'assistant', timestamp: Date.now(),
    agentType: 'tool_call',
    toolCall: {
      name: tool3.name, label: tool3.label,
      params: { serviceName: 'user-service', action: approvalResult === 'modified' ? 'apply-with-modifications' : 'apply' },
      status: 'running', icon: tool3.icon, color: tool3.color, startTime: Date.now(),
    },
  })
  await sleep(1500)

  update(tc3Id, (m) => ({
    ...m,
    toolCall: { ...m.toolCall!, status: 'completed', endTime: Date.now() },
  }))

  await sleep(300)

  // Final summary
  push({
    id: uid(), sessionId, role: 'assistant', timestamp: Date.now(),
    agentType: 'text',
    content: `## ✅ 配置变更完成\n\n线程池配置已${approvalResult === 'modified' ? '按修改方案' : ''}成功更新！\n\n### 变更摘要\n| 参数 | 旧值 | 新值 |\n|------|------|------|\n| corePoolSize | 4 | 8 |\n| maximumPoolSize | 8 | 16 |\n| queueCapacity | 2000 | 5000 |\n| workQueue | ArrayBlockingQueue | LinkedBlockingQueue |\n\n### 后续建议\n1. 观察 24 小时，关注队列使用率和拒绝次数变化\n2. 如性能提升明显，可考虑对其他服务进行类似优化\n3. 建议设置 Grafana 告警：队列使用率 > 70% 时通知`,
  })
}
