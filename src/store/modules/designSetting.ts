import { defineStore } from 'pinia'
import designSetting from '@/settings/designSetting'
import { storage } from '@/core/storage'

const { darkTheme, appTheme, appThemeList } = designSetting

interface DesignSettingState {
  darkTheme: boolean
  appTheme: string
  appThemeList: string[]
}

const DESIGN_STORAGE_KEY = 'DESIGN_SETTING'

function loadDesignSetting(): DesignSettingState {
  const saved = storage.get<Partial<DesignSettingState>>(DESIGN_STORAGE_KEY, { defaultValue: {} }) || {}
  return {
    darkTheme: saved.darkTheme ?? darkTheme,
    appTheme: saved.appTheme ?? appTheme,
    appThemeList: saved.appThemeList ?? appThemeList,
  }
}

export const useDesignSettingStore = defineStore('app-design-setting', {
  state: (): DesignSettingState => loadDesignSetting(),
  actions: {
    /**
     * 私有方法：自动持久化到 storage
     */
    _persist(): void {
      storage.set(DESIGN_STORAGE_KEY, this.$state)
    },

    setDarkTheme(value: boolean): void {
      this.darkTheme = value
      this._persist()
    },

    setAppTheme(color: string): void {
      this.appTheme = color
      this._persist()
    },

    save(): void {
      this._persist()
    },
  },
})


