import type { AgentMessage, ToolResultData } from './types'
import { TOOL_MAP, INTENT_MAP } from './types'

const uid = () => Math.random().toString(36).substring(2, 10)

export type PushFn = (msg: AgentMessage) => void
export type UpdateFn = (id: string, updater: (msg: AgentMessage) => AgentMessage) => void

export interface AgentContext {
  push: PushFn
  update: UpdateFn
  isCancelled: () => boolean
}

/**
 * AgentEngine — SSE streaming client for AI chat.
 *
 * Uses POST /api/anticipa-dashboard/ai/chat/stream
 * Fetch-based SSE for progressive UI updates with auth header support.
 *
 * Display strategy:
 *   - thinking, intent, tool_call, tool_result → NOT pushed as separate messages
 *   - tool results are accumulated and formatted as markdown
 *   - The final answer bubble contains: LLM text + tool result markdown
 *   - approval_required → pushed as a separate message (needs user interaction)
 *
 * SSE event types:
 *   intent            → {"content": "..."}           intent detection result
 *   thinking          → {"content": "..."}           AI thinking process
 *   answer / content  → {"text": "..."}              streaming text fragment
 *   tool_call         → {"toolName": "...", "params": {...}}  tool call notification
 *   tool_result       → {"toolName": "...", "summary": "...", "data": {...}} tool execution result
 *   approval_required → ApprovalRequest object       tool needs user approval (stream stays open)
 *   progress          → {"content": "..."}           progress update
 *   done              → {"content", "thinking", "sessionId"}  stream end
 *   error             → "error message string"       exception
 */
export type ApprovalCallback = (approvalRequest: any) => void

export class AgentEngine {
  private cancelled = false
  private abortController: AbortController | null = null
  private onPush: PushFn = () => {}
  private onUpdate: UpdateFn = () => {}
  private onApproval: ApprovalCallback = () => {}

  cancel() {
    this.cancelled = true
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
  }

  setHandlers(push: PushFn, update: UpdateFn, onApproval?: ApprovalCallback) {
    this.onPush = push
    this.onUpdate = update
    if (onApproval) this.onApproval = onApproval
  }

  async sendMessageStream(
    sessionId: string,
    message: string,
    push: PushFn,
    update: UpdateFn,
    onApprovalRequired?: ApprovalCallback,
  ): Promise<{ type: string; reply?: string; sessionId?: string }> {
    this.setHandlers(push, update, onApprovalRequired)
    this.cancelled = false
    this.abortController = new AbortController()

    // Get auth info
    let userId = 'anonymous'
    let token = ''
    try {
      const authData = JSON.parse(localStorage.getItem('auth') || '{}')
      userId = authData.username || 'anonymous'
      userId = authData.userInfo?.username || userId
      token = authData.token || ''
    } catch {}

    const body = { message, userId, sessionId: sessionId || undefined }

    try {
      const response = await fetch('/api/anticipa-dashboard/ai/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          token,
        },
        body: JSON.stringify(body),
        signal: this.abortController.signal,
      })

      if (!response.ok) throw new Error(`SSE request failed: ${response.status}`)
      if (!response.body) throw new Error('Response body is null')

      console.log('[AgentEngine] SSE 连接建立')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let currentEvent = ''
      let accumulatedReply = ''
      let returnedSessionId = ''
      let finalType = 'done'

      // Track streaming text message ID for updates
      let streamTextId = ''

      // Accumulated tool results for markdown rendering
      const toolResultSections: string[] = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (this.cancelled) break

        buffer += decoder.decode(value, { stream: true })

