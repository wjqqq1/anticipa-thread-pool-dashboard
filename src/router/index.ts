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
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: { title: '概览', icon: 'Odometer' },
      },
      {
        path: 'services',
        name: 'Services',
        component: () => import('@/views/services/List.vue'),
        meta: { title: '服务列表', icon: 'Monitor' },
      },
      {
        path: 'thread-pools',
        name: 'ThreadPools',
        component: () => import('@/views/thread-pools/List.vue'),
        meta: { title: '动态线程池', icon: 'Setting' },
      },
      {
        path: 'thread-pools/instances',
        name: 'ThreadPoolInstances',
        component: () => import('@/views/thread-pools/Instances.vue'),
        meta: { title: '线程池实例', icon: 'Cpu', hidden: true },
      },
      {
        path: 'thread-pools/web',
        name: 'WebThreadPools',
        component: () => import('@/views/thread-pools/WebList.vue'),
        meta: { title: 'Web线程池', icon: 'Connection' },
      },
      {
        path: 'thread-pools/web/instances',
        name: 'WebThreadPoolInstances',
        component: () => import('@/views/thread-pools/WebInstances.vue'),
        meta: { title: 'Web线程池实例', icon: 'Cpu', hidden: true },
      },
      {
        path: 'grafana',
        name: 'Grafana',
        component: () => import('@/views/grafana/Index.vue'),
        meta: { title: 'Grafana 监控', icon: 'DataAnalysis' },
      },
      {
        path: 'ai',
        name: 'AI',
        component: () => import('@/views/ai/Index.vue'),
        meta: { title: 'AI 助手', icon: 'MagicStick' },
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
