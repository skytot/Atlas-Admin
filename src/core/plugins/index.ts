import type { App } from 'vue'
import { router } from '@/core/router'
import { useAuthGuard } from '@/core/router'
import { auth } from '@/core/auth'
// import { setupErrorHandler } from '@/core/error/error-handler'
import { setupStore } from '@/core/store'
import { initAuth } from '@/core/auth/init'
import { setupNaive } from '@/core/plugins/naive'
import { setupProgress } from '@/core/plugins/progress'
import { setupNaiveDiscreteApi } from '@/core/plugins/discrete'
// import { setupPassiveEvents } from '@/core/plugins/passive-events'
import '@/core/logger' // 确保 logger 初始化并挂载到 window

/**
 * 注册核心插件模块，包括路由、全局错误处理和 store。
 * 注意：Auth模块采用按需导入方式，无需在此注册。
 * @param {App} app Vue 应用实例
 */
export function setupPlugins(app: App): void {
  // setupPassiveEvents() // 优先初始化，确保后续事件监听器都使用 passive
  setupStore(app)
  setupNaive(app)
  setupNaiveDiscreteApi()
  app.use(router)
  setupProgress(router)
  useAuthGuard(router, () => auth.getToken())
  // setupErrorHandler(app)
  
  // 在 Pinia 初始化完成后，立即初始化认证系统
  initAuth()
}
