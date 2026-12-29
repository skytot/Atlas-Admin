import { computed, toRef } from 'vue'
import { useProjectSettingStore } from '@/store/modules/projectSetting'

/**
 * 项目设置组合函数
 * 使用 toRef 减少响应式层级，提升性能
 */
export function useProjectSetting() {
  const projectStore = useProjectSettingStore()

  // 使用 toRef 直接创建响应式引用，避免创建额外的 computed 包装
  const navMode = toRef(projectStore, 'navMode')
  const navTheme = toRef(projectStore, 'navTheme')
  const isMobile = toRef(projectStore, 'isMobile')
  const headerSetting = toRef(projectStore, 'headerSetting')
  const multiTabsSetting = toRef(projectStore, 'multiTabsSetting')
  const menuSetting = toRef(projectStore, 'menuSetting')
  const crumbsSetting = toRef(projectStore, 'crumbsSetting')
  const permissionMode = toRef(projectStore, 'permissionMode')
  const showFooter = toRef(projectStore, 'showFooter')
  const isPageAnimate = toRef(projectStore, 'isPageAnimate')
  const pageAnimateType = toRef(projectStore, 'pageAnimateType')

  const getPageAnimation = computed(() => {
    return isPageAnimate.value ? pageAnimateType.value : 'fade-transform'
  })

  return {
    navMode,
    navTheme,
    isMobile,
    headerSetting,
    multiTabsSetting,
    menuSetting,
    crumbsSetting,
    permissionMode,
    showFooter,
    isPageAnimate,
    pageAnimateType,
    getPageAnimation,
  }
}


