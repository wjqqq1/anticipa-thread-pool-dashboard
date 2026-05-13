<template>
  <div class="dashboard">
    <!-- Hero Section -->
    <div class="hero-section">
      <div class="hero-bg-pattern"></div>
      <div class="hero-content">
        <div class="hero-top">
          <div class="hero-badge">
            <span class="hero-badge-dot"></span>
            v1.0.0
          </div>
          <div class="hero-tech">
            <el-tag size="small" effect="plain" round>Vue 3</el-tag>
            <el-tag size="small" effect="plain" round>TypeScript</el-tag>
            <el-tag size="small" effect="plain" round>Element Plus</el-tag>
            <el-tag size="small" effect="plain" round>Vite</el-tag>
          </div>
        </div>
        <h1 class="hero-title">
          Anticipa
          <span class="hero-title-light">Thread Pool Dashboard</span>
        </h1>
        <div class="hero-subtitle-row">
          <span class="hero-subtitle">动态线程池管理控制台</span>
          <span class="hero-subtitle-sep"></span>
          <span class="hero-subtitle-meta">一站式管理与监控平台</span>
        </div>
        <p class="hero-desc">
          支持运行时参数动态调整、多种队列类型切换、AI 智能分析建议、
          Grafana 监控集成，帮助团队高效管理和运维线程池。
        </p>
        <div class="hero-actions">
          <el-button type="primary" size="default" round @click="navigateTo('/thread-pools')">
            开始使用
            <el-icon><ArrowRight /></el-icon>
          </el-button>
          <el-button size="default" plain round @click="navigateTo('/ai')">
            AI 智能分析
          </el-button>
        </div>
      </div>
      <div class="hero-stats">
        <div class="hero-stat-item">
          <span class="hero-stat-value">6</span>
          <span class="hero-stat-label">核心模块</span>
        </div>
        <div class="hero-stat-divider"></div>
        <div class="hero-stat-item">
          <span class="hero-stat-value">3</span>
          <span class="hero-stat-label">Web 容器支持</span>
        </div>
        <div class="hero-stat-divider"></div>
        <div class="hero-stat-item">
          <span class="hero-stat-value">5</span>
          <span class="hero-stat-label">队列类型</span>
        </div>
      </div>
    </div>

    <!-- Feature Cards -->
    <el-row :gutter="24" class="features-row">
      <el-col
        :xs="24" :sm="12" :md="8"
        v-for="feature in features"
        :key="feature.title"
        class="features-col"
      >
        <el-card shadow="never" class="feature-card" @click="navigateTo(feature.path)">
          <div class="feature-card-bg" :style="{ background: `linear-gradient(135deg, ${feature.bg} 0%, transparent 100%)` }"></div>
          <div class="feature-card-top">
            <div class="feature-icon" :style="{ background: feature.gradient }">
              <el-icon :size="22" color="#fff"><component :is="feature.icon" /></el-icon>
            </div>
            <el-tag
              size="small"
              :color="feature.tagBg"
              :style="{ color: feature.color, border: 'none' }"
              round
            >
              {{ feature.tag }}
            </el-tag>
          </div>
          <div class="feature-card-body">
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-desc">{{ feature.desc }}</p>
          </div>
          <div class="feature-card-footer">
            <span class="feature-action">
              进入模块
              <el-icon class="feature-action-icon"><ArrowRight /></el-icon>
            </span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Bottom Grid -->
    <el-row :gutter="24" class="bottom-row">
      <el-col :xs="24" :md="16">
        <el-card shadow="never" class="section-card">
          <template #header>
            <div class="section-header">
              <div class="section-header-left">
                <div class="section-header-icon" :style="{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }">
                  <el-icon :size="16" color="#fff"><Aim /></el-icon>
                </div>
                <span class="section-title">核心能力</span>
              </div>
            </div>
          </template>
          <el-row :gutter="16">
            <el-col
              :xs="24" :sm="12"
              v-for="cap in capabilities"
              :key="cap.title"
              class="cap-col"
            >
              <div class="cap-card" @click="navigateTo(cap.path)">
                <div class="cap-card-header">
                  <div class="cap-card-icon" :style="{ background: cap.gradient }">
                    <el-icon :size="16" color="#fff"><component :is="cap.icon" /></el-icon>
                  </div>
                  <div class="cap-card-title-group">
                    <span class="cap-card-title">{{ cap.title }}</span>
                    <span class="cap-card-subtitle">{{ cap.subtitle }}</span>
                  </div>
                </div>
                <p class="cap-card-desc">{{ cap.desc }}</p>
                <div class="cap-card-meta">
                  <span v-for="(item, i) in cap.highlights" :key="i" class="cap-card-tag">{{ item }}</span>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never" class="section-card">
          <template #header>
            <div class="section-header">
              <div class="section-header-left">
                <div class="section-header-icon" :style="{ background: 'linear-gradient(135deg, #10b981, #059669)' }">
                  <el-icon :size="16" color="#fff"><Connection /></el-icon>
                </div>
                <span class="section-title">快速导航</span>
              </div>
            </div>
          </template>
          <div class="nav-list">
            <div
              v-for="link in quickLinks"
              :key="link.title"
              class="nav-item"
              @click="navigateTo(link.path)"
            >
              <div class="nav-item-icon" :style="{ background: link.bg }">
                <el-icon :size="16" :color="link.color"><component :is="link.icon" /></el-icon>
              </div>
              <div class="nav-item-text">
                <span class="nav-item-title">{{ link.title }}</span>
                <span class="nav-item-path">{{ link.path }}</span>
              </div>
              <el-icon class="nav-item-arrow" :size="14"><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Dashboard' })
