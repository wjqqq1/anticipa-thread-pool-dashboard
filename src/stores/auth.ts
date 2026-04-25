import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api'
import type { UserInfo } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>('')
  const userInfo = ref<UserInfo | null>(null)

  const isLoggedIn = computed(() => !!token.value)

  async function login(username: string, password: string) {
    try {
      const result = await authApi.login({ username, password }) as { accessToken: string }
      token.value = result.accessToken
      try {
        userInfo.value = await authApi.getUserInfo() as UserInfo
      } catch {
        // User info fetch is non-critical
      }
      return { code: 0, data: result, message: 'ok' }
    } catch (e: any) {
      return { code: -1, data: null, message: e?.message || '登录失败' }
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch {
      // ignore
    }
    token.value = ''
    userInfo.value = null
  }

  return { token, userInfo, isLoggedIn, login, logout }
}, {
  persist: true,
})
