import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ChatSession } from '@/types'
import type { AgentMessage } from '@/views/ai/types'
import { aiApi } from '@/api'
import { AgentEngine, continueAfterApproval } from '@/views/ai/agent-engine'

export const useChatStore = defineStore('chat', () => {
  const sessions = ref<ChatSession[]>([])
  const currentSessionId = ref<string>('')
  const messages = ref<AgentMessage[]>([])
  const sending = ref(false)
  const agentEngine = ref<AgentEngine | null>(null)
  const awaitingApproval = ref(false)
  const approvalMessageId = ref<string | null>(null)

  const currentSession = computed(() => sessions.value.find(s => s.id === currentSessionId.value))

  async function loadSessions() {
    try {
      sessions.value = await aiApi.getSessions()
      if (!currentSessionId.value && sessions.value.length > 0) {
        currentSessionId.value = sessions.value[0].id
      }
    } catch {
      sessions.value = []
    }
  }

  async function selectSession(sessionId: string) {
    cancelAgent()
    currentSessionId.value = sessionId
    try {
      messages.value = await aiApi.getHistory(sessionId) as any
    } catch {
      messages.value = []
    }
  }

  async function createSession(title?: string) {
    cancelAgent()
    try {
      currentSessionId.value = await aiApi.createSession(title) as string
      await loadSessions()
      messages.value = []
    } catch {
      // Session creation failed
    }
  }

  function cancelAgent() {
    if (agentEngine.value) {
      agentEngine.value.cancel()
      agentEngine.value = null
    }
    awaitingApproval.value = false
    approvalMessageId.value = null
  }

  async function sendMessage(content: string) {
    if (!currentSessionId.value || !content.trim() || sending.value) return
    sending.value = true
    awaitingApproval.value = false
    approvalMessageId.value = null

    try {
      // Add user message
      const userMsg: AgentMessage = {
        id: 'user-' + Date.now(),
        sessionId: currentSessionId.value,
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
        agentType: 'text',
      }
      messages.value.push(userMsg)

      // Detect scenario and start agent loop
      const scenario = AgentEngine.detectScenario(content)
      const engine = new AgentEngine()
      agentEngine.value = engine

      const push = (msg: AgentMessage) => {
        messages.value.push(msg)
      }
      const update = (id: string, updater: (msg: AgentMessage) => AgentMessage) => {
        const idx = messages.value.findIndex(m => m.id === id)
        if (idx >= 0) {
          messages.value[idx] = updater(messages.value[idx])
        }
      }

      await engine.runScenario(currentSessionId.value, scenario, push, update)

      // Check if we're waiting for approval
      agentEngine.value = engine
    } finally {
      sending.value = false
    }
  }

  async function resolveApproval(result: 'approved' | 'rejected' | 'modified', params?: Record<string, any>) {
    if (!agentEngine.value) return

    awaitingApproval.value = false
    approvalMessageId.value = null

    // Update the approval message status
    const approvalMsg = messages.value.find(m => m.agentType === 'approval' && m.approval?.status === 'pending')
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

    // Resolve the engine's approval wait
    agentEngine.value.resolveApproval(result, params)

    // Continue the agent loop with post-approval steps
    if (result !== 'rejected') {
      sending.value = true
      try {
        const push = (msg: AgentMessage) => {
          messages.value.push(msg)
        }
        const update = (id: string, updater: (msg: AgentMessage) => AgentMessage) => {
          const idx = messages.value.findIndex(m => m.id === id)
          if (idx >= 0) {
            messages.value[idx] = updater(messages.value[idx])
          }
        }
        await continueAfterApproval(currentSessionId.value, result, push, update)
      } finally {
        sending.value = false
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
    sendMessage,
    cancelAgent,
    resolveApproval,
  }
})
