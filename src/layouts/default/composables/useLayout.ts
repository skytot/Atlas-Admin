import { ref, computed, onMounted, unref, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { staticRoutes } from '@/core/router/routes/static.routes'
import { useProjectSetting } from '@/hooks/setting/useProjectSetting'
import { useDesignSetting } from '@/hooks/setting/useDesignSetting'

/**
 * 布局相关的组合逻辑
 * 提取复杂的计算和响应式逻辑
 */

// 静态路由缓存（避免重复查找）
const rootRoute = staticRoutes.find(r => r.path === '/')
const rootChildren = (rootRoute?.children && Array.isArray(rootRoute.children)) ? rootRoute.children : []

export function useLayout() {
  const { navMode, menuSetting, headerSetting, multiTabsSetting, navTheme } = useProjectSetting()
  const { getDarkTheme } = useDesignSetting()
  const route = useRoute()

  const collapsed = ref<boolean>(false)
  const isMobile = ref<boolean>(false)

  // ========== 计算属性 ==========

  const fixedHeader = computed(() => {
    const { fixed } = unref(headerSetting)
    return fixed ? 'absolute' : 'static'
  })

  const isMixMenuNoneSub = computed(() => {
    // 非混合模式，始终显示侧栏
    if (unref(navMode) !== 'horizontal-mix') return true
    
    // 使用缓存的根路由子级
    if (rootChildren.length === 0) return true
    
    const currentPath = route.path
    
    // 优化：先尝试直接从 matched 中查找（已缓存）
    const matchedTopPath = route.matched.find(m => {
      const path = m.path
      return rootChildren.some(r => r.path === path)
    })?.path
    
    if (matchedTopPath) {
      const topRoute = rootChildren.find(r => r.path === matchedTopPath)
      return Array.isArray(topRoute?.children) && topRoute.children.length > 0
    }
    
    // 优化：前缀匹配时直接查找，减少字符串拼接
    const pathWithSlash = currentPath + '/'
    for (const routeItem of rootChildren) {
      if (pathWithSlash.startsWith(routeItem.path + '/')) {
        return Array.isArray(routeItem.children) && routeItem.children.length > 0
      }
    }
    
    return true
  })

  const fixedMenu = computed(() => {
    const { fixed } = unref(headerSetting)
    return fixed ? 'absolute' : 'static'
  })

  const isMultiTabs = computed(() => {
    return unref(multiTabsSetting).show
  })

  const fixedMulti = computed(() => {
    return unref(multiTabsSetting).fixed
  })

  const inverted = computed(() => {
    return ['dark', 'header-dark'].includes(unref(navTheme))
  })

  const getHeaderInverted = computed(() => {
    const theme = unref(navTheme)
    return ['light', 'header-dark'].includes(theme) ? inverted.value : !inverted.value
  })

  const leftMenuWidth = computed(() => {
    const { minMenuWidth, menuWidth } = unref(menuSetting)
    return collapsed.value ? minMenuWidth : menuWidth
  })

  // ========== 响应式函数 ==========

  /**
   * 初始化布局状态（仅在组件挂载时检测一次）
   * 如果需要响应式布局，可通过 CSS media query 或用户手动控制
   */
  const initLayoutState = () => {
    nextTick(() => {
      // 仅在初始化时检测一次，避免频繁 DOM 查询
      requestAnimationFrame(() => {
        const width = document.body.clientWidth
        const { mobileWidth } = unref(menuSetting)
        
        // 初始化移动端状态
        if (width <= mobileWidth) {
          isMobile.value = true
        } else {
          isMobile.value = false
        }
        
        // 初始化折叠状态（宽度 <= 950px 时折叠）
        if (width <= 950) {
          collapsed.value = true
        } else {
          collapsed.value = false
        }
      })
    })
  }

  // ========== 生命周期 ==========

  onMounted(() => {
    // 仅初始化时检测一次
    initLayoutState()
  })

  return {
    collapsed,
    isMobile,
    fixedHeader,
    isMixMenuNoneSub,
    fixedMenu,
    isMultiTabs,
    fixedMulti,
    inverted,
    getHeaderInverted,
    leftMenuWidth,
    getDarkTheme,
  }
}

