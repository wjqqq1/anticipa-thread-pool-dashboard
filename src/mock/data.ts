import type { ProjectItem, ThreadPoolItem, InstanceItem, WebThreadPoolItem } from '@/types'

// --- 项目/服务 Mock 数据 ---
export const mockProjects: ProjectItem[] = [
  { namespace: 'default', serviceName: 'user-service', instanceCount: 4, threadPoolCount: 6, hasWebThreadPool: true, updateTime: '2026-04-25 10:30:00' },
  { namespace: 'default', serviceName: 'order-service', instanceCount: 6, threadPoolCount: 8, hasWebThreadPool: true, updateTime: '2026-04-25 09:15:00' },
  { namespace: 'default', serviceName: 'payment-service', instanceCount: 3, threadPoolCount: 5, hasWebThreadPool: false, updateTime: '2026-04-24 18:42:00' },
  { namespace: 'prod', serviceName: 'notification-service', instanceCount: 2, threadPoolCount: 4, hasWebThreadPool: true, updateTime: '2026-04-24 16:20:00' },
  { namespace: 'prod', serviceName: 'gateway-service', instanceCount: 2, threadPoolCount: 3, hasWebThreadPool: true, updateTime: '2026-04-24 14:55:00' },
  { namespace: 'default', serviceName: 'inventory-service', instanceCount: 3, threadPoolCount: 5, hasWebThreadPool: false, updateTime: '2026-04-23 11:10:00' },
  { namespace: 'prod', serviceName: 'search-service', instanceCount: 2, threadPoolCount: 4, hasWebThreadPool: true, updateTime: '2026-04-23 09:30:00' },
  { namespace: 'default', serviceName: 'log-service', instanceCount: 1, threadPoolCount: 3, hasWebThreadPool: false, updateTime: '2026-04-22 15:45:00' },
]

// --- 线程池 Mock 数据 ---
export const mockThreadPools: ThreadPoolItem[] = [
  { namespace: 'default', serviceName: 'user-service', dataId: 'user-executor-1', threadPoolId: 'tp-user-1', corePoolSize: 4, maximumPoolSize: 8, queueCapacity: 2000, workQueue: 'ArrayBlockingQueue', rejectedHandler: 'AbortPolicy', keepAliveTime: 60, allowCoreThreadTimeOut: false, notify: { receives: 'admin@example.com', interval: 30 }, alarm: { enable: true, queueThreshold: 80, activeThreshold: 90 } },
  { namespace: 'default', serviceName: 'user-service', dataId: 'user-executor-2', threadPoolId: 'tp-user-2', corePoolSize: 8, maximumPoolSize: 16, queueCapacity: 5000, workQueue: 'LinkedBlockingQueue', rejectedHandler: 'CallerRunsPolicy', keepAliveTime: 120, allowCoreThreadTimeOut: true, notify: { receives: 'admin@example.com', interval: 60 }, alarm: { enable: true, queueThreshold: 80, activeThreshold: 90 } },
  { namespace: 'default', serviceName: 'order-service', dataId: 'order-executor-1', threadPoolId: 'tp-order-1', corePoolSize: 10, maximumPoolSize: 20, queueCapacity: 10000, workQueue: 'LinkedBlockingQueue', rejectedHandler: 'AbortPolicy', keepAliveTime: 60, allowCoreThreadTimeOut: false, alarm: { enable: true, queueThreshold: 70, activeThreshold: 85 } },
  { namespace: 'default', serviceName: 'order-service', dataId: 'order-executor-2', threadPoolId: 'tp-order-2', corePoolSize: 6, maximumPoolSize: 12, queueCapacity: 3000, workQueue: 'SynchronousQueue', rejectedHandler: 'DiscardOldestPolicy', keepAliveTime: 30, allowCoreThreadTimeOut: false, alarm: { enable: false, queueThreshold: 80, activeThreshold: 90 } },
  { namespace: 'default', serviceName: 'payment-service', dataId: 'payment-executor-1', threadPoolId: 'tp-pay-1', corePoolSize: 5, maximumPoolSize: 10, queueCapacity: 2000, workQueue: 'ArrayBlockingQueue', rejectedHandler: 'AbortPolicy', keepAliveTime: 60, allowCoreThreadTimeOut: true, notify: { receives: 'payment@example.com', interval: 30 }, alarm: { enable: true, queueThreshold: 75, activeThreshold: 90 } },
  { namespace: 'prod', serviceName: 'notification-service', dataId: 'notify-executor-1', threadPoolId: 'tp-notify-1', corePoolSize: 3, maximumPoolSize: 6, queueCapacity: 1000, workQueue: 'LinkedBlockingQueue', rejectedHandler: 'CallerRunsPolicy', keepAliveTime: 45, allowCoreThreadTimeOut: false, alarm: { enable: true, queueThreshold: 75, activeThreshold: 85 } },
  { namespace: 'prod', serviceName: 'gateway-service', dataId: 'gateway-executor-1', threadPoolId: 'tp-gw-1', corePoolSize: 8, maximumPoolSize: 16, queueCapacity: 5000, workQueue: 'ArrayBlockingQueue', rejectedHandler: 'AbortPolicy', keepAliveTime: 30, allowCoreThreadTimeOut: false, alarm: { enable: true, queueThreshold: 80, activeThreshold: 90 } },
]

