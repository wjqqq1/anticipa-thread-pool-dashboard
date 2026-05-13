import axios from 'axios'
import type { InternalAxiosRequestConfig, AxiosResponse, AxiosRequestConfig } from 'axios'
import { ElNotification } from 'element-plus'

// 通过 Vite 代理转发到后端，避免跨域问题
// 开发环境: 请求 → localhost:3001/api/anticipa-dashboard/xxx → Vite代理 → localhost:9010/api/anticipa-dashboard/xxx
const instance = axios.create({
  baseURL: '/api/anticipa-dashboard',
  timeout: 30000,
})

// 清除认证信息并跳转登录
function redirectToLogin() {
  localStorage.removeItem('auth')
  window.location.hash = '#/login'
}

// Request interceptor - attach token
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    try {
      const authData = JSON.parse(localStorage.getItem('auth') || '{}')
      if (authData.token) {
        config.headers.token = authData.token
      }
    } catch {
      // ignore
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor - match @vben/request behavior with responseReturn: 'data'
// Automatically extract inner `data` when `code === 0`
// Does NOT try to extract arrays from paginated objects — views handle { records, total } directly
instance.interceptors.response.use(
  (response: AxiosResponse) => {
    const body = response.data
    // If response has standard { code, data, message } wrapper, extract inner data
    if (body && typeof body === 'object' && 'code' in body) {
      // Business-level 401 — token invalid or expired
      if (body.code === 401) {
        ElNotification({
          title: '登录已过期',
          message: body.message || '请重新登录',
          type: 'warning',
          duration: 3000,
        })
        redirectToLogin()
        return Promise.reject(new Error(body.message || '未登录'))
      }
      if (body.code === 0 || body.code === '0' || body.code === 200) {
        return body.data
      }
      // Non-zero code — reject so callers can catch errors
      return Promise.reject(new Error(body.message || '请求失败'))
    }
    // Non-standard format (e.g. raw array) — return as-is
    return body
  },
  (error) => {
    if (error.response?.status === 401) {
      ElNotification({
        title: '登录已过期',
        message: '请重新登录',
        type: 'warning',
        duration: 3000,
      })
      redirectToLogin()
      return Promise.reject(error)
    }
    return Promise.reject(error)
  },
)

// Typed wrapper to ensure correct return types
const request = {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return instance.get(url, config) as Promise<T>
  },
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return instance.post(url, data, config) as Promise<T>
  },
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return instance.put(url, data, config) as Promise<T>
  },
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return instance.delete(url, config) as Promise<T>
  },
}

export default request
