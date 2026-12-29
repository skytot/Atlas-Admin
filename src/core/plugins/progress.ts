import type { Router } from 'vue-router'

/**
 * Use Naive UI LoadingBar discrete API like naiveuiadmin.
 * Requires setupNaiveDiscreteApi to have mounted window['$loading'].
 */
export function setupProgress(router: Router): void {
  router.beforeEach(() => {
    const Loading = (window as any)['$loading'] || null
    Loading && Loading.start()
    return true
  })
  router.afterEach(() => {
    const Loading = (window as any)['$loading'] || null
    Loading && Loading.finish()
  })
  router.onError(() => {
    const Loading = (window as any)['$loading'] || null
    Loading && Loading.finish()
  })
}


