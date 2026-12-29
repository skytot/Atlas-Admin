export { logger, createLogger } from './logger'
export { withContext, toErrorContext } from './tools'
export type { LogLevel, Logger, LoggerOptions, LogTransport, LogPayload, LogContext } from './types'

// 挂载到 window 对象，方便全局访问和调试
import { logger } from './logger'
if (typeof window !== 'undefined') {
  ;(window as any).logger = logger
  
  // 开发环境下提示可用的 logger 方法
  if (import.meta.env.DEV && logger.isEnabled()) {
    console.log(
      '%c[Logger]%c 已挂载到 window.logger\n' +
      '可用方法：\n' +
      '  - window.logger.info/debug/warn/error()\n' +
      '  - window.logger.enable() / disable() / reset()\n' +
      '  - window.logger.isEnabled()\n' +
      '提示：生产环境可通过 localStorage.__ENABLE_LOGGER__=true 手动启用',
      'color: #18a058; font-weight: bold',
      'color: inherit'
    )
  }
}


