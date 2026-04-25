import request from '@/utils/request'
import type { LoginParams } from '@/types'

// ============================
// Auth API
// ============================
export const authApi = {
  login(params: LoginParams) {
    return request.post('/auth/login', params)
  },
  getUserInfo() {
    return request.get('/user')
  },
  logout() {
    return request.post('/auth/logout')
  },
}

// ============================
// Projects / Services API
// ============================
export const projectApi = {
  getList() {
    return request.get('/projects')
  },
}

// ============================
// Thread Pools API
// ============================
export const threadPoolApi = {
  getList(namespace?: string, serviceName?: string, page = 1, size = 10) {
    const params: Record<string, string> = { page: String(page), size: String(size) }
    if (namespace) params.namespace = namespace
    if (serviceName) params.serviceName = serviceName
    return request.get('/thread-pools', { params })
  },
  update(data: any) {
    return request.put('/thread-pool', data)
  },
  getInstancesList(namespace: string, serviceName: string, threadPoolId: string) {
    return request.get(`/thread-pools/${namespace}/${serviceName}/${threadPoolId}/basic-metrics`)
  },
  getInstanceDetail(threadPoolId: string, networkAddress: string) {
    return request.get(`/thread-pool/${threadPoolId}/${networkAddress}`)
  },
}

// ============================
// Web Thread Pools API
// ============================
export const webThreadPoolApi = {
  getList(namespace?: string, serviceName?: string, page = 1, size = 10) {
    const params: Record<string, string> = { page: String(page), size: String(size) }
    if (namespace) params.namespace = namespace
    if (serviceName) params.serviceName = serviceName
    return request.get('/web/thread-pools', { params })
  },
  update(data: any) {
    return request.put('/web/thread-pool', data)
  },
  getInstancesList(namespace: string, serviceName: string) {
    return request.get(`/web/thread-pools/${namespace}/${serviceName}/basic-metrics`)
  },
  getInstanceDetail(networkAddress: string) {
    return request.get(`/web/thread-pool/${networkAddress}`)
  },
}

// ============================
// AI Chat API
// ============================
export const aiApi = {
  getSessions() {
    return request.get('/ai/sessions')
  },
  createSession(title?: string) {
    return request.post('/ai/sessions', { title })
  },
  getHistory(sessionId: string, limit = 50) {
    return request.get('/ai/history', { params: { sessionId, limit } })
  },
  clearHistory(sessionId: string) {
    return request.delete('/ai/history', { params: { sessionId } })
  },
  sendMessage(sessionId: string, message: string, threadPoolId?: string, stream?: boolean) {
    return request.post('/ai/chat', { sessionId, message, threadPoolId, stream })
  },
  checkStatus() {
    return request.get('/ai/status')
  },
  getSuggestions(type = 'common') {
    return request.get('/ai/suggestions', { params: { type } })
  },
  getExamples() {
    return request.get('/ai/examples')
  },
  getStats() {
    return request.get('/ai/stats')
  },
}

// ============================
// Grafana API
// ============================
export const grafanaApi = {
  getUrl() {
    return request.get('/grafana')
  },
}