import { useRouter } from 'vue-router'
import {
  Monitor, Setting, Connection, DataAnalysis,
  MagicStick, Warning, TrendCharts, Aim, ArrowRight,
} from '@element-plus/icons-vue'

const router = useRouter()

const features = [
  {
    title: '动态线程池管理',
    desc: '实时查看和管理动态线程池配置，支持运行时参数动态调整与队列类型切换',
    tag: '运行时调整',
    icon: Setting,
    color: '#6366f1',
    tagBg: '#eef2ff',
    bg: 'rgba(99, 102, 241, 0.06)',
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
    path: '/thread-pools',
  },
  {
    title: 'Web 容器线程池',
    desc: '管理 Tomcat / Jetty / Undertow 等 Web 容器线程池参数，保障服务稳定运行',
    tag: 'Tomcat · Jetty · Undertow',
    icon: Connection,
    color: '#10b981',
    tagBg: '#ecfdf5',
    bg: 'rgba(16, 185, 129, 0.06)',
    gradient: 'linear-gradient(135deg, #10b981, #34d399)',
    path: '/thread-pools/web',
  },
  {
    title: 'Grafana 监控集成',
    desc: '原生集成 Grafana 监控面板，直观查看线程池运行指标与历史趋势数据',
    tag: '可视化',
    icon: DataAnalysis,
    color: '#f59e0b',
    tagBg: '#fffbeb',
    bg: 'rgba(245, 158, 11, 0.06)',
    gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
    path: '/grafana',
  },
  {
    title: 'AI 智能分析助手',
    desc: '基于 AI 分析线程池运行状态，提供优化建议、容量规划和异常检测，辅助运维决策',
    tag: 'AI 驱动',
    icon: MagicStick,
    color: '#8b5cf6',
    tagBg: '#f5f3ff',
    bg: 'rgba(139, 92, 246, 0.06)',
    gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
    path: '/ai',
  },
  {
    title: '实时告警与通知',
    desc: '支持队列积压、拒绝请求、高负载等多维度告警策略，多渠道即时通知',
    tag: '多维度',
    icon: Warning,
    color: '#ef4444',
    tagBg: '#fef2f2',
    bg: 'rgba(239, 68, 68, 0.06)',
    gradient: 'linear-gradient(135deg, #ef4444, #f87171)',
    path: '/services',
  },
  {
    title: 'AI 定时任务分析',
    desc: '定时对线程池运行数据进行 AI 深度分析，自动生成优化报告与容量规划建议，智能识别异常模式',
    tag: '智能化',
    icon: Aim,
    color: '#ec4899',
    tagBg: '#fdf2f8',
    bg: 'rgba(236, 72, 153, 0.06)',
    gradient: 'linear-gradient(135deg, #ec4899, #f472b6)',
    path: '/ai/scheduled-tasks',
  },
]

