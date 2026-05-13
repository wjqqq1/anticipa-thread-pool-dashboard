<template>
  <div class="grafana-page">
    <div class="page-header">
      <div class="page-header-text">
        <h2 class="page-title">Grafana 监控</h2>
        <p class="page-desc">实时监控线程池运行指标和性能</p>
      </div>
      <div class="page-header-actions" v-if="grafanaConfig.configured">
        <el-button @click="openInNewTab" :icon="Link" plain>新窗口打开</el-button>
        <el-button @click="refreshIframe" :icon="Refresh" plain>刷新</el-button>
      </div>
    </div>

    <!-- Grafana iframe 嵌入 -->
    <el-card shadow="never" class="main-card" v-if="grafanaConfig.configured && grafanaConfig.url">
      <div class="iframe-container">
        <iframe
          ref="grafanaIframe"
          :src="grafanaConfig.url"
          class="grafana-iframe"
          frameborder="0"
          allowfullscreen
        ></iframe>
        <div class="iframe-loading" v-if="loading">
          <el-icon class="is-loading" :size="32"><Loading /></el-icon>
          <span>正在加载 Grafana 面板...</span>
        </div>
      </div>
    </el-card>

    <!-- 未配置 Grafana 时的引导 -->
    <el-card shadow="never" class="main-card" v-else-if="!grafanaConfig.configured">
      <div class="grafana-unconfigured">
        <div class="unconfigured-icon">
          <el-icon :size="64"><DataAnalysis /></el-icon>
        </div>
        <h3 class="unconfigured-title">Grafana 尚未配置</h3>
        <p class="unconfigured-desc">
          在后端配置文件 <code>application.yaml</code> 中设置
          <code>anticipa.grafana.url</code>，即可在此处嵌入 Grafana 监控面板。
        </p>
        <div class="config-guide">
          <div class="guide-step">
            <span class="step-number">1</span>
            <div class="step-content">
              <span class="step-title">部署 Grafana</span>
              <span class="step-desc">通过 Docker 启动 Grafana，并连接 Prometheus 数据源</span>
            </div>
          </div>
          <div class="guide-step">
            <span class="step-number">2</span>
            <div class="step-content">
              <span class="step-title">导入 Dashboard</span>
              <span class="step-desc">导入 oneThread 官方 Grafana Dashboard JSON 模板</span>
            </div>
          </div>
          <div class="guide-step">
            <span class="step-number">3</span>
            <div class="step-content">
              <span class="step-title">配置 URL</span>
              <span class="step-desc">将 Grafana 面板 URL 填入 <code>anticipa.grafana.url</code> 配置项</span>
            </div>
          </div>
        </div>
        <div class="config-example">
          <code>anticipa.grafana.url=http://localhost:3000/d/xxx?orgId=1&amp;from=now-6h&amp;to=now&amp;theme=light&amp;kiosk=true</code>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Grafana' })
import { ref, onMounted } from 'vue'
import { grafanaApi } from '@/api'
import { Link, Refresh, Loading, DataAnalysis } from '@element-plus/icons-vue'

const grafanaConfig = ref<{ configured: boolean; url: string }>({ configured: false, url: '' })
const grafanaIframe = ref<HTMLIFrameElement>()
const loading = ref(true)

onMounted(async () => {
  try {
    const config = await grafanaApi.getConfig()
    grafanaConfig.value = config
  } catch {
    grafanaConfig.value = { configured: false, url: '' }
  }
})

function openInNewTab() {
  if (grafanaConfig.value.url) {
    window.open(grafanaConfig.value.url, '_blank')
  }
}

function refreshIframe() {
  loading.value = true
  if (grafanaIframe.value) {
    grafanaIframe.value.src = grafanaIframe.value.src
  }
}

function onIframeLoad() {
  loading.value = false
}
</script>

<style scoped>
.grafana-page {
  max-width: 1400px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
}

.page-desc {
  font-size: 14px;
  color: var(--text-secondary);
}

.page-header-actions {
  display: flex;
  gap: 8px;
}

.main-card {
  border-radius: 12px;
}

.iframe-container {
  position: relative;
  width: 100%;
  height: calc(100vh - 200px);
  min-height: 600px;
  border-radius: 8px;
  overflow: hidden;
}

.grafana-iframe {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 8px;
}

.grafana-iframe:focus {
  outline: none;
}

.iframe-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: var(--bg-white, #fff);
  color: var(--text-secondary);
  font-size: 14px;
  border-radius: 8px;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

/* 未配置状态 */
.grafana-unconfigured {
  text-align: center;
  padding: 60px 20px;
}

.unconfigured-icon {
  width: 100px;
  height: 100px;
  border-radius: 20px;
  background: var(--primary-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: var(--primary-color);
}

.unconfigured-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.unconfigured-desc {
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 500px;
  margin: 0 auto 32px;
  line-height: 1.6;
}

.unconfigured-desc code {
  background: rgba(99, 102, 241, 0.08);
  color: #6366f1;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}

.config-guide {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 480px;
  margin: 0 auto 32px;
  text-align: left;
}

.guide-step {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 14px 16px;
  background: var(--bg-color);
  border-radius: 10px;
  border: 1px solid var(--border-light);
}

.step-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary-color);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.step-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.step-desc {
  font-size: 12px;
  color: var(--text-tertiary);
}

.step-desc code {
  background: rgba(99, 102, 241, 0.08);
  color: #6366f1;
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 11px;
}

.config-example {
  background: var(--bg-color);
  border: 1px solid var(--border-light);
  border-radius: 8px;
  padding: 12px 16px;
  max-width: 600px;
  margin: 0 auto;
  text-align: left;
}

.config-example code {
  font-size: 12px;
  color: var(--text-secondary);
  word-break: break-all;
  line-height: 1.6;
}
</style>
