<template>
  <div class="ai-page">
    <div class="ai-layout">
      <!-- Session Sidebar -->
      <div class="session-sidebar">
        <div class="session-header">
          <span class="session-title">会话列表</span>
          <el-button type="primary" :icon="Plus" circle size="small" @click="createNewSession" />
        </div>
        <div class="session-list">
          <div
            v-for="session in chatStore.sessions"
            :key="session.id"
            class="session-item"
            :class="{ active: session.id === chatStore.currentSessionId }"
            @click="chatStore.selectSession(session.id)"
          >
            <el-icon class="session-icon"><ChatDotRound /></el-icon>
            <div class="session-info">
              <div class="session-name">{{ session.title }}</div>
              <div class="session-preview">{{ session.lastMessage || '新对话' }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat Area -->
      <div class="chat-main">
        <!-- Messages -->
        <div class="messages-area" ref="messagesRef">
          <!-- Welcome Screen (empty) -->
          <div v-if="chatStore.messages.length === 0" class="welcome-screen">
            <div class="welcome-icon">
              <el-icon :size="48"><MagicStick /></el-icon>
            </div>
            <h3 class="welcome-title">AI Agent 助手</h3>
            <p class="welcome-desc">发送消息后，AI 将自动执行分析→工具调用→审批流程</p>
            <div class="examples">
              <p class="examples-title">试试以下场景：</p>
              <div class="example-tags">
                <el-tag
                  v-for="ex in examples"
                  :key="ex.text"
                  class="example-tag"
                  effect="plain"
                  @click="sendExample(ex.text)"
                >
                  <el-icon :size="14" style="margin-right:4px"><component :is="ex.icon" /></el-icon>
                  {{ ex.text }}
                </el-tag>
              </div>
            </div>
          </div>

          <!-- Messages List -->
          <div v-else class="messages-list">
            <!-- Timeline connector -->
            <div class="timeline-line"></div>

            <div
              v-for="msg in chatStore.messages"
              :key="msg.id"
              class="message-item"
              :class="[msg.role, msg.agentType]"
            >
              <!-- Avatar -->
              <div class="message-avatar">
                <el-avatar :size="34" v-if="msg.role === 'assistant' || msg.role === 'system'" class="ai-avatar">
                  <el-icon><MagicStick /></el-icon>
                </el-avatar>
                <el-avatar :size="34" v-else class="user-avatar">
                  {{ authStore.userInfo?.username?.charAt(0)?.toUpperCase() || 'U' }}
                </el-avatar>
              </div>

              <!-- Content -->
              <div class="message-content">
                <!-- TEXT / Markdown -->
                <div v-if="msg.agentType === 'text' && msg.content" class="message-bubble markdown" v-html="renderMarkdown(msg.content)"></div>

                <!-- THINKING -->
                <ThinkingBlock v-if="msg.agentType === 'thinking' && msg.thinking" :data="msg.thinking" />

                <!-- TOOL_CALL -->
                <ToolCallCard v-if="msg.agentType === 'tool_call' && msg.toolCall" :data="msg.toolCall" />

                <!-- TOOL_RESULT -->
                <ToolResultCard v-if="msg.agentType === 'tool_result' && msg.toolResult" :data="msg.toolResult" />

                <!-- APPROVAL -->
                <ApprovalCard
                  v-if="msg.agentType === 'approval' && msg.approval"
                  :data="msg.approval"
                  :action-loading="approvalLoading"
                  @approve="handleApprove"
                  @reject="handleReject"
                  @modify="handleModify"
                />
              </div>
            </div>

            <!-- Sending indicator -->
            <div v-if="chatStore.sending" class="message-item assistant">
              <div class="message-avatar">
                <el-avatar :size="34" class="ai-avatar">
                  <el-icon><MagicStick /></el-icon>
                </el-avatar>
              </div>
              <div class="message-content">
                <div class="message-bubble typing">
                  <span class="dot"></span>
                  <span class="dot"></span>
                  <span class="dot"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Cancel button -->
        <div class="agent-status" v-if="chatStore.sending || chatStore.awaitingApproval">
          <div class="agent-info" v-if="chatStore.sending">
            <span class="agent-spinner"></span>
            <span>Agent 正在执行...</span>
          </div>
          <div class="agent-info" v-else-if="chatStore.awaitingApproval">
            <el-icon color="#f59e0b"><WarningFilled /></el-icon>
            <span>等待审批中</span>
          </div>
          <el-button size="small" text type="danger" @click="handleCancel">
            <el-icon><Close /></el-icon> 取消
          </el-button>
        </div>

        <!-- Composer -->
        <div class="composer-area">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="2"
            placeholder="输入您的问题，例如：帮我优化 user-service 的线程池"
            :disabled="chatStore.sending"
            @keydown.enter.exact.prevent="sendMessage"
          />
          <div class="composer-actions">
            <div class="composer-left">
              <span class="tip-text">Enter 发送 · Agent 将自动分析、调工具、请求审批</span>
            </div>
            <div class="composer-right">
              <el-button
                type="primary"
                :icon="Promotion"
                :loading="chatStore.sending"
                :disabled="!inputMessage.trim()"
                @click="sendMessage"
              >发送</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch, shallowRef, markRaw } from 'vue'
