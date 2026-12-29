import { toRef } from 'vue'
import { useDesignSettingStore } from '@/store/modules/designSetting'

/**
 * 设计设置组合函数
 * 使用 toRef 减少响应式层级，提升性能
 */
export function useDesignSetting() {
  const designStore = useDesignSettingStore()

  // 使用 toRef 直接创建响应式引用，避免创建额外的 computed 包装
  const getDarkTheme = toRef(designStore, 'darkTheme')
  const getAppTheme = toRef(designStore, 'appTheme')
  const getAppThemeList = toRef(designStore, 'appThemeList')

  return {
    getDarkTheme,
    getAppTheme,
    getAppThemeList,
  }
}