        // Parse SSE lines
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (this.cancelled) break

          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim()
          } else if (line.startsWith('data:')) {
            const dataStr = line.slice(5).trim()
            if (!dataStr) continue

            let data: any
            try {
              data = JSON.parse(dataStr)
            } catch {
              if (currentEvent === 'error') {
                push({
                  id: uid(),
                  sessionId,
                  role: 'assistant',
                  timestamp: Date.now(),
                  agentType: 'text',
                  content: `❌ ${dataStr}`,
                })
                finalType = 'error'
              }
              continue
            }

            // If data is a plain string, normalize to object
            if (typeof data === 'string') {
              if (currentEvent === 'thinking') {
                data = { content: data }
              } else if (currentEvent === 'answer' || currentEvent === 'content') {
                data = { text: data }
              }
            }

            // Capture sessionId from any event if present
            if (data.sessionId && !returnedSessionId) {
              returnedSessionId = data.sessionId
            }

            switch (currentEvent) {
              case 'intent': {
                const intentType = data.intent || data.type || 'CHAT'
                const intentInfo = INTENT_MAP[intentType]
                console.log('[AgentEngine] intent:', intentType, intentInfo?.label || intentType)
                break
              }

              case 'thinking': {
                // Don't push as a message — just log
                console.log('[AgentEngine] thinking:', (data.content || '').substring(0, 80))
                break
              }

              case 'tool_call': {
                const toolName = data.toolName || data.tool || data.name || ''
                const toolDef = TOOL_MAP.get(toolName)
                console.log('[AgentEngine] tool_call:', toolName)
                // Don't push as a message — accumulate for later
                toolResultSections.push(`**🔧 ${toolDef?.label || toolName}**`)
                break
              }

              case 'tool_result': {
                const toolName = data.toolName || data.tool || data.name || ''
                const toolDef = TOOL_MAP.get(toolName)
                const resultData = data.data || data.result || {}
                console.log('[AgentEngine] tool_result:', toolName, 'success=', data.success)
                // Format as markdown and accumulate
                const md = formatToolResultMarkdown(
                  toolDef?.label || toolName,
                  toolName,
                  data.summary || '',
                  resultData,
                )
                if (md) toolResultSections.push(md)
                break
              }

              case 'answer':
              case 'content': {
                const fragment = data.text || data.content || data.message || ''
                if (!fragment) break
                accumulatedReply += fragment

                // Build the full content: LLM answer + tool result markdown
                const fullContent = buildFullContent(accumulatedReply, toolResultSections)

                if (!streamTextId) {
                  streamTextId = 'stream-' + uid()
                  push({
                    id: streamTextId,
                    sessionId: returnedSessionId || sessionId,
                    role: 'assistant',
                    timestamp: Date.now(),
                    agentType: 'text',
                    content: fullContent,
                  })
                } else {
                  update(streamTextId, (msg) => ({
                    ...msg,
                    content: fullContent,
                  }))
                }
                break
              }

              case 'approval_required': {
                console.log('[AgentEngine] approval_required:', data)
                this.onApproval(data)
                break
              }

              case 'progress': {
                console.log('[AgentEngine] progress:', data.action || data)
                break
              }

              case 'done': {
                finalType = 'done'
                if (data.sessionId) returnedSessionId = data.sessionId
                streamTextId = ''
                toolResultSections.length = 0
                console.log('[AgentEngine] done, sessionId=', returnedSessionId, 'replyLength=', accumulatedReply.length)
                break
              }

              case 'error': {
                console.error('[AgentEngine] error:', data)
                push({
                  id: uid(),
                  sessionId: returnedSessionId || sessionId,
                  role: 'assistant',
                  timestamp: Date.now(),
                  agentType: 'text',
                  content: `❌ ${data.message || data.error || '请求出错'}`,
                })
                finalType = 'error'
                break
              }

              default: {
                console.warn('[AgentEngine] unknown event:', currentEvent, data)
                if (data.text || data.content || data.message) {
                  accumulatedReply += data.text || data.content || data.message || ''
                  const fullContent = buildFullContent(accumulatedReply, toolResultSections)
                  if (!streamTextId) {
                    streamTextId = 'stream-' + uid()
                    push({
                      id: streamTextId,
                      sessionId: returnedSessionId || sessionId,
                      role: 'assistant',
                      timestamp: Date.now(),
                      agentType: 'text',
                      content: fullContent,
                    })
                  } else {
                    update(streamTextId, (msg) => ({
                      ...msg,
                      content: fullContent,
                    }))
                  }
                }
              }
            }
          }
        }
      }

      if (this.cancelled) {
        console.log('[AgentEngine] 流已取消')
        return { type: 'cancelled' }
      }

      console.log('[AgentEngine] SSE 流结束, type=', finalType, 'sessionId=', returnedSessionId)
      return {
        type: finalType,
        reply: accumulatedReply || undefined,
        sessionId: returnedSessionId || undefined,
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return { type: 'cancelled' }
      console.error('[AgentEngine] SSE 流异常:', err)
      throw err
    }
  }
}

/**
 * Build the full message content: LLM text answer + tool result markdown sections.
 */
function buildFullContent(reply: string, toolSections: string[]): string {
  if (toolSections.length === 0) return reply
  // Append tool result sections after the LLM answer
  return reply + '\n\n---\n\n' + toolSections.join('\n\n')
}

/**
 * Format tool result data as markdown string for rendering in the answer bubble.
 */
