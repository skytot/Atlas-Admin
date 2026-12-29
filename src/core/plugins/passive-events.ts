/**
 * 全局配置 passive 事件监听器，提升滚动性能。
 * 解决 "Added non-passive event listener to a scroll-blocking event" 警告。
 */

let passiveSupported = false

try {
  const options = {
    get passive() {
      passiveSupported = true
      return false
    }
  }
  window.addEventListener('test', null as any, options)
  window.removeEventListener('test', null as any, options)
} catch (err) {
  passiveSupported = false
}

/**
 * 初始化 passive 事件监听器支持。
 * 为常见的滚动阻塞事件（wheel, touchstart, touchmove）添加 passive 选项。
 */
export function setupPassiveEvents(): void {
  if (!passiveSupported) return

  // 保存原始的 addEventListener 和 removeEventListener
  const originalAddEventListener = EventTarget.prototype.addEventListener
  const originalRemoveEventListener = EventTarget.prototype.removeEventListener

  const passiveEvents = ['wheel', 'touchstart', 'touchmove']

  // 重写 addEventListener
  EventTarget.prototype.addEventListener = function (
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) {
    let opts = options

    // 如果是滚动阻塞事件且未明确设置 passive
    if (passiveEvents.includes(type)) {
      if (typeof opts === 'object' && opts.passive === undefined) {
        opts = { ...opts, passive: true }
      } else if (opts === undefined || opts === false) {
        opts = { passive: true }
      }
    }

    return originalAddEventListener.call(this, type, listener, opts)
  }

  // 重写 removeEventListener（保持一致性）
  EventTarget.prototype.removeEventListener = function (
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions
  ) {
    return originalRemoveEventListener.call(this, type, listener, options)
  }

  if (import.meta.env.DEV) {
    console.log('%c[Passive Events]%c 已启用 passive 事件监听器优化', 'color: #18a058; font-weight: bold', 'color: inherit')
  }
}

