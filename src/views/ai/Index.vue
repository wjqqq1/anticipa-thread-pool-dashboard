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
            :key="session.sessionId"
            class="session-item"
            :class="{ active: session.sessionId === chatStore.currentSessionId }"
          >
            <div class="session-item-main" @click="chatStore.selectSession(session.sessionId)">
              <el-icon class="session-icon"><ChatDotRound /></el-icon>
              <div class="session-info">
                <div class="session-name">{{ session.title }}</div>
                <div class="session-preview">{{ session.lastMessage || '新对话' }}</div>
              </div>
            </div>
            <el-tooltip content="删除会话" placement="top">
              <el-button
                class="session-delete-btn"
                text
                size="small"
                :icon="Delete"
                @click.stop="handleDeleteSession(session.sessionId)"
              />
            </el-tooltip>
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
              :class="msg.role"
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
                <!-- TEXT / Markdown (includes tool results rendered as markdown) -->
                <div v-if="msg.agentType === 'text' && msg.content" class="message-bubble markdown" v-html="renderMarkdown(msg.content)"></div>

                <!-- APPROVAL — needs user interaction -->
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
          <div class="composer-wrapper">
            <el-input
              v-model="inputMessage"
              type="textarea"
              :autosize="{ minRows: 1, maxRows: 4 }"
              placeholder="输入您的问题，例如：帮我优化 user-service 的线程池"
              :disabled="chatStore.sending"
              @keydown.enter.exact.prevent="sendMessage"
            />
            <el-button
              class="send-btn"
              type="primary"
              :icon="Promotion"
              circle
              :loading="chatStore.sending"
              :disabled="!inputMessage.trim()"
              @click="sendMessage"
            />
          </div>
          <div class="composer-footer">
            <span class="tip-text">Enter 发送 · Agent 将自动分析、调工具、请求审批</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'AI' })
import { ref, computed, onMounted, nextTick, watch, shallowRef, markRaw } from 'vue'
import {
  Plus, ChatDotRound, MagicStick, Promotion, Close, Delete,
  WarningFilled, Search, DataLine, Setting, Histogram, Clock, List,
} from '@element-plus/icons-vue'
import { useChatStore, useAuthStore } from '@/stores'
import { aiApi } from '@/api'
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
  { text: '创建定时任务，每5分钟监控 order-service', icon: markRaw(Clock) },
  { text: '查看所有定时任务', icon: markRaw(List) },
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

// Stream text updates change content without changing length, watch last message
watch(() => {
  const msgs = chatStore.messages
  const last = msgs[msgs.length - 1]
  return last ? `${last.id}:${last.content?.length}` : ''
}, async () => {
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

async function handleDeleteSession(sessionId: string) {
  try {
    await chatStore.deleteSession(sessionId)
  } catch {
    // error handled by store
  }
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
  let html = text
    .replace(/### (.+)/g, '<h4 class="md-h4">$1</h4>')
    .replace(/## (.+)/g, '<h3 class="md-h3">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.+)/gm, '<li class="md-li">$1</li>')
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="md-code"><code>$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')

  // Render markdown tables
  html = html.replace(/((?:\|.+\|\n?)+)/g, (tableBlock: string) => {
    const lines = tableBlock.trim().split('\n')
    if (lines.length < 2) return tableBlock
    if (!lines[0].includes('|')) return tableBlock
    if (!lines[1] || !lines[1].includes('---')) return tableBlock

    const headers = lines[0].split('|').filter((c: string) => c.trim()).map((c: string) => c.trim())
    const bodyLines = lines.slice(2).filter((l: string) => l.trim())

    let tableHtml = '<table class="md-table">'
    if (headers.length > 0) {
      tableHtml += '<thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead>'
    }
    tableHtml += '<tbody>'
    for (const line of bodyLines) {
      const cells = line.split('|').filter((c: string) => c.trim()).map((c: string) => c.trim())
      if (cells.length > 0) {
        tableHtml += '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>'
      }
    }
    tableHtml += '</tbody></table>'
    return tableHtml
  })

  return html.replace(/\n/g, '<br/>')
}
</script>

<style scoped>
/* ═══════════════════════════════════════
   AI Chat Page — Premium Redesign
   ═══════════════════════════════════════ */

.ai-page {
  height: calc(100vh - var(--header-height) - 48px);
  max-width: 1400px;
}

.ai-layout {
  display: flex;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
}

/* ═══ Session Sidebar — Dark Theme ═══ */
.session-sidebar {
  width: 272px;
  display: flex;
  flex-direction: column;
  background: var(--ai-sidebar-bg);
  flex-shrink: 0;
  position: relative;
}

/* Subtle top gradient overlay */
.session-sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 120px;
  background: linear-gradient(180deg, rgba(99, 102, 241, 0.08) 0%, transparent 100%);
  pointer-events: none;
}

.session-header {
  padding: 20px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}

.session-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ai-sidebar-text-active);
  letter-spacing: 0.02em;
}

.session-header :deep(.el-button) {
  background: var(--ai-sidebar-surface);
  border: 1px solid var(--ai-sidebar-border);
  color: var(--ai-sidebar-text);
  transition: var(--transition-smooth);
}

.session-header :deep(.el-button:hover) {
  background: var(--ai-sidebar-hover);
  color: var(--ai-sidebar-text-active);
  border-color: rgba(99, 102, 241, 0.3);
  transform: scale(1.05);
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 10px;
}

/* Custom scrollbar for dark sidebar */
.session-list::-webkit-scrollbar {
  width: 4px;
}
.session-list::-webkit-scrollbar-track {
  background: transparent;
}
.session-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}
.session-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

