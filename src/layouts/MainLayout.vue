<template>
  <div class="layout">
    <aside class="sidebar" :class="{ collapsed: appStore.sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo">
          <div class="logo-icon">
            <el-icon :size="24"><Odometer /></el-icon>
          </div>
          <transition name="fade">
            <span v-show="!appStore.sidebarCollapsed" class="logo-text">Anticipa</span>
          </transition>
        </div>
      </div>
      <el-menu
        :default-active="currentRoute"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        background-color="#1e1e2d"
        text-color="#a2a3b7"
        active-text-color="#ffffff"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <template #title>概览</template>
        </el-menu-item>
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
        <el-menu-item index="/ai">
          <el-icon><MagicStick /></el-icon>
          <template #title>AI 助手</template>
        </el-menu-item>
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
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta?.title">{{ route.meta.title }}</el-breadcrumb-item>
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
      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="slide-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useAuthStore, useAppStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()

const currentRoute = computed(() => route.path)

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

.logo-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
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

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}
</style>
