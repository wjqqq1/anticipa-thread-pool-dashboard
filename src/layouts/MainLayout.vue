<template>
  <div class="layout">
    <aside class="sidebar" :class="{ collapsed: appStore.sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo">
          <svg class="sidebar-logo-svg" viewBox="0 0 48 48" width="32" height="32">
            <defs>
              <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#60A5FA" />
                <stop offset="100%" stop-color="#818CF8" />
              </linearGradient>
            </defs>
            <!-- Ripples -->
            <path d="M 6 38 Q 24 43 42 38" fill="none" stroke="url(#lg)" stroke-width="0.8" stroke-linecap="round" opacity="0.3"/>
            <path d="M 12 28 Q 24 32 36 28" fill="none" stroke="url(#lg)" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
            <path d="M 18 18 Q 24 21 30 18" fill="none" stroke="url(#lg)" stroke-width="1.5" stroke-linecap="round"/>
            <!-- AI spark -->
            <circle cx="24" cy="9" r="2.5" fill="url(#lg)"/>
            <circle cx="24" cy="9" r="1" fill="#ffffff" opacity="0.85"/>
          </svg>
          <transition name="fade">
            <span v-show="!appStore.sidebarCollapsed" class="logo-text">Anticipa</span>
          </transition>
        </div>
      </div>
      <el-menu
        :default-active="currentRoute"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        background-color="#0f0f1a"
        text-color="#8b8ca7"
        active-text-color="#ffffff"
        router
        class="sidebar-menu"
      >
        <!-- 概览菜单项 (temporarily hidden) -->
        <!-- <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <template #title>概览</template>
        </el-menu-item> -->
        <el-menu-item index="/services">
          <el-icon><Monitor /></el-icon>
          <template #title>服务列表</template>
        </el-menu-item>
        <el-sub-menu index="/thread-pools">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>线程池管理</span>
          </template>
          <el-menu-item index="/thread-pools">
            <el-icon><Collection /></el-icon>
            <span>动态线程池</span>
          </el-menu-item>
          <el-menu-item index="/thread-pools/web">
            <el-icon><Connection /></el-icon>
            <span>Web 线程池</span>
          </el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/grafana">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>Grafana 监控</template>
        </el-menu-item>
        <el-sub-menu index="/ai">
          <template #title>
            <el-icon><MagicStick /></el-icon>
            <span>AI 助手</span>
          </template>
          <el-menu-item index="/ai">
            <el-icon><ChatDotRound /></el-icon>
            <span>AI 对话</span>
          </el-menu-item>
          <el-menu-item index="/ai/scheduled-tasks">
            <el-icon><Timer /></el-icon>
            <span>AI 定时分析</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </aside>
    <div class="main-area" :class="{ collapsed: appStore.sidebarCollapsed }">
      <header class="top-header">
        <div class="header-left">
          <el-button text @click="appStore.toggleSidebar" class="collapse-btn">
            <el-icon :size="20">
              <Fold v-if="!appStore.sidebarCollapsed" />
              <Expand v-else />
            </el-icon>
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="(item, index) in breadcrumbs"
              :key="index"
              :to="item.path ? { path: item.path } : undefined"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tooltip content="Grafana 监控" placement="bottom">
            <el-button text class="header-btn" @click="router.push('/grafana')">
              <el-icon :size="18"><DataAnalysis /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="AI 助手" placement="bottom">
            <el-button text class="header-btn" @click="router.push('/ai')">
              <el-icon :size="18"><MagicStick /></el-icon>
            </el-button>
          </el-tooltip>
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">{{ authStore.userInfo?.username?.charAt(0)?.toUpperCase() }}</el-avatar>
              <span class="username">{{ authStore.userInfo?.username || 'Admin' }}</span>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- ═══ Tab Bar ═══ -->
      <div class="tab-bar">
        <div class="tab-list">
          <div
            v-for="tab in tabsStore.tabs"
            :key="tab.path"
            class="tab-item"
            :class="{ active: tab.path === tabsStore.activeTabPath }"
            @click="switchTab(tab)"
          >
            <span class="tab-title">{{ tab.title }}</span>
            <span
              v-if="tab.closable"
              class="tab-close"
              @click.stop="closeTab(tab)"
            >
              <el-icon :size="12"><Close /></el-icon>
            </span>
          </div>
        </div>
      </div>

      <main class="main-content">
        <router-view v-slot="{ Component }">
          <keep-alive :include="tabsStore.cachedNames">
            <component :is="Component" :key="route.fullPath" />
          </keep-alive>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Close } from '@element-plus/icons-vue'