import {
  Plus, ChatDotRound, MagicStick, Promotion, Lightning, Close,
  WarningFilled, Search, DataLine, Setting, Histogram,
} from '@element-plus/icons-vue'
import { useChatStore, useAuthStore } from '@/stores'
import { aiApi } from '@/api'
import ThinkingBlock from './components/ThinkingBlock.vue'
import ToolCallCard from './components/ToolCallCard.vue'
import ToolResultCard from './components/ToolResultCard.vue'
import ApprovalCard from './components/ApprovalCard.vue'

const chatStore = useChatStore()
const authStore = useAuthStore()
const messagesRef = ref<HTMLElement>()
const inputMessage = ref('')
const approvalLoading = ref(false)

const examples = [
  { text: '帮我优化 user-service 的线程池参数', icon: markRaw(Setting) },
  { text: '分析 order-service 的队列使用情况', icon: markRaw(DataLine) },
  { text: '查看 payment-service 的历史运行报告', icon: markRaw(Histogram) },
  { text: '检查当前所有服务的线程池健康状态', icon: markRaw(Search) },
]

onMounted(async () => {
  await chatStore.loadSessions()
  if (chatStore.currentSessionId) {
    await chatStore.selectSession(chatStore.currentSessionId)
  }
})

watch(() => chatStore.messages.length, async () => {
  await nextTick()
  scrollToBottom()
})

watch(() => chatStore.sending, async () => {
  await nextTick()
  scrollToBottom()
})

function scrollToBottom() {
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

async function sendMessage() {
  const msg = inputMessage.value.trim()
  if (!msg) return
  inputMessage.value = ''
  await chatStore.sendMessage(msg)
}

function sendExample(text: string) {
  inputMessage.value = text
  sendMessage()
}

async function createNewSession() {
  chatStore.cancelAgent()
  await chatStore.createSession()
}

function handleCancel() {
  chatStore.cancelAgent()
}

async function handleApprove() {
  approvalLoading.value = true
  try {
    await chatStore.resolveApproval('approved')
  } finally {
    approvalLoading.value = false
  }
}

async function handleReject() {
  approvalLoading.value = true
  try {
    await chatStore.resolveApproval('rejected')
  } finally {
    approvalLoading.value = false
  }
}

async function handleModify() {
  approvalLoading.value = true
  try {
    await chatStore.resolveApproval('modified')
  } finally {
    approvalLoading.value = false
  }
}

function renderMarkdown(text: string): string {
  return text
    .replace(/### (.+)/g, '<h4 class="md-h4">$1</h4>')
    .replace(/## (.+)/g, '<h3 class="md-h3">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.+)/gm, '<li class="md-li">$1</li>')
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="md-code"><code>$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')
    .replace(/\|(.+)\|/g, (match) => {
      if (match.includes('---')) return ''
      const cells = match.split('|').filter((c: string) => c.trim())
      if (cells.length <= 1) return match
      const row = cells.map((c: string) => `<td>${c.trim()}</td>`).join('')
      return `<tr>${row}</tr>`
    })
    .replace(/\n/g, '<br/>')
}
</script>

<style scoped>
.ai-page {
  height: calc(100vh - var(--header-height) - 48px);
  max-width: 1400px;
}

.ai-layout {
  display: flex;
  height: 100%;
  background: var(--bg-white);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
}

/* ===== Session Sidebar ===== */
.session-sidebar {
  width: 260px;
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  background: #fafbfc;
  flex-shrink: 0;
}

.session-header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-color);
}

.session-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.session-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
  margin-bottom: 2px;
}

