import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { title: '登录', noAuth: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/services',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: { title: '概览', icon: 'Odometer', breadcrumb: [{ title: '首页', path: '/dashboard' }] },
      },
      {
        path: 'services',
        name: 'Services',
        component: () => import('@/views/services/List.vue'),
        meta: { title: '服务列表', icon: 'Monitor', breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: '服务列表' }] },
      },
      {
        path: 'thread-pools',
        name: 'ThreadPools',
        component: () => import('@/views/thread-pools/List.vue'),
        meta: { title: '动态线程池', icon: 'Setting', breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: '服务列表', path: '/services' }, { title: '动态线程池' }] },
      },
      {
        path: 'thread-pools/instances',
        name: 'ThreadPoolInstances',
        component: () => import('@/views/thread-pools/Instances.vue'),
        meta: { title: '线程池实例', icon: 'Cpu', hidden: true, breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: '服务列表', path: '/services' }, { title: '动态线程池', path: '/thread-pools' }, { title: '线程池实例' }] },
      },
      {
        path: 'thread-pools/web',
        name: 'WebThreadPools',
        component: () => import('@/views/thread-pools/WebList.vue'),
        meta: { title: 'Web线程池', icon: 'Connection', breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: '服务列表', path: '/services' }, { title: 'Web线程池' }] },
      },
      {
        path: 'thread-pools/web/instances',
        name: 'WebThreadPoolInstances',
        component: () => import('@/views/thread-pools/WebInstances.vue'),
        meta: { title: 'Web线程池实例', icon: 'Cpu', hidden: true, breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: '服务列表', path: '/services' }, { title: 'Web线程池', path: '/thread-pools/web' }, { title: 'Web线程池实例' }] },
      },
      {
        path: 'grafana',
        name: 'Grafana',
        component: () => import('@/views/grafana/Index.vue'),
        meta: { title: 'Grafana 监控', icon: 'DataAnalysis', breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: 'Grafana 监控' }] },
      },
      {
        path: 'ai',
        name: 'AI',
        component: () => import('@/views/ai/Index.vue'),
        meta: { title: 'AI 对话', icon: 'MagicStick', breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: 'AI 助手' }, { title: 'AI 对话' }] },
      },
      {
        path: 'ai/scheduled-tasks',
        name: 'AIScheduledTasks',
        component: () => import('@/views/ai/ScheduledTasks.vue'),
        meta: { title: 'AI 定时分析', icon: 'Timer', breadcrumb: [{ title: '首页', path: '/dashboard' }, { title: 'AI 助手' }, { title: 'AI 定时分析' }] },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()
  if (to.meta.noAuth) {
    next()
  } else if (!authStore.isLoggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router
