import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { ChatSession } from '@/types'
import type { AgentMessage, ApprovalParam } from '@/views/ai/types'
import { aiApi } from '@/api'
import { AgentEngine } from '@/views/ai/agent-engine'

const STORAGE_KEY_SESSIONS = 'ai-chat-sessions'
const STORAGE_KEY_CURRENT = 'ai-chat-current-session'
const STORAGE_KEY_MESSAGES_PREFIX = 'ai-chat-messages-'

/** Maximum localStorage size per session (in characters) — roughly 2 MB */
const MAX_MESSAGES_STORAGE_SIZE = 2_000_000

export const useChatStore = defineStore('chat', () => {
  const sessions = ref<ChatSession[]>([])
  const currentSessionId = ref<string>('')
  const messages = ref<AgentMessage[]>([])
  const sending = ref(false)
  const awaitingApproval = ref(false)
  const approvalMessageId = ref<string | null>(null)

  // SSE streaming engine instance
  const engine = new AgentEngine()

  const currentSession = computed(() => sessions.value.find(s => s.sessionId === currentSessionId.value))

  // ── localStorage persistence ──

  function saveSessionsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions.value))
      localStorage.setItem(STORAGE_KEY_CURRENT, currentSessionId.value)
    } catch { /* ignore quota errors */ }
  }

  function loadSessionsFromStorage(): { sessions: ChatSession[], currentId: string } {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SESSIONS)
      const currentId = localStorage.getItem(STORAGE_KEY_CURRENT) || ''
      const parsed = raw ? JSON.parse(raw) : []
      return { sessions: Array.isArray(parsed) ? parsed : [], currentId }
    } catch {
      return { sessions: [], currentId: '' }
    }
  }

  // ── Full message persistence (preserves rich types: approval, tool_call, etc.) ──

  function saveMessagesToStorage(sessionId: string) {
    if (!sessionId || messages.value.length === 0) return
    try {
      const key = STORAGE_KEY_MESSAGES_PREFIX + sessionId
      // Strip textStream (transient streaming state) before persisting
      const cleanMessages = messages.value.map(m => {
        const { textStream, ...rest } = m
        return rest as AgentMessage
      })
      const json = JSON.stringify(cleanMessages)
      // Skip saving if data is too large to avoid quota errors
      if (json.length > MAX_MESSAGES_STORAGE_SIZE) {
        console.warn(`[chat] Message data for session ${sessionId} too large (${json.length} chars), skipping localStorage save`)
        return
      }
      localStorage.setItem(key, json)
    } catch (e) {
      console.warn('[chat] Failed to save messages to localStorage:', e)
    }
  }

  function loadMessagesFromStorage(sessionId: string): AgentMessage[] | null {
    if (!sessionId) return null
    try {
      const key = STORAGE_KEY_MESSAGES_PREFIX + sessionId
      const raw = localStorage.getItem(key)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed) || parsed.length === 0) return null

      // Reset any pending approvals to 'timeout' — they are no longer valid
      return parsed.map((m: AgentMessage) => {
        if (m.agentType === 'approval' && m.approval && m.approval.status === 'pending') {
          return { ...m, approval: { ...m.approval, status: 'timeout' as const } }
        }
        return m
      })
    } catch (e) {
      console.warn('[chat] Failed to load messages from localStorage:', e)
      return null
    }
  }

  function removeMessagesFromStorage(sessionId: string) {
    try {
      localStorage.removeItem(STORAGE_KEY_MESSAGES_PREFIX + sessionId)
    } catch { /* ignore */ }
  }

  // ── Session operations ──

  async function loadSessions() {
    // First, restore from localStorage for instant display
    const stored = loadSessionsFromStorage()
    if (stored.sessions.length > 0 && sessions.value.length === 0) {
      sessions.value = stored.sessions
      if (!currentSessionId.value && stored.currentId) {
        currentSessionId.value = stored.currentId
      }
    }

    // Then sync with backend
    try {
      const list = await aiApi.getSessions()
      const backendSessions = Array.isArray(list) ? list : []

      // Merge: backend sessions as source of truth, keep local-only sessions too
      const backendIds = new Set(backendSessions.map((s: ChatSession) => s.sessionId))
      const localOnly = sessions.value.filter(s => !backendIds.has(s.sessionId))
      sessions.value = [...backendSessions, ...localOnly]

      // Sort by createTime descending (newest first)
      sessions.value.sort((a, b) => (b.createTime || 0) - (a.createTime || 0))

      if (!currentSessionId.value && sessions.value.length > 0) {
        currentSessionId.value = sessions.value[0].sessionId
      }

      saveSessionsToStorage()
    } catch {
      // Backend unavailable — keep localStorage sessions
    }
  }

  async function selectSession(sessionId: string) {
    currentSessionId.value = sessionId
    messages.value = []
    saveSessionsToStorage()

    // 1) Try loading full rich messages from localStorage first
    const localMessages = loadMessagesFromStorage(sessionId)
    if (localMessages && localMessages.length > 0) {
      messages.value = localMessages
      awaitingApproval.value = false
      approvalMessageId.value = null
      return
    }

    // 2) Fallback: load simplified history from backend (loses rich types)
    try {
      const history = await aiApi.getHistory(sessionId)
      const rawList = Array.isArray(history) ? history : []
      messages.value = rawList.map((item: any, idx: number) => ({
        id: `${item.role}-${sessionId}-${idx}`,
        sessionId,
        role: item.role as 'user' | 'assistant' | 'system',
        content: item.content,
        timestamp: item.timestamp || Date.now(),
        agentType: 'text' as const,
      }))
    } catch {
      messages.value = []
    }
    awaitingApproval.value = false
    approvalMessageId.value = null
  }

  async function createSession() {
    // Save current session messages & list before clearing
    if (currentSessionId.value && messages.value.length > 0) {
      updateSessionInList(currentSessionId.value)
      saveMessagesToStorage(currentSessionId.value)
    }

    cancelAgent()
    currentSessionId.value = ''
    messages.value = []
    awaitingApproval.value = false
    approvalMessageId.value = null
    saveSessionsToStorage()
  }

  async function deleteSession(sessionId: string) {
    try {
      await aiApi.deleteSession(sessionId)
    } catch { /* ignore */ }

    // Remove from local list regardless of backend result
    sessions.value = sessions.value.filter(s => s.sessionId !== sessionId)
    // Clean up localStorage messages for this session
    removeMessagesFromStorage(sessionId)

    if (currentSessionId.value === sessionId) {
      currentSessionId.value = sessions.value.length > 0 ? sessions.value[0].sessionId : ''
      messages.value = []
    }

    saveSessionsToStorage()
  }

  function cancelAgent() {
    engine.cancel()
    sending.value = false
    awaitingApproval.value = false
    approvalMessageId.value = null
  }

  /** Update or add a session entry in the local sessions list */
  function updateSessionInList(sessionId: string) {
    const existing = sessions.value.find(s => s.sessionId === sessionId)
    const lastUserMsg = messages.value
      .filter(m => m.role === 'user' && m.content)
      .pop()
    const lastMsg = lastUserMsg?.content || ''

    if (existing) {
      existing.lastMessage = lastMsg.substring(0, 50)
      existing.messageCount = messages.value.length
    } else {
      // New session — add to list
      const title = lastMsg.substring(0, 30) || '新对话'
      sessions.value.unshift({
        sessionId,
        title,
        createTime: Date.now(),
        messageCount: messages.value.length,
        lastMessage: lastMsg.substring(0, 50),
      })
    }

    saveSessionsToStorage()
  }

  async function sendMessage(content: string) {
    if (!content.trim() || sending.value) return
    sending.value = true
    awaitingApproval.value = false
    approvalMessageId.value = null

    const sessionId = currentSessionId.value

    try {
      // Add user message
      const userMsg: AgentMessage = {
        id: 'user-' + Date.now(),
        sessionId: sessionId || 'new',
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
        agentType: 'text',
      }
      messages.value.push(userMsg)

      // SSE push: add new message to array
      const push = (msg: AgentMessage) => {
        messages.value.push(msg)
      }

      // SSE update: modify existing message in array (used for streaming text updates)
      const update = (id: string, updater: (msg: AgentMessage) => AgentMessage) => {
        const idx = messages.value.findIndex(m => m.id === id)
        if (idx >= 0) {
          messages.value[idx] = updater(messages.value[idx])
        }
      }

      // Approval callback: invoked mid-stream when backend sends approval_required event.
      // The SSE stream stays open during approval wait (backend blocks on CompletableFuture),
      // so we display the approval UI and keep reading events after the user decides.
      const onApprovalRequired = (approvalReq: any) => {
        const approvalId = 'approval-' + Date.now()

        // 将后端的 Map<String,Object> params 转换为前端 ApprovalParam[] 格式
        const approvalParams = convertApprovalParams(approvalReq.params || {})

        messages.value.push({
          id: approvalId,
          sessionId: currentSessionId.value || sessionId,
          role: 'system',
          timestamp: Date.now(),
          agentType: 'approval',
          approval: {
            id: approvalReq.requestId || approvalId,
            title: approvalReq.title || '线程池配置调整',
            serviceName: approvalReq.serviceName || '',
            action: approvalReq.toolName || 'adjustPool',
            params: approvalParams,
            risk: (approvalReq.riskLevel || approvalReq.risk || 'MEDIUM').toLowerCase(),
            riskTips: approvalReq.warnings || approvalReq.riskTips || [],
            reasoning: approvalReq.reasoning || '',
            status: 'pending',
            timeoutAt: Date.now() + 60000,
          },
        })
        approvalMessageId.value = approvalId
        awaitingApproval.value = true
      }

      // Call SSE streaming API — stays open during approval wait
      const result = await engine.sendMessageStream(
        sessionId,
        content.trim(),
        push,
        update,
        onApprovalRequired,
      )

      if (!result) return

      // Update sessionId from response (backend creates session on first message)
      if (result.sessionId && !sessionId) {
        currentSessionId.value = result.sessionId
        // Update user message's sessionId
        const userMsgIdx = messages.value.findIndex(m => m.id === userMsg.id)
        if (userMsgIdx >= 0) {
          messages.value[userMsgIdx] = { ...messages.value[userMsgIdx], sessionId: result.sessionId }
        }
      }

      // Update session in local list (title, lastMessage)
      const effectiveSessionId = currentSessionId.value || sessionId
      if (effectiveSessionId) {
        updateSessionInList(effectiveSessionId)
        // Persist full messages (including approval, tool_call, etc.) to localStorage
        saveMessagesToStorage(effectiveSessionId)
      }

      // Refresh session list from backend in background
      loadSessions()
    } catch (e: any) {
      // Show error message
      messages.value.push({
        id: 'error-' + Date.now(),
        sessionId: currentSessionId.value,
        role: 'assistant',
        timestamp: Date.now(),
        agentType: 'text',
        content: `❌ 请求失败：${e?.message || '请检查后端服务是否正常运行'}`,
      })
    } finally {
      sending.value = false
    }
  }

  async function resolveApproval(result: 'approved' | 'rejected' | 'modified', params?: Record<string, any>) {
    if (!approvalMessageId.value) return
    awaitingApproval.value = false

    try {
      // Update the approval message status
      const approvalMsg = messages.value.find(m => m.id === approvalMessageId.value)
      if (approvalMsg && approvalMsg.approval) {
        const idx = messages.value.indexOf(approvalMsg)
        if (idx >= 0) {
          messages.value[idx] = {
            ...approvalMsg,
            approval: {
              ...approvalMsg.approval,
              status: result === 'modified' ? 'modified' : result,
            },
          }
        }
      }

      // Send approval decision to backend via /ai/approval/stream.
      // This resolves the CompletableFuture on the backend, which unblocks
      // the AgentLoop thread. The original SSE stream (still open from sendMessage)
      // will then continue sending events (tool_result, answer, done).
      // No need to start a new SSE connection.
      const requestId = approvalMsg?.approval?.id || ''
      await aiApi.sendApproval(
        requestId,
        result === 'approved' ? 'APPROVED' : result === 'rejected' ? 'REJECTED' : 'MODIFIED',
        result === 'modified' ? '已修改参数后批准' : result === 'approved' ? '确认调整' : '拒绝调整',
        result === 'modified' ? params : undefined,
      )
    } catch (e: any) {
      messages.value.push({
        id: 'error-' + Date.now(),
        sessionId: currentSessionId.value,
        role: 'assistant',
        timestamp: Date.now(),
        agentType: 'text',
        content: `❌ 审批操作失败：${e?.message || '请重试'}`,
      })
    } finally {
      approvalMessageId.value = null
      // Persist updated approval status to localStorage
      if (currentSessionId.value) {
        saveMessagesToStorage(currentSessionId.value)
      }
    }
  }

  return {
    sessions,
    currentSessionId,
    messages,
    sending,
    awaitingApproval,
    approvalMessageId,
    currentSession,
    loadSessions,
    selectSession,
    createSession,
    deleteSession,
    sendMessage,
    cancelAgent,
    resolveApproval,
  }
})