import { useAuthStore, useAppStore, useTabsStore } from '@/stores'
import type { TabItem } from '@/stores/tabs'

interface BreadcrumbItem {
  title: string
  path?: string
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()
const tabsStore = useTabsStore()

const currentRoute = computed(() => route.path)

// 监听路由变化，自动添加标签
watch(
  () => route.fullPath,
  () => {
    if (route.name && route.meta?.title) {
      tabsStore.addTab(route)
    }
  },
  { immediate: true }
)

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const meta = route.meta as { breadcrumb?: BreadcrumbItem[] }
  if (meta?.breadcrumb?.length) {
    return meta.breadcrumb
  }
  const items: BreadcrumbItem[] = [{ title: '首页', path: '/dashboard' }]
  if (route.meta?.title && route.path !== '/dashboard') {
    items.push({ title: route.meta.title as string })
  }
  return items
})

function switchTab(tab: TabItem) {
  if (tab.path === tabsStore.activeTabPath) return
  router.push({ path: tab.path, query: tab.query })
}

function closeTab(tab: TabItem) {
  const redirectPath = tabsStore.closeTab(tab.path)
  if (redirectPath) {
    const target = tabsStore.tabs.find((t) => t.path === redirectPath)
    router.push({ path: redirectPath, query: target?.query })
  }
}

function handleCommand(command: string) {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(async () => {
      await authStore.logout()
      router.push('/login')
    })
  }
}
</script>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  flex-shrink: 0;
  overflow: hidden;
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed-width);
}

.sidebar-header {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
}

.sidebar-logo-svg {
  flex-shrink: 0;
  filter: drop-shadow(0 0 10px rgba(99, 102, 241, 0.2));
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-white);
  white-space: nowrap;
  letter-spacing: 0.5px;
}

.sidebar-menu {
  flex: 1;
  overflow-y: auto;
  border-right: none;
  padding: 8px 0;
}

.sidebar-menu .el-menu-item,
.sidebar-menu .el-sub-menu__title {
  height: 44px;
  line-height: 44px;
  margin: 2px 8px;
  border-radius: 8px;
  width: auto;
}

.sidebar-menu .el-menu-item:hover {
  background-color: var(--bg-sidebar-hover) !important;
}

.sidebar-menu .el-menu-item.is-active {
  background-color: var(--bg-sidebar-active) !important;
  position: relative;
}

.sidebar-menu .el-menu-item.is-active::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 20px;
  background: var(--primary-color);
  border-radius: 0 3px 3px 0;
}

.sidebar-menu .el-sub-menu .el-menu {
  background-color: transparent;
}

.sidebar-menu .el-sub-menu .el-menu .el-menu-item {
  padding-left: 56px !important;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: margin-left 0.3s ease;
}

.top-header {
  height: var(--header-height);
  background: var(--bg-white);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
  box-shadow: var(--shadow-sm);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  color: var(--text-secondary);
  padding: 4px;
}

.collapse-btn:hover {
  color: var(--primary-color);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  color: var(--text-secondary);
}

.header-btn:hover {
  background: var(--primary-bg);
  color: var(--primary-color);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px 4px 4px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.user-info:hover {
  background: var(--bg-color);
}

.user-avatar {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  color: white;
  font-weight: 600;
  font-size: 14px;
}

.username {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.dropdown-icon {
  color: var(--text-tertiary);
  font-size: 12px;
}

/* ═══ Tab Bar ═══ */
.tab-bar {
  background: var(--bg-white);
  border-bottom: 1px solid var(--border-color);
  padding: 0 16px;
  flex-shrink: 0;
  user-select: none;
}

.tab-list {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  padding: 6px 0;
}

.tab-list::-webkit-scrollbar {
  height: 0;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition-fast);
  white-space: nowrap;
  flex-shrink: 0;
  border: 1px solid transparent;
}

.tab-item:hover {
  background: var(--bg-color);
  color: var(--text-primary);
}

.tab-item.active {
  background: var(--primary-bg);
  color: var(--primary-color);
  font-weight: 500;
  border-color: rgba(99, 102, 241, 0.15);
}

.tab-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  color: var(--text-tertiary);
  transition: var(--transition-fast);
}

.tab-close:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.tab-item.active .tab-close {
  color: var(--primary-light);
}

.tab-item.active .tab-close:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

/* ═══ Main Content ═══ */
.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}
</style>
