<template>
  <div class="login-page">
    <!-- Canvas Background: 线程池网格动画 -->
    <canvas ref="canvasRef" class="mesh-canvas" />

    <!-- Left: Brand Panel -->
    <div class="brand-panel">
      <div class="brand-inner">
        <div class="brand-logo">
          <svg viewBox="0 0 48 48" width="64" height="64">
            <defs>
              <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#818cf8" />
                <stop offset="100%" stop-color="#22d3ee" />
              </linearGradient>
            </defs>
            <!-- Ripples (线程池涟漪) -->
            <path d="M 4 38 Q 24 44 44 38" fill="none" stroke="url(#lg1)" stroke-width="1" stroke-linecap="round" opacity="0.25"/>
            <path d="M 10 28 Q 24 33 38 28" fill="none" stroke="url(#lg1)" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
            <path d="M 16 18 Q 24 22 32 18" fill="none" stroke="url(#lg1)" stroke-width="1.8" stroke-linecap="round"/>
            <!-- AI spark -->
            <circle cx="24" cy="8" r="3" fill="url(#lg1)"/>
            <circle cx="24" cy="8" r="1.2" fill="#ffffff" opacity="0.9"/>
          </svg>
        </div>

        <h1 class="brand-title">Anticipa</h1>
        <p class="brand-desc">AI 赋能的动态线程池管理平台</p>

        <div class="brand-divider" />

        <div class="feature-list">
          <div class="feature-item">
            <span class="feat-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span>实时监控线程池运行状态</span>
          </div>
          <div class="feature-item">
            <span class="feat-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span>动态调整核心线程与队列参数</span>
          </div>
          <div class="feature-item">
            <span class="feat-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span>智能告警与自动运维通知</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right: Login Form -->
    <div class="form-panel">
      <div class="form-container">
        <div class="form-header">
          <h2 class="form-title">欢迎登录</h2>
          <p class="form-subtitle">请使用账号密码登录管理系统</p>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="login-form"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <label class="input-label">用户名</label>
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              :prefix-icon="User"
              size="large"
            />
          </el-form-item>

          <el-form-item prop="password">
            <label class="input-label">密码</label>
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="login-btn"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登 录' }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="form-footer">
          <span>Powered by AI</span>
          <span class="footer-dot" />
          <span>Anticipa v1.0</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import type { FormInstance } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref<FormInstance>()
const loading = ref(false)
const canvasRef = ref<HTMLCanvasElement>()

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

// ── 线程池概念网格动画 ──
let animationId: number | null = null
interface Node {
  x: number; y: number;
  vx: number; vy: number;
  radius: number;
  pulsePhase: number;
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const resize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  window.addEventListener('resize', resize)

  // 创建节点（代表线程）
  const nodeCount = Math.min(60, Math.floor((canvas.width * canvas.height) / 18000))
  const nodes: Node[] = Array.from({ length: nodeCount }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    radius: 1.2 + Math.random() * 1.2,
    pulsePhase: Math.random() * Math.PI * 2,
  }))

  const connectionDist = 160

  function animate() {
    if (!ctx || !canvas) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // 深色渐变背景
    const bg = ctx.createRadialGradient(
      canvas.width * 0.35, canvas.height * 0.5, 0,
      canvas.width * 0.35, canvas.height * 0.5, canvas.width * 0.75
    )
    bg.addColorStop(0, '#0f0f1a')
    bg.addColorStop(0.5, '#12122a')
    bg.addColorStop(1, '#0a0a14')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const now = Date.now() / 1000

    // 更新节点位置
    for (const node of nodes) {
      node.x += node.vx
      node.y += node.vy
      if (node.x < 0 || node.x > canvas.width) node.vx *= -1
      if (node.y < 0 || node.y > canvas.height) node.vy *= -1
      node.x = Math.max(0, Math.min(canvas.width, node.x))
      node.y = Math.max(0, Math.min(canvas.height, node.y))
    }

    // 绘制连线（代表线程间通信）
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x
        const dy = nodes[i].y - nodes[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < connectionDist) {
          const alpha = (1 - dist / connectionDist) * 0.15
          ctx.beginPath()
          ctx.moveTo(nodes[i].x, nodes[i].y)
          ctx.lineTo(nodes[j].x, nodes[j].y)
          ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }
    }

    // 绘制节点（脉冲效果代表 AI 活动）
    for (const node of nodes) {
      const pulse = Math.sin(now * 1.2 + node.pulsePhase) * 0.4 + 0.6

      // 光晕
      const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.radius * 6)
      glow.addColorStop(0, `rgba(99, 102, 241, ${0.12 * pulse})`)
      glow.addColorStop(1, 'rgba(99, 102, 241, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(node.x, node.y, node.radius * 6, 0, Math.PI * 2)
      ctx.fill()

      // 核心点
      ctx.fillStyle = `rgba(129, 140, 248, ${0.6 + pulse * 0.4})`
      ctx.beginPath()
      ctx.arc(node.x, node.y, node.radius * pulse, 0, Math.PI * 2)
      ctx.fill()
    }

    animationId = requestAnimationFrame(animate)
  }

  animate()

  onUnmounted(() => {
    if (animationId) cancelAnimationFrame(animationId)
    window.removeEventListener('resize', resize)
  })
})