// --- 线程池实例 Mock 数据 ---
export const mockInstances: InstanceItem[] = [
  { threadPoolId: 'tp-user-1', activeProfile: 'prod', networkAddress: '192.168.1.10:8080', corePoolSize: 4, maximumPoolSize: 8, keepAliveTime: 60, workQueueName: 'ArrayBlockingQueue', workQueueCapacity: 2000, workQueueSize: 156, workQueueRemainingCapacity: 1844, rejectedHandlerName: 'AbortPolicy', rejectCount: 0 },
  { threadPoolId: 'tp-user-1', activeProfile: 'prod', networkAddress: '192.168.1.11:8080', corePoolSize: 4, maximumPoolSize: 8, keepAliveTime: 60, workQueueName: 'ArrayBlockingQueue', workQueueCapacity: 2000, workQueueSize: 234, workQueueRemainingCapacity: 1766, rejectedHandlerName: 'AbortPolicy', rejectCount: 2 },
  { threadPoolId: 'tp-user-1', activeProfile: 'prod', networkAddress: '192.168.1.12:8080', corePoolSize: 4, maximumPoolSize: 8, keepAliveTime: 60, workQueueName: 'ArrayBlockingQueue', workQueueCapacity: 2000, workQueueSize: 89, workQueueRemainingCapacity: 1911, rejectedHandlerName: 'AbortPolicy', rejectCount: 0 },
  { threadPoolId: 'tp-user-1', activeProfile: 'prod', networkAddress: '192.168.1.13:8080', corePoolSize: 4, maximumPoolSize: 8, keepAliveTime: 60, workQueueName: 'ArrayBlockingQueue', workQueueCapacity: 2000, workQueueSize: 412, workQueueRemainingCapacity: 1588, rejectedHandlerName: 'AbortPolicy', rejectCount: 5 },
  { threadPoolId: 'tp-order-1', activeProfile: 'prod', networkAddress: '192.168.2.10:8080', corePoolSize: 10, maximumPoolSize: 20, keepAliveTime: 60, workQueueName: 'LinkedBlockingQueue', workQueueCapacity: 10000, workQueueSize: 1200, workQueueRemainingCapacity: 8800, rejectedHandlerName: 'AbortPolicy', rejectCount: 0 },
  { threadPoolId: 'tp-order-1', activeProfile: 'prod', networkAddress: '192.168.2.11:8080', corePoolSize: 10, maximumPoolSize: 20, keepAliveTime: 60, workQueueName: 'LinkedBlockingQueue', workQueueCapacity: 10000, workQueueSize: 3400, workQueueRemainingCapacity: 6600, rejectedHandlerName: 'AbortPolicy', rejectCount: 12 },
  { threadPoolId: 'tp-pay-1', activeProfile: 'prod', networkAddress: '192.168.3.10:8080', corePoolSize: 5, maximumPoolSize: 10, keepAliveTime: 60, workQueueName: 'ArrayBlockingQueue', workQueueCapacity: 2000, workQueueSize: 567, workQueueRemainingCapacity: 1433, rejectedHandlerName: 'AbortPolicy', rejectCount: 1 },
]