.session-item:hover { background: var(--bg-color); }
.session-item.active { background: var(--primary-bg); }

.session-icon { color: var(--text-tertiary); margin-top: 2px; }
.session-item.active .session-icon { color: var(--primary-color); }

.session-info { flex: 1; min-width: 0; }

.session-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-preview {
  font-size: 12px;
  color: var(--text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 2px;
}

/* ===== Chat Main ===== */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

/* Welcome Screen */
.welcome-screen {
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  padding-top: 40px;
}

.welcome-icon {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  background: linear-gradient(135deg, var(--primary-bg), #e0e7ff);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: var(--primary-color);
}

.welcome-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.welcome-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.examples { margin-bottom: 24px; }

.examples-title {
  font-size: 13px;
  color: var(--text-tertiary);
  margin-bottom: 12px;
}

.example-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.example-tag {
  cursor: pointer;
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 13px;
  transition: all 0.2s;
}

.example-tag:hover {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

/* Messages */
.messages-list {
  max-width: 720px;
  margin: 0 auto;
  position: relative;
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  position: relative;
}

.message-item.user { flex-direction: row-reverse; }

.message-avatar { flex-shrink: 0; }

.ai-avatar { background: linear-gradient(135deg, var(--primary-color), var(--primary-dark)); }
.user-avatar { background: linear-gradient(135deg, var(--success-color), #059669); }

.message-content {
  max-width: 88%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message-item.user .message-content { align-items: flex-end; }

/* Text bubble */
.message-bubble {
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.6;
}

.message-item.assistant .message-bubble.text,
.message-item.assistant .message-bubble.markdown {
  background: var(--bg-color);
  color: var(--text-primary);
  border-top-left-radius: 4px;
}

.message-item.user .message-bubble {
  background: var(--primary-color);
  color: white;
  border-top-right-radius: 4px;
}

.message-bubble.markdown {
  white-space: normal;
}

.message-bubble.markdown :deep(.md-h3) {
  font-size: 16px;
  font-weight: 600;
  margin: 14px 0 6px;
  color: var(--text-primary);
}

.message-bubble.markdown :deep(.md-h3:first-child) { margin-top: 0; }

.message-bubble.markdown :deep(.md-h4) {
  font-size: 14px;
  font-weight: 600;
  margin: 10px 0 4px;
  color: var(--text-primary);
}

.message-bubble.markdown :deep(.md-li) {
  margin: 2px 0 2px 16px;
  list-style: disc;
}

.message-bubble.markdown :deep(.md-code) {
  background: #1e1e2d;
  color: #e2e8f0;
  padding: 10px 14px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 6px 0;
  font-size: 13px;
  line-height: 1.5;
  display: block;
}

.message-bubble.markdown :deep(.md-inline-code) {
  background: var(--primary-bg);
  color: var(--primary-dark);
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 13px;
  font-family: monospace;
}

.message-bubble.markdown :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 6px 0;
  font-size: 13px;
}

.message-bubble.markdown :deep(td) {
  padding: 5px 10px;
  border: 1px solid var(--border-color);
}

.message-bubble.markdown :deep(tr:first-child td) {
  background: var(--bg-color);
  font-weight: 600;
}

/* Typing animation */
.typing {
  display: flex;
  gap: 4px;
  padding: 14px !important;
  align-items: center;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-tertiary);
  animation: typingBounce 1.4s ease-in-out infinite;
}

.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingBounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

/* Agent status bar */
.agent-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 24px;
  background: #fffbeb;
  border-top: 1px solid #fde68a;
}

.agent-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #92400e;
}

.agent-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid #f59e0b;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* Composer */
.composer-area {
  padding: 12px 24px 20px;
  border-top: 1px solid var(--border-color);
}

.composer-area :deep(.el-textarea__inner) {
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
}

.composer-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.tip-text {
  font-size: 12px;
  color: var(--text-tertiary);
}
</style>