const capabilities = [
  {
    title: '运行时参数动态调整',
    subtitle: 'Hot Parameter Update',
    desc: '支持在线修改核心线程数、最大线程数、队列容量、保活时间等核心参数，修改后即时生效，无需重启应用服务，保障业务零中断。同时提供参数变更历史追溯，方便审计与回滚。',
    highlights: ['零重启', '即时生效', '变更追溯'],
    icon: Setting,
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
    path: '/thread-pools',
  },
  {
    title: '多队列类型支持',
    subtitle: 'Multiple Queue Types',
    desc: '内置 LinkedBlockingQueue、ArrayBlockingQueue、SynchronousQueue、DelayQueue、ResizableCapacityLinkedBlockingQueue 五种队列策略，支持运行时动态切换，满足不同业务场景对任务排队和背压处理的差异化需求。',
    highlights: ['5 种队列', '动态切换', '场景适配'],
    icon: Connection,
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #34d399)',
    path: '/thread-pools',
  },
  {
    title: 'Web 容器线程池管理',
    subtitle: 'Tomcat · Jetty · Undertow',
    desc: '深度适配 Tomcat、Jetty、Undertow 三大主流 Web 容器，统一管理其内部线程池配置。实时监控 Web 容器工作线程状态、队列积压情况，支持线程池参数动态调整，保障 Web 服务层的高可用与弹性伸缩。',
    highlights: ['3 种容器', '统一管理', '实时监控'],
    icon: Monitor,
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
    path: '/thread-pools/web',
  },
  {
    title: 'AI 智能分析引擎',
    subtitle: 'AI-Powered Analysis',
    desc: '基于历史运行数据与实时指标，AI 引擎自动分析线程池健康状态，智能识别队列积压、线程饥饿、拒绝策略触发等异常模式，并给出参数优化建议与容量规划报告，辅助运维决策。',
    highlights: ['异常识别', '优化建议', '容量规划'],
    icon: MagicStick,
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
    path: '/ai',
  },
  {
    title: '拒绝策略运行时热切换',
    subtitle: 'Hot-Swap Reject Policy',
    desc: '支持在运行时动态切换 AbortPolicy、CallerRunsPolicy、DiscardPolicy、DiscardOldestPolicy 等拒绝策略，无需重启线程池。配合 AI 分析引擎，可根据当前负载情况智能推荐最佳策略，提升系统弹性与容错能力。',
    highlights: ['热切换', 'AI 推荐', '弹性容错'],
    icon: TrendCharts,
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, #ef4444, #f87171)',
    path: '/thread-pools',
  },
  {
    title: 'Grafana 监控大盘集成',
    subtitle: 'Grafana Dashboard',
    desc: '原生集成 Grafana 监控面板，开箱即用的线程池监控大盘，提供核心线程利用率、队列积压趋势、拒绝次数、任务执行耗时等关键指标的可视化展示。支持自定义图表与告警规则配置。',
    highlights: ['即开即用', '指标可视化', '自定义告警'],
    icon: DataAnalysis,
    color: '#3b82f6',
    gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
    path: '/grafana',
  },
]

const quickLinks = [
  { title: '动态线程池', icon: Setting, color: '#6366f1', bg: '#eef2ff', path: '/thread-pools' },
  { title: 'Web 线程池', icon: Connection, color: '#10b981', bg: '#ecfdf5', path: '/thread-pools/web' },
  { title: '服务列表', icon: Monitor, color: '#3b82f6', bg: '#eff6ff', path: '/services' },
  { title: 'Grafana 监控', icon: DataAnalysis, color: '#f59e0b', bg: '#fffbeb', path: '/grafana' },
  { title: 'AI 智能助手', icon: MagicStick, color: '#8b5cf6', bg: '#f5f3ff', path: '/ai' },
  { title: 'AI 定时分析', icon: Aim, color: '#ec4899', bg: '#fdf2f8', path: '/ai/scheduled-tasks' },
]

