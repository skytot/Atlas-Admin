import { defineStore } from 'pinia'
import projectSetting from '@/settings/projectSetting'
import { storage } from '@/core/storage'

const {
  navMode,
  navTheme,
  isMobile,
  opacitySetting,
  backgroundSkin,
  headerSetting,
  showFooter,
  menuSetting,
  multiTabsSetting,
  crumbsSetting,
  layoutSetting,
  permissionMode,
  isPageAnimate,
  pageAnimateType,
} = projectSetting

interface ProjectSettingState {
  navMode: string
  navTheme: string
  opacitySetting: any
  backgroundSkin: any
  headerSetting: any
  showFooter: boolean
  menuSetting: any
  multiTabsSetting: any
  crumbsSetting: any
  layoutSetting: any
  permissionMode: string
  isPageAnimate: boolean
  pageAnimateType: string
  isMobile: boolean
}

const PROJECT_STORAGE_KEY = 'PROJECT_SETTING'

function loadProjectSetting(): ProjectSettingState {
  const saved = storage.get<Partial<ProjectSettingState>>(PROJECT_STORAGE_KEY, { defaultValue: {} }) || {}
  return {
    navMode: saved.navMode ?? navMode,
    navTheme: saved.navTheme ?? navTheme,
    isMobile: saved.isMobile ?? isMobile,
    opacitySetting: { ...opacitySetting, ...saved.opacitySetting },
    backgroundSkin: { ...backgroundSkin, ...saved.backgroundSkin },
    headerSetting: { ...headerSetting, ...saved.headerSetting },
    showFooter: saved.showFooter ?? showFooter,
    menuSetting: { ...menuSetting, ...saved.menuSetting },
    multiTabsSetting: { ...multiTabsSetting, ...saved.multiTabsSetting },
    crumbsSetting: { ...crumbsSetting, ...saved.crumbsSetting },
    layoutSetting: { ...layoutSetting, ...saved.layoutSetting },
    permissionMode: saved.permissionMode ?? permissionMode,
    isPageAnimate: saved.isPageAnimate ?? isPageAnimate,
    pageAnimateType: saved.pageAnimateType ?? pageAnimateType,
  }
}

export const useProjectSettingStore = defineStore('app-project-setting', {
  state: (): ProjectSettingState => loadProjectSetting(),
  actions: {
    /**
     * 私有方法：自动持久化到 storage
     */
    _persist(): void {
      storage.set(PROJECT_STORAGE_KEY, this.$state)
    },

    setNavTheme(value: string): void {
      this.navTheme = value
      this._persist()
    },

    setNavMode(value: string): void {
      this.navMode = value
      this._persist()
    },

    setIsMobile(value: boolean): void {
      this.isMobile = value
      this._persist()
    },

    setHeaderFixed(value: boolean): void {
      // 优化：直接修改属性，避免创建新对象和深度响应式追踪
      this.headerSetting.fixed = value
      this._persist()
    },

    setMultiTabsFixed(value: boolean): void {
      // 优化：直接修改属性
      this.multiTabsSetting.fixed = value
      this._persist()
    },

    setMultiTabsShow(value: boolean): void {
      // 优化：直接修改属性
      this.multiTabsSetting.show = value
      this._persist()
    },

    setCrumbsShow(value: boolean): void {
      // 优化：直接修改属性
      this.crumbsSetting.show = value
      this._persist()
    },

    setCrumbsShowIcon(value: boolean): void {
      // 优化：直接修改属性
      this.crumbsSetting.showIcon = value
      this._persist()
    },

    setMenuMixMenu(value: boolean): void {
      // 优化：直接修改属性
      this.menuSetting.mixMenu = value
      this._persist()
    },

    setMenuShowTrigger(value: boolean): void {
      // 优化：直接修改属性
      this.menuSetting.showTrigger = value
      this._persist()
    },

    setOpacitySetting(key: string, value: boolean): void {
      // 优化：直接修改属性，避免创建新对象
      ;(this.opacitySetting as any)[key] = value
      this._persist()
    },

    setBackgroundSkin(config: { enabled?: boolean; imageUrl?: string }): void {
      // 优化：直接修改属性，避免扩展运算符
      if (config.enabled !== undefined) {
        this.backgroundSkin.enabled = config.enabled
      }
      if (config.imageUrl !== undefined) {
        this.backgroundSkin.imageUrl = config.imageUrl
      }
      this._persist()
    },

    setIsPageAnimate(value: boolean): void {
      this.isPageAnimate = value
      this._persist()
    },

    setPageAnimateType(value: string): void {
      this.pageAnimateType = value
      this._persist()
    },

    setLayoutSetting(key: string, value: any): void {
      // 优化：直接修改属性，避免创建新对象
      ;(this.layoutSetting as any)[key] = value
      this._persist()
    },

    save(): void {
      this._persist()
    }
  },
})