// --- Web 线程池 Mock 数据 ---
export const mockWebThreadPools: WebThreadPoolItem[] = [
  { namespace: 'default', serviceName: 'user-service', webContainerName: 'Tomcat', corePoolSize: 50, maximumPoolSize: 200, keepAliveTime: 60, instanceCount: 4, notify: { receives: 'admin@example.com' } },
  { namespace: 'default', serviceName: 'order-service', webContainerName: 'Tomcat', corePoolSize: 100, maximumPoolSize: 300, keepAliveTime: 60, instanceCount: 6, notify: { receives: 'admin@example.com' } },
  { namespace: 'prod', serviceName: 'notification-service', webContainerName: 'Jetty', corePoolSize: 20, maximumPoolSize: 100, keepAliveTime: 30, instanceCount: 2 },
  { namespace: 'prod', serviceName: 'gateway-service', webContainerName: 'Tomcat', corePoolSize: 80, maximumPoolSize: 250, keepAliveTime: 60, instanceCount: 2 },
  { namespace: 'prod', serviceName: 'search-service', webContainerName: 'Undertow', corePoolSize: 30, maximumPoolSize: 120, keepAliveTime: 45, instanceCount: 2 },
]

// --- Web 线程池实例 ---
export const mockWebInstances: { [key: string]: InstanceItem[] } = {
  'user-service': [
    { threadPoolId: 'web-user-1', activeProfile: 'prod', networkAddress: '192.168.1.10:8080', corePoolSize: 50, maximumPoolSize: 200, keepAliveTime: 60, workQueueName: 'Tomcat NIO', workQueueCapacity: 10000, workQueueSize: 120, workQueueRemainingCapacity: 9880, rejectedHandlerName: 'AbortPolicy', rejectCount: 0 },
    { threadPoolId: 'web-user-1', activeProfile: 'prod', networkAddress: '192.168.1.11:8080', corePoolSize: 50, maximumPoolSize: 200, keepAliveTime: 60, workQueueName: 'Tomcat NIO', workQueueCapacity: 10000, workQueueSize: 345, workQueueRemainingCapacity: 9655, rejectedHandlerName: 'AbortPolicy', rejectCount: 3 },
    { threadPoolId: 'web-user-1', activeProfile: 'prod', networkAddress: '192.168.1.12:8080', corePoolSize: 50, maximumPoolSize: 200, keepAliveTime: 60, workQueueName: 'Tomcat NIO', workQueueCapacity: 10000, workQueueSize: 89, workQueueRemainingCapacity: 9911, rejectedHandlerName: 'AbortPolicy', rejectCount: 0 },
    { threadPoolId: 'web-user-1', activeProfile: 'prod', networkAddress: '192.168.1.13:8080', corePoolSize: 50, maximumPoolSize: 200, keepAliveTime: 60, workQueueName: 'Tomcat NIO', workQueueCapacity: 10000, workQueueSize: 567, workQueueRemainingCapacity: 9433, rejectedHandlerName: 'AbortPolicy', rejectCount: 1 },
  ],
  'order-service': [
    { threadPoolId: 'web-order-1', activeProfile: 'prod', networkAddress: '192.168.2.10:8080', corePoolSize: 100, maximumPoolSize: 300, keepAliveTime: 60, workQueueName: 'Tomcat NIO', workQueueCapacity: 15000, workQueueSize: 890, workQueueRemainingCapacity: 14110, rejectedHandlerName: 'AbortPolicy', rejectCount: 0 },
    { threadPoolId: 'web-order-1', activeProfile: 'prod', networkAddress: '192.168.2.11:8080', corePoolSize: 100, maximumPoolSize: 300, keepAliveTime: 60, workQueueName: 'Tomcat NIO', workQueueCapacity: 15000, workQueueSize: 2340, workQueueRemainingCapacity: 12660, rejectedHandlerName: 'AbortPolicy', rejectCount: 8 },
  ],
}

// --- AI 建议 ---
export const mockSuggestions = [
  { title: '核心线程数优化', description: '分析当前核心线程数配置是否合理，给出调整建议', type: 'optimize' },
  { title: '队列容量评估', description: '评估当前队列容量是否满足业务高峰期需求', type: 'evaluate' },
  { title: '拒绝策略分析', description: '分析拒绝策略配置是否合理，考虑业务容忍度', type: 'analyze' },
  { title: '线程池热修推荐', description: '基于运行指标推荐最优的线程池参数配置', type: 'recommend' },
  { title: '容量规划建议', description: '预测未来业务增长，给出线程池容量规划建议', type: 'plan' },
  { title: '异常检测告警', description: '检测线程池运行异常，及时发出告警通知', type: 'alert' },
]

// --- AI 示例问题 ---
export const mockExamples = [
  '如何优化 user-service 的线程池参数？',
  '分析 order-service 的队列使用情况',
  '当前线程池配置是否存在风险？',
  '如何设置合理的告警阈值？',
  'SynchronousQueue 和 LinkedBlockingQueue 如何选择？',
  '帮我生成线程池优化报告',
]
