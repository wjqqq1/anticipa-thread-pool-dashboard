import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'

export interface TabItem {
  path: string
  name: string
  title: string
  query: Record<string, string>
  closable: boolean
}

const MAX_TABS = 5

export const useTabsStore = defineStore('tabs', () => {
  const tabs = ref<TabItem[]>([
    { path: '/dashboard', name: 'Dashboard', title: '概览', query: {}, closable: false },
  ])
  const activeTabPath = ref('/dashboard')

  // 当前所有标签对应的组件名（用于 keep-alive include）
  const cachedNames = computed(() => tabs.value.map((t) => t.name))

  function addTab(route: RouteLocationNormalized) {
    const { path, name, meta, query } = route
    const tabName = name as string
    const tabTitle = (meta?.title as string) || tabName

    // 已存在则激活
    const existing = tabs.value.find((t) => t.path === path && isQueryMatch(t.query, query as Record<string, string | string[] | null | undefined>))
    if (existing) {
      activeTabPath.value = existing.path
      return
    }

    // 超过上限：移除最早可关闭的标签
    if (tabs.value.length >= MAX_TABS) {
      const firstClosable = tabs.value.find((t) => t.closable)
      if (firstClosable) {
        const idx = tabs.value.indexOf(firstClosable)
        tabs.value.splice(idx, 1)
      }
    }

    const newTab: TabItem = {
      path,
      name: tabName,
      title: tabTitle,
      query: Object.fromEntries(
        Object.entries(query).map(([k, v]) => [k, String(v)])
      ),
      closable: path !== '/dashboard',
    }
    tabs.value.push(newTab)
    activeTabPath.value = path
  }

  function closeTab(path: string) {
    const idx = tabs.value.findIndex((t) => t.path === path)
    if (idx === -1) return
    if (!tabs.value[idx].closable) return

    const isActive = activeTabPath.value === path
    tabs.value.splice(idx, 1)

    // 如果关闭的是当前标签，切换到相邻标签
    if (isActive && tabs.value.length > 0) {
      const nextIdx = Math.min(idx, tabs.value.length - 1)
      activeTabPath.value = tabs.value[nextIdx].path
    }

    return isActive ? activeTabPath.value : null
  }

  function setActive(path: string) {
    activeTabPath.value = path
  }

  function isQueryMatch(q1: Record<string, string>, q2: Record<string, string | string[] | null | undefined>) {
    const keys1 = Object.keys(q1)
    const keys2 = Object.keys(q2)
    if (keys1.length !== keys2.length) return false
    return keys1.every((k) => String(q2[k] ?? '') === q1[k])
  }

  return { tabs, activeTabPath, cachedNames, addTab, closeTab, setActive }
})