function navigateTo(path: string) {
  router.push(path)
}
</script>

<style scoped>
.dashboard {
  width: 100%;
}

/* ═══════════════════════════════════
   Hero Section
   ═══════════════════════════════════ */
.hero-section {
  position: relative;
  margin-bottom: 28px;
  padding: 40px 40px 32px;
  background: linear-gradient(135deg, var(--primary-50) 0%, #f8faff 40%, var(--bg-white) 100%);
  border-radius: 16px;
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.hero-bg-pattern {
  position: absolute;
  top: -60%;
  right: -10%;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.04) 0%, transparent 70%);
  pointer-events: none;
}

.hero-content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1;
}

.hero-top {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  color: var(--primary-color);
  background: var(--primary-bg);
  letter-spacing: 0.04em;
}

.hero-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary-color);
}

.hero-tech {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hero-title {
  font-size: 32px;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.02em;
  margin: 0;
  line-height: 1.2;
}

.hero-title-light {
  font-weight: 300;
  color: var(--text-secondary);
}

.hero-subtitle-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.hero-subtitle {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary-color);
}

.hero-subtitle-sep {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--text-quaternary);
}

.hero-subtitle-meta {
  font-size: 14px;
  color: var(--text-tertiary);
}

.hero-desc {
  font-size: 14px;
  color: var(--text-tertiary);
  line-height: 1.8;
  max-width: 640px;
  margin: 0;
}

.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}

.hero-stats {
  position: relative;
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border-light);
  z-index: 1;
}

.hero-stat-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.hero-stat-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.hero-stat-label {
  font-size: 12px;
  color: var(--text-tertiary);
}

.hero-stat-divider {
  width: 1px;
  height: 32px;
  background: var(--border-light);
}

/* ═══════════════════════════════════
   Feature Cards
   ═══════════════════════════════════ */
.features-row {
  margin-bottom: 24px;
}

.features-col {
  margin-bottom: 24px;
}

.feature-card {
  position: relative;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 14px;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
  border-color: var(--primary-color);
}

.feature-card-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.feature-card:hover .feature-card-bg {
  opacity: 1;
}

.feature-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  position: relative;
  z-index: 1;
}

.feature-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.feature-card-body {
  flex: 1;
  position: relative;
  z-index: 1;
}

.feature-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.feature-desc {
  font-size: 13px;
  color: var(--text-tertiary);
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.feature-card-footer {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border-light);
  position: relative;
  z-index: 1;
}

.feature-action {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-quaternary);
  transition: all 0.2s ease;
}

.feature-action-icon {
  transition: transform 0.2s ease;
}

.feature-card:hover .feature-action {
  color: var(--primary-color);
}

.feature-card:hover .feature-action-icon {
  transform: translateX(4px);
}

/* ═══════════════════════════════════
   Bottom Grid
   ═══════════════════════════════════ */
.bottom-row {
  margin-bottom: 20px;
}

.section-card {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-header-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

/* ── Capability Cards ── */
.cap-col {
  margin-bottom: 12px;
}

.cap-card {
  padding: 18px 18px 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.25s ease;
  border: 1px solid var(--border-light);
  background: var(--bg-white);
  height: 100%;
  display: flex;
  flex-direction: column;
}

.cap-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  border-color: var(--border-color);
}

.cap-card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.cap-card-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cap-card-title-group {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.cap-card-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.cap-card-subtitle {
  font-size: 11px;
  color: var(--text-quaternary);
  font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cap-card-desc {
  font-size: 12px;
  color: var(--text-tertiary);
  line-height: 1.65;
  margin: 0 0 12px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cap-card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cap-card-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--bg-color);
}

/* ── Navigation List ── */
.nav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: var(--bg-color);
  transform: translateX(2px);
}

.nav-item-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-item-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.nav-item-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.nav-item-path {
  font-size: 11px;
  font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
  color: var(--text-quaternary);
}

.nav-item-arrow {
  color: var(--text-quaternary);
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.nav-item:hover .nav-item-arrow {
  color: var(--primary-color);
  transform: translateX(3px);
}
</style>
