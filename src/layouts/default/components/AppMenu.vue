<template>
  <n-menu
    class="app-menu"
    :options="menuOptions"
    :value="activeKey"
    :collapsed="collapsed"
    :collapsed-width="64"
    :indent="24"
    :mode="mode as any"
    @update:value="onSelect"
  />
  
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { staticRoutes } from '@/core/router/routes/static.routes'
import { useProjectSetting } from '@/hooks/setting/useProjectSetting'

const props = defineProps<{ collapsed?: boolean; mode?: 'vertical' | 'horizontal'; location?: 'left' | 'header' }>()
const mode = computed(() => props.mode ?? 'vertical')

const router = useRouter()
const route = useRoute()

type MenuOption = { label: string; key: string; children?: MenuOption[] }

// ========== 静态路由缓存（避免重复查找） ==========
const rootRoute = staticRoutes.find(r => r.path === '/')
const baseChildren = (rootRoute?.children && Array.isArray(rootRoute.children)) ? rootRoute.children : []

function shouldShow(route: any): boolean {
  const meta: any = route.meta || {}
  if (!route.path || route.path === '/' || route.path === '/login') return false
  if (route.name === 'Redirect' || String(route.path).startsWith('/redirect')) return false
  if (meta.hideInMenu) return false
  return Boolean(meta.title)
}

function joinPath(parentPath: string, childPath: string): string {
  if (!childPath) return parentPath
  if (childPath.startsWith('/')) return childPath
  return (parentPath.endsWith('/') ? parentPath.slice(0, -1) : parentPath) + '/' + childPath
}

function routesToMenuOptions(routes: any[], parentPath = ''): MenuOption[] {
  return routes
    .filter(r => shouldShow({ ...r, path: parentPath ? joinPath(parentPath, r.path) : r.path }))
    .map(r => {
      const absPath = parentPath ? joinPath(parentPath, r.path) : r.path
      const option: MenuOption = { label: (r.meta as any).title as string, key: absPath }
      if (Array.isArray(r.children) && r.children.length > 0) {
        const children = routesToMenuOptions(r.children, absPath)
        if (children.length > 0) option.children = children
      }
      return option
    })
}

const { navMode } = useProjectSetting()

// ========== 缓存顶级菜单选项（避免重复计算） ==========
const topLevelMenuOptions = computed<MenuOption[]>(() => {
  return routesToMenuOptions(baseChildren)
})

const menuOptions = computed<MenuOption[]>(() => {
  const topLevel = topLevelMenuOptions.value
  
  if (props.location === 'header') {
    // 顶栏仅在混合模式下显示一级；纯顶部模式显示完整树（含子级）
    if (navMode.value === 'horizontal-mix') {
      return topLevel.map(({ label, key }) => ({ label, key }))
    }
    return topLevel
  }
  
  if (navMode.value === 'horizontal-mix') {
    // 识别当前一级：优先使用已匹配路由中的顶级，再回退到前缀匹配
    const matchedTopPath = route.matched.find(m => baseChildren.some(r => r.path === m.path))?.path
    const topRoute = baseChildren.find(r => r.path === matchedTopPath) 
      || baseChildren.find(r => (route.path + '/').startsWith((r.path + '/')))
    const children = Array.isArray(topRoute?.children) ? topRoute!.children : []
    // 仅返回当前一级的子树；若无子菜单则返回空，避免侧栏显示全部一级
    return children.length > 0 ? routesToMenuOptions(children, topRoute?.path || '') : []
  }

  return topLevel
})

const activeKey = computed(() => {
  if (props.location === 'header' && navMode.value === 'horizontal-mix') {
    const topLevel = topLevelMenuOptions.value
    const currentTop = topLevel.find(t => route.path.startsWith(t.key))
    return currentTop?.key || route.path
  }
  // 纯顶部模式下按子路由路径高亮
  return route.path
})

function onSelect(key: string) {
  if (key && key !== route.path) router.push(key)
}
</script>

<style scoped>
.app-menu {
  /* 确保菜单过渡流畅 */
  transition: all 0.3s var(--bezier, ease);
}

.app-menu :deep(.n-menu-item) {
  /* 菜单项过渡动画 */
  transition: all 0.2s var(--bezier, ease);
  border-radius: 6px;
  margin: 2px 8px;
}

.app-menu :deep(.n-menu-item:hover) {
  transform: translateX(4px);
}

.app-menu :deep(.n-menu-item-content) {
  /* 菜单内容过渡 */
  transition: all 0.2s var(--bezier, ease);
}

.app-menu :deep(.n-menu-item-content:hover) {
  background-color: rgba(var(--primary-color-rgb, 53, 140, 241), 0.1);
}

.app-menu :deep(.n-menu-item-content--selected) {
  background-color: rgba(var(--primary-color-rgb, 53, 140, 241), 0.15);
  font-weight: 500;
}

.app-menu :deep(.n-submenu-children) {
  /* 子菜单展开动画 */
  transition: all 0.3s var(--bezier, ease);
}

.app-menu :deep(.n-menu-item-content__icon) {
  /* 图标过渡 */
  transition: transform 0.2s var(--bezier, ease);
}

.app-menu :deep(.n-menu-item:hover .n-menu-item-content__icon) {
  transform: scale(1.1);
}
</style>
