import request from '@/utils/request'
import type { LoginParams } from '@/types'

// ============================
// Auth API
//   baseURL=/api → proxy → /api/anticipa-dashboard/*
// ============================
export const authApi = {
  login(params: LoginParams) {
    return request.post('/auth/login', params)
  },
  getUserInfo() {
    return request.get('/user/detail')
  },
  logout() {
    return request.post('/auth/logout')
  },
}

// ============================
// Projects / Services API
// ============================
export const projectApi = {
  getList(page = 1, size = 10) {
    return request.get('/projects', { params: { page: String(page), size: String(size) } })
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
    return request.post('/thread-pool/update', data)
  },
  getInstancesList(namespace: string, serviceName: string, threadPoolId: string) {
    return request.get(`/thread-pools/${namespace}/${serviceName}/${threadPoolId}/basic-metrics`)
  },
  getInstanceDetail(threadPoolId: string, networkAddress: string) {
    return request.get(`/dynamic/thread-pool/${threadPoolId}`, {
      params: { networkAddress },
    })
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
    return request.post('/web/thread-pool/update', data)
  },
  getInstancesList(namespace: string, serviceName: string) {
    return request.get(`/web/thread-pools/${namespace}/${serviceName}/basic-metrics`)
  },
  getInstanceDetail(networkAddress: string) {
    return request.get('/web/thread-pool', {
      params: { networkAddress },
    })
  },
}

// ============================
// AI Chat API
// ============================
export const aiApi = {
  getSessions() {
    return request.get('/ai/sessions')
  },
  deleteSession(sessionId: string) {
    return request.delete(`/ai/sessions/${sessionId}`)
  },
  getHistory(sessionId: string, limit = 50) {
    return request.get('/ai/history', { params: { sessionId, limit } })
  },
  clearHistory(sessionId: string) {
    return request.delete('/ai/history', { params: { sessionId } })
  },
  sendMessage(message: string, sessionId?: string, context?: string[]) {
    return request.post('/ai/chat', { message, sessionId, userId: 'admin', context })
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
  sendApproval(requestId: string, action: string, reason?: string, modifiedParams?: Record<string, any>) {
    return request.post('/ai/approval/stream', { requestId, userId: 'admin', action, reason, modifiedParams, timestamp: Date.now() })
  },
}

// ============================
// Capabilities API
// ============================
export const capabilitiesApi = {
  check() {
    return request.get('/capabilities')
  },
}

// ============================
// Thread Pool Operations API
// ============================
export const threadPoolOpsApi = {
  health() {
    return request.get('/health')
  },
  instanceInfo() {
    return request.get('/instance/info')
  },
  getSnapshot() {
    return request.get('/dynamic/thread-pool/snapshot')
  },
  getPoolRuntime(id: string) {
    return request.get(`/dynamic/thread-pool/${id}`)
  },
  getBasicMetrics(id: string) {
    return request.get(`/dynamic/thread-pool/${id}/basic-metrics`)
  },
  getConfig(id: string) {
    return request.get(`/dynamic/thread-pool/${id}/config`)
  },
  adjust(id: string, data: Record<string, any>) {
    return request.post(`/dynamic/thread-pool/${id}/adjust`, data)
  },
  batchAdjust(data: Record<string, any>) {
    return request.post('/dynamic/thread-pool/batch-adjust', data)
  },
  simulate(id: string, data: Record<string, any>) {
    return request.post(`/dynamic/thread-pool/${id}/simulate`, data)
  },
  rollback(id: string, snapshotId: string) {
    return request.post(`/dynamic/thread-pool/${id}/rollback`, { snapshotId })
  },
  getAdjustHistory(id: string, limit = 20) {
    return request.get(`/dynamic/thread-pool/${id}/adjust-history`, { params: { limit } })
  },
}

// ============================
// Logs API
// ============================
export const logsApi = {
  query(poolId: string, params?: Record<string, any>) {
    return request.get(`/logs/${poolId}`, { params })
  },
  getSummary(poolId: string) {
    return request.get(`/logs/${poolId}/summary`)
  },
}

// ============================
// Scheduled Tasks API
// ============================
export const scheduledTaskApi = {
  list() {
    return request.get('/scheduled-tasks')
  },
  getDetail(taskId: string) {
    return request.get(`/scheduled-tasks/${taskId}`)
  },
  create(data: Record<string, any>) {
    return request.post('/scheduled-tasks', data)
  },
  update(taskId: string, data: Record<string, any>) {
    return request.put(`/scheduled-tasks/${taskId}`, data)
  },
  delete(taskId: string) {
    return request.delete(`/scheduled-tasks/${taskId}`)
  },
  toggle(taskId: string) {
    return request.post(`/scheduled-tasks/${taskId}/toggle`)
  },
  executeNow(taskId: string) {
    return request.post(`/scheduled-tasks/${taskId}/execute-now`)
  },
  getExecutions(taskId: string, limit = 20) {
    return request.get(`/scheduled-tasks/${taskId}/executions`, { params: { limit } })
  },
}

// ============================
// Grafana API
// ============================
export const grafanaApi = {
  getConfig(): Promise<{ configured: boolean; url: string }> {
    return request.get('/grafana/health')
  },
}