async function handleLogin() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await authStore.login(form.username, form.password)
    if (res.code === 0) {
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  position: relative;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #0a0a14;
}

/* ═══════════════════════════════════════
   Canvas: 线程池网格动画
   ═══════════════════════════════════════ */
.mesh-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
}

/* ═══════════════════════════════════════
   Brand Panel (Left)
   ═══════════════════════════════════════ */
.brand-panel {
  flex: 1;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-inner {
  text-align: center;
  padding: 48px;
  max-width: 420px;
  animation: brandEnter 1s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes brandEnter {
  from { opacity: 0; transform: translateY(40px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.brand-logo {
  margin-bottom: 36px;
  display: flex;
  justify-content: center;
}

.brand-logo svg {
  filter: drop-shadow(0 0 20px rgba(99, 102, 241, 0.3));
}

.brand-title {
  font-size: 36px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px;
  letter-spacing: 4px;
  text-shadow: 0 0 40px rgba(99, 102, 241, 0.3);
}

.brand-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
  margin: 0 0 36px;
  letter-spacing: 4px;
}

.brand-divider {
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.4), transparent);
  margin: 0 auto 36px;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 13px;
  line-height: 1.5;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.04);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(4px);
}

.feature-item:hover {
  background: rgba(99, 102, 241, 0.08);
  border-color: rgba(99, 102, 241, 0.15);
  color: rgba(255, 255, 255, 0.7);
  padding-left: 20px;
}

.feat-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(99, 102, 241, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-light);
}

/* ═══════════════════════════════════════
   Form Panel (Right)
   ═══════════════════════════════════════ */
.form-panel {
  width: 480px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  position: relative;
  z-index: 2;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(32px);
  -webkit-backdrop-filter: blur(32px);
  border-left: 1px solid rgba(255, 255, 255, 0.06);
}

/* 左侧渐变边线 */
.form-panel::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10%;
  bottom: 10%;
  width: 2px;
  background: linear-gradient(to bottom, transparent, var(--primary-light), var(--accent-cyan), transparent);
  border-radius: 0 1px 1px 0;
  opacity: 0.6;
}

.form-container {
  width: 100%;
  max-width: 340px;
  animation: formEnter 1s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
}

@keyframes formEnter {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.form-header {
  margin-bottom: 40px;
}

.form-title {
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px;
  letter-spacing: -0.02em;
}

.form-subtitle {
  font-size: 14px;
  color: var(--text-tertiary);
  margin: 0;
}

/* ── Form Elements ── */
.login-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.input-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.login-form :deep(.el-input__wrapper) {
  background: var(--bg-color);
  border-radius: 10px;
  padding: 2px 16px;
  box-shadow: none !important;
  border: 1.5px solid var(--border-color);
  transition: var(--transition-smooth);
}

.login-form :deep(.el-input__wrapper:hover) {
  border-color: var(--primary-300);
  background: var(--bg-white);
}

.login-form :deep(.el-input__wrapper.is-focus) {
  border-color: var(--primary-color);
  background: var(--bg-white);
  box-shadow: 0 0 0 3px var(--accent-cyan-dim) !important;
}

.login-form :deep(.el-input__inner) {
  color: var(--text-primary);
  height: 46px;
  font-size: 14px;
}

.login-form :deep(.el-input__inner::placeholder) {
  color: var(--text-tertiary);
  font-size: 13px;
}

.login-form :deep(.el-input__prefix-inner) {
  color: var(--text-tertiary);
  transition: color 0.2s;
}

.login-form :deep(.el-input__wrapper.is-focus .el-input__prefix-inner) {
  color: var(--primary-color);
}

/* ── Login Button ── */
.login-btn {
  width: 100%;
  height: 48px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 3px;
  margin-top: 8px;
  background: var(--gradient-primary);
  border: none;
  transition: var(--transition-smooth);
}

.login-btn:hover {
  background: var(--gradient-primary-hover);
  box-shadow: var(--shadow-primary-lg);
  transform: translateY(-1px);
}

.login-btn:active {
  transform: translateY(0);
  box-shadow: none;
}

/* ── Footer ── */
.form-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 32px;
  font-size: 11px;
  color: var(--text-tertiary);
  letter-spacing: 0.5px;
}

.footer-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--text-tertiary);
  opacity: 0.5;
}

/* ═══════════════════════════════════════
   Responsive
   ═══════════════════════════════════════ */
@media (max-width: 860px) {
  .brand-panel { display: none; }
  .form-panel { width: 100%; padding: 32px 24px; }
  .mesh-canvas { opacity: 0.3; }
}
</style>