.session-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 6px 4px 14px;
  border-radius: 10px;
  cursor: pointer;
  transition: var(--transition-smooth);
  margin-bottom: 2px;
  position: relative;
  border: 1px solid transparent;
}

.session-item:hover {
  background: var(--ai-sidebar-hover);
  border-color: var(--ai-sidebar-border);
}

.session-item.active {
  background: var(--ai-sidebar-active);
  border-color: rgba(99, 102, 241, 0.2);
}

.session-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 20px;
  background: var(--primary-color);
  border-radius: 0 3px 3px 0;
}

.session-item-main {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1;
  min-width: 0;
  padding: 8px 0;
}

.session-delete-btn {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.2s ease;
  color: var(--ai-sidebar-text);
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.session-delete-btn:hover {
  background: rgba(239, 68, 68, 0.15) !important;
  color: #ef4444 !important;
}

.session-item:hover .session-delete-btn {
  opacity: 1;
}

.session-icon {
  color: var(--ai-sidebar-text);
  margin-top: 2px;
  transition: var(--transition-smooth);
}

.session-item.active .session-icon {
  color: var(--primary-light);
}

.session-item:hover .session-icon {
  color: var(--primary-light);
}

.session-info { flex: 1; min-width: 0; }

.session-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--ai-sidebar-text-active);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: var(--transition-fast);
}

.session-item:hover .session-name {
  color: var(--ai-sidebar-text-active);
}

.session-preview {
  font-size: 12px;
  color: var(--ai-sidebar-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 3px;
  opacity: 0.7;
}

/* ═══ Chat Main Area ═══ */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--bg-white);
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 24px 16px;
  scroll-behavior: smooth;
}

/* ═══ Welcome Screen ═══ */
.welcome-screen {
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
  padding-top: 48px;
  animation: welcomeFadeIn 0.6s ease-out;
}

@keyframes welcomeFadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.welcome-icon {
  width: 88px;
  height: 88px;
  border-radius: 24px;
  background: var(--ai-welcome-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: white;
  box-shadow: var(--ai-welcome-glow);
  position: relative;
}

.welcome-icon::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 27px;
  background: var(--ai-welcome-gradient);
  opacity: 0.15;
  filter: blur(12px);
  z-index: -1;
}