function formatToolResultMarkdown(
  title: string,
  toolName: string,
  summary: string,
  data: any,
): string {
  if (!data || typeof data !== 'object') {
    return summary ? `> ${summary}` : ''
  }

  const parts: string[] = []

  // 查询线程池状态 → metric display
  if (toolName === 'query_thread_pool') {
    const queueUsage = data.queueUsagePercent || 0
    const activeCount = data.activeCount || 0
    const maxPool = data.maximumPoolSize || 1
    const activePercent = Math.round((activeCount / maxPool) * 100)
    parts.push(`| 指标 | 值 | 状态 |`)
    parts.push(`|---|---|---|`)
    parts.push(`| 活跃线程 | ${activeCount}/${maxPool} | ${activePercent > 80 ? '🔴 危险' : activePercent > 50 ? '🟡 警告' : '🟢 正常'} |`)
    parts.push(`| 队列使用率 | ${queueUsage}% | ${queueUsage > 80 ? '🔴 危险' : queueUsage > 50 ? '🟡 警告' : '🟢 正常'} |`)
    if (data.rejectCount) parts.push(`| 拒绝次数 | ${data.rejectCount} | |`)
    if (data.queueSize !== undefined && data.queueCapacity) {
      parts.push(`| 队列大小 | ${data.queueSize}/${data.queueCapacity} | |`)
    }
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 调整线程池 / 修改配置文件 → comparison table
  if ((toolName === 'adjust_thread_pool' || toolName === 'update_thread_pool_config') && data.before && data.after) {
    const before = data.before
    const after = data.after
    const changed = Object.keys(after).filter(k => before[k] !== undefined && after[k] !== before[k])
    if (changed.length > 0) {
      parts.push(`| 参数 | 修改前 | 修改后 | 变化 |`)
      parts.push(`|---|---|---|---|`)
      for (const k of changed) {
        const oldV = before[k]
        const newV = after[k]
        const diff = typeof newV === 'number' && typeof oldV === 'number'
          ? (newV > oldV ? '+' : '') + (newV - oldV) : ''
        parts.push(`| ${k} | ${oldV} | ${newV} | ${diff} |`)
      }
    }
    if (data.affectedInstanceCount) {
      parts.push(`\n影响实例数: ${data.affectedInstanceCount}`)
    }
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 线程池列表 → table
  if (toolName === 'list_thread_pools') {
    const poolIds: string[] = data.poolIds || []
    if (poolIds.length > 0) {
      parts.push(`| 序号 | 线程池 ID |`)
      parts.push(`|---|---|`)
      poolIds.forEach((id, i) => parts.push(`| ${i + 1} | ${id} |`))
    }
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 实例线程池列表 → table（含运行时指标摘要）
  if (toolName === 'list_instance_thread_pools') {
    const pools: any[] = data.pools || []
    if (pools.length > 0) {
      parts.push(`| 序号 | 线程池 ID | 核心线程 | 最大线程 | 活跃线程 | 队列使用 | 完成任务 |`)
      parts.push(`|---|---|---|---|---|---|---|`)
      pools.forEach((pool, i) => {
        const queueInfo = pool.queueSize != null ? `${pool.queueSize}/${pool.queueCapacity}` : '-'
        parts.push(`| ${i + 1} | ${pool.poolId} | ${pool.corePoolSize ?? '-'} | ${pool.maximumPoolSize ?? '-'} | ${pool.activeCount ?? '-'} | ${queueInfo} | ${pool.completedTaskCount ?? '-'} |`)
      })
    }
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 实例列表 → table
  if (toolName === 'list_instances') {
    const instances: any[] = data.instances || []
    if (instances.length > 0) {
      parts.push(`| 实例 ID | 应用名 | 状态 | 线程池 |`)
      parts.push(`|---|---|---|---|`)
      for (const inst of instances) {
        const statusIcon = inst.status === 'ONLINE' ? '🟢' : '🔴'
        parts.push(`| ${inst.instanceId} | ${inst.appName} | ${statusIcon} ${inst.status} | ${(inst.threadPoolIds || []).join(', ')} |`)
      }
    }
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 趋势分析 → summary display
  if (toolName === 'analyze_trends') {
    parts.push(`| 统计项 | 值 |`)
    parts.push(`|---|---|`)
    parts.push(`| 线程池 | ${data.threadPoolId || '-'} |`)
    parts.push(`| 记录数 | ${data.recordCount || 0} |`)
    parts.push(`| 平均活跃线程 | ${data.avgActiveCount || 0} |`)
    parts.push(`| 最大活跃线程 | ${data.maxActiveCount || 0} |`)
    parts.push(`| 平均队列使用率 | ${data.avgQueueUsagePercent || 0}% |`)
    parts.push(`| 最大队列使用率 | ${data.maxQueueUsagePercent || 0}% |`)
    parts.push(`| 总拒绝次数 | ${data.totalRejectCount || 0} |`)
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 定时任务列表 → table
  if (toolName === 'list_scheduled_tasks') {
    const tasks = Array.isArray(data.tasks) ? data.tasks : []
    if (tasks.length > 0) {
      parts.push(`| 任务名 | 线程池 | Cron | 状态 |`)
      parts.push(`|---|---|---|---|`)
      for (const t of tasks) {
        const statusIcon = t.enabled ? '🟢' : '⏸️'
        parts.push(`| ${t.taskName || t.taskId} | ${t.threadPoolId || '-'} | ${t.cronExpression || '-'} | ${statusIcon} ${t.status || '-'} |`)
      }
    } else {
      parts.push('暂无定时任务')
    }
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // 历史数据 → brief summary
  if (toolName === 'query_history') {
    const records = Array.isArray(data.records) ? data.records : []
    parts.push(`共 ${records.length} 条历史记录`)
    if (summary) parts.unshift(`> ${summary}`)
    return parts.join('\n')
  }

  // Default fallback
  if (summary) return `> ${summary}`
  return ''
}