/**
 * 将后端 Map<String,Object> 格式的参数转换为前端 ApprovalParam[] 格式。
 * 后端: {"thread_pool_id": "producer", "core_pool_size": 10}
 * 前端: [{name:"thread_pool_id", label:"线程池ID", oldValue:"-", newValue:"producer", type:"change"}, ...]
 */
function convertApprovalParams(params: Record<string, any>): ApprovalParam[] {
  const labelMap: Record<string, string> = {
    thread_pool_id: '线程池 ID',
    core_pool_size: '核心线程数',
    maximum_pool_size: '最大线程数',
    queue_capacity: '队列容量',
    keep_alive_time: '存活时间',
    rejected_handler: '拒绝策略',
    cron_expression: 'Cron 表达式',
    action: '操作',
    task_name: '任务名称',
  }

  const unitMap: Record<string, string> = {
    core_pool_size: '个',
    maximum_pool_size: '个',
    queue_capacity: '个',
    keep_alive_time: '秒',
  }

  return Object.entries(params).map(([key, value]) => {
    const numVal = typeof value === 'number' ? value : parseFloat(value)
    const isNum = !isNaN(numVal)
    return {
      name: key,
      label: labelMap[key] || key,
      oldValue: '-' as string | number,
      newValue: value,
      type: isNum ? ('change' as const) : ('change' as const),
      unit: unitMap[key] || '',
    }
  })
}