.welcome-title {
  font-size: 28px;
  font-weight: 700;
  background: var(--ai-welcome-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 10px;
  letter-spacing: -0.02em;
}

.welcome-desc {
  font-size: 15px;
  color: var(--text-secondary);
  margin-bottom: 40px;
  line-height: 1.6;
}

.examples { margin-bottom: 24px; }

.examples-title {
  font-size: 13px;
  color: var(--text-tertiary);
  margin-bottom: 16px;
  font-weight: 500;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.example-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.example-tag {
  cursor: pointer;
  border-radius: 12px;
  padding: 8px 18px;
  font-size: 13px;
  transition: var(--transition-smooth);
  border: 1px solid var(--ai-welcome-card-border);
  background: var(--ai-welcome-card-bg);
  backdrop-filter: blur(8px);
  color: var(--text-secondary);
  font-weight: 500;
}

.example-tag:hover {
  background: var(--ai-welcome-card-hover);
  border-color: var(--primary-color);
  color: var(--primary-dark);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px -4px rgba(99, 102, 241, 0.2);
}

.example-tag :deep(.el-icon) {
  vertical-align: -1px;
}

/* ═══ Messages List ═══ */
.messages-list {
  max-width: 960px;
  margin: 0 auto;
  position: relative;
}

.message-item {
  display: flex;
  gap: 14px;
  margin-bottom: 24px;
  position: relative;
  animation: messageSlideIn 0.3s ease-out;
}

@keyframes messageSlideIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-item.user { flex-direction: row-reverse; }

.message-avatar { flex-shrink: 0; }

.ai-avatar {
  background: var(--ai-avatar-gradient);
  box-shadow: 0 4px 12px -2px rgba(99, 102, 241, 0.3);
}

.user-avatar {
  background: var(--ai-user-avatar-gradient);
  box-shadow: 0 4px 12px -2px rgba(16, 185, 129, 0.3);
}

.message-content {
  max-width: 88%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message-item.user .message-content { align-items: flex-end; }

/* ═══ Message Bubbles ═══ */
.message-bubble {
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.7;
  position: relative;
}

.message-item.assistant .message-bubble.text,
.message-item.assistant .message-bubble.markdown {
  background: var(--ai-msg-assistant-bg);
  color: var(--text-primary);
  border: 1px solid var(--ai-msg-assistant-border);
  border-top-left-radius: 4px;
}

.message-item.user .message-bubble {
  background: var(--gradient-primary);
  color: white;
  border-top-right-radius: 4px;
  box-shadow: 0 4px 16px -4px rgba(99, 102, 241, 0.35);
}

.message-bubble.markdown {
  white-space: normal;
}

.message-bubble.markdown :deep(.md-h3) {
  font-size: 16px;
  font-weight: 600;
  margin: 16px 0 8px;
  color: var(--text-primary);
}

.message-bubble.markdown :deep(.md-h3:first-child) { margin-top: 0; }

.message-bubble.markdown :deep(.md-h4) {
  font-size: 14px;
  font-weight: 600;
  margin: 12px 0 6px;
  color: var(--text-primary);
}

.message-bubble.markdown :deep(.md-li) {
  margin: 3px 0 3px 16px;
  list-style: disc;
  line-height: 1.7;
}

.message-bubble.markdown :deep(.md-code) {
  background: #1a1b2e;
  color: #e2e8f0;
  padding: 14px 16px;
  border-radius: 10px;
  overflow-x: auto;
  margin: 8px 0;
  font-size: 13px;
  line-height: 1.6;
  display: block;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.message-bubble.markdown :deep(.md-inline-code) {
  background: var(--primary-bg);
  color: var(--primary-dark);
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 13px;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.message-bubble.markdown :deep(.md-table) {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
  font-size: 13px;
  border-radius: 8px;
  overflow: hidden;
}

.message-bubble.markdown :deep(.md-table th) {
  padding: 8px 12px;
  background: var(--bg-color);
  color: var(--text-secondary);
  font-weight: 600;
  text-align: left;
  border-bottom: 2px solid var(--border-color);
}

.message-bubble.markdown :deep(.md-table td) {
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-light);
}

/* ═══ Typing Animation ═══ */
.typing {
  display: flex;
  gap: 5px;
  padding: 16px !important;
  align-items: center;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-color);
  animation: typingBounce 1.4s ease-in-out infinite;
}

.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingBounce {
  0%, 80%, 100% { transform: scale(0.5); opacity: 0.3; }
  40% { transform: scale(1.1); opacity: 1; }
}

/* ═══ Agent Status Bar ═══ */
.agent-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 28px;
  background: var(--ai-status-bg);
  border-top: 1px solid var(--ai-status-border);
  backdrop-filter: blur(8px);
}

.agent-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--ai-status-text);
  font-weight: 500;
}

.agent-spinner {
  width: 16px;
  height: 16px;
  border: 2.5px solid rgba(99, 102, 241, 0.2);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ═══ Composer Area ═══ */
.composer-area {
  padding: 12px 28px 16px;
  border-top: 1px solid var(--border-light);
  background: linear-gradient(180deg, var(--bg-white) 0%, #fafbff 100%);
}

.composer-wrapper {
  position: relative;
  display: flex;
  align-items: flex-end;
}

.composer-wrapper :deep(.el-textarea) {
  flex: 1;
}

.composer-area :deep(.el-textarea__inner) {
  border-radius: 14px;
  padding: 12px 52px 12px 18px;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  border: 1.5px solid var(--ai-composer-border);
  transition: var(--transition-smooth);
  background: var(--ai-composer-bg);
  min-height: 46px !important;
  box-sizing: border-box;
}

.composer-area :deep(.el-textarea__inner:focus) {
  border-color: var(--ai-composer-focus-border);
  box-shadow: var(--ai-composer-glow);
}

.composer-area :deep(.el-textarea__inner::placeholder) {
  color: var(--text-tertiary);
}

.send-btn {
  position: absolute;
  right: 8px;
  bottom: 8px;
  width: 32px;
  height: 32px;
  border-radius: 10px !important;
  z-index: 1;
  transition: var(--transition-smooth);
}

.send-btn:not(.is-disabled):hover {
  transform: scale(1.08);
}

.send-btn :deep(.el-icon) {
  font-size: 16px;
}

.composer-footer {
  margin-top: 8px;
}

.tip-text {
  font-size: 12px;
  color: var(--text-tertiary);
  letter-spacing: 0.01em;
}
</style>
