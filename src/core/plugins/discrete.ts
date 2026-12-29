import * as NaiveUI from 'naive-ui'
import { computed } from 'vue'
import { useDesignSettingStore } from '@/store/modules/designSetting'

/**
 * Setup Naive UI discrete APIs and mount to window for use outside setup.
 * Provides: $message, $dialog, $notification, $loading
 */
export function setupNaiveDiscreteApi(): void {
  const designStore = useDesignSettingStore()

  const configProviderPropsRef = computed(() => ({
    theme: designStore.darkTheme ? NaiveUI.darkTheme : undefined,
    themeOverrides: {
      common: {
        primaryColor: designStore.appTheme,
      },
      LoadingBar: {
        colorLoading: designStore.appTheme,
        height: '3px',
        colorError: '#d03050',
      },
    },
  }))

  const { message, dialog, notification, loadingBar } = NaiveUI.createDiscreteApi(
    ['message', 'dialog', 'notification', 'loadingBar'],
    { configProviderProps: configProviderPropsRef },
  )

  ;(window as any)['$message'] = message
  ;(window as any)['$dialog'] = dialog
  ;(window as any)['$notification'] = notification
  ;(window as any)['$loading'] = loadingBar
}


