// 用户信息
export interface UserInfo {
  id: string
  username: string
  avatar: string
  email: string
  roles: string[]
}

// 登录参数
export interface LoginParams {
  username: string
  password: string
}

// 登录响应
export interface LoginResult {
  accessToken: string
}

// 项目/服务
export interface ProjectItem {
  namespace: string
  serviceName: string
  instanceCount: number
  threadPoolCount: number
  hasWebThreadPool: boolean
  updateTime: string
}

// 线程池配置
export interface ThreadPoolItem {
  namespace: string
  serviceName: string
  dataId: string
  group?: string
  threadPoolId: string
  corePoolSize: number
  maximumPoolSize: number
  queueCapacity: number
  workQueue: string
  rejectedHandler: string
  keepAliveTime: number
  allowCoreThreadTimeOut: boolean
  notify?: {
    receives: string
    interval: number
  }
  alarm?: {
    enable: boolean
    queueThreshold: number
    activeThreshold: number
  }
}

// 线程池实例
export interface InstanceItem {
  threadPoolId: string
  activeProfile: string
  networkAddress: string
  corePoolSize: number
  maximumPoolSize: number
  keepAliveTime: number
  workQueueName: string
  workQueueCapacity: number
  workQueueSize: number
  workQueueRemainingCapacity: number
  rejectedHandlerName: string
  rejectCount: number
}

// Web 线程池
export interface WebThreadPoolItem {
  namespace: string
  serviceName: string
  webContainerName: string
  corePoolSize: number
  maximumPoolSize: number
  keepAliveTime: number
  instanceCount: number
  notify?: {
    receives: string
  }
}

// AI 聊天
export interface ChatMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  messageType: 'TEXT' | 'MARKDOWN' | 'CODE' | 'TABLE'
}

export interface ChatSession {
  sessionId: string
  title: string
  createTime: number
  messageCount?: number
  lastMessage?: string
}

export interface AiStatus {
  online: boolean
  model?: string
  version?: string
}

export interface Suggestion {
  title: string
  description: string
  type: string
}

// API 通用响应
export interface ApiResponse<T = any> {
  code: number
  data: T
  message: string
}
