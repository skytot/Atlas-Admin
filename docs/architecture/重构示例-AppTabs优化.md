# 重构示例：AppTabs 组件优化

> 实战演示：如何用编程思想指导代码重构

## 一、问题诊断

### 当前问题

```vue
<!-- AppTabs.vue - 当前实现 -->
<script setup>
// ❌ 问题 1：组件直接操作 store 内部状态
function closeOthers(currentPath: string) {
  tabsStore.$patch(state => {
    state.visited = state.visited.filter(t => t.affix || t.path === currentPath)
  })
  persist() // ❌ 问题 2：组件负责持久化
}

// ❌ 问题 3：直接访问 storage（跨层调用）
const STORAGE_KEY = 'TABS_VISITED'
function persist() {
  storage.set(STORAGE_KEY, tabsStore.visited)
}

// ❌ 问题 4：硬编码的图标映射
function getTabIcon(tab: any) {
  const path = tab.path || ''
  if (path.includes('/dashboard/console') || path === '/dashboard') {
    return HomeOutline
  } else if (path.includes('/dashboard/monitor')) {
    return StatsChartOutline
  }
  // ... 更多 if/else
}
</script>
```

### 违反的原则

1. **职责不清**：组件既管 UI 又管业务逻辑
2. **封装破坏**：直接用 `$patch` 绕过 store action
3. **跨层调用**：组件直接操作 storage
4. **配置硬编码**：图标映射难以维护

---

## 二、改进方案

### 改进 1：Store 职责完善

**目标**：Store 管理所有标签业务逻辑和持久化

```typescript
// src/core/store/modules/tabs/index.ts

import { defineStore } from 'pinia'
import { storage } from '@/core/storage'

export interface Tab {
  path: string
  title: string
  name?: string
  affix?: boolean
  keepAlive?: boolean
}

const STORAGE_KEY = 'TABS_VISITED'

export const useTabsStore = defineStore('tabs', {
  state: () => ({
    visited: [] as Tab[],
    cached: new Set<string>()
  }),

  getters: {
    /**
     * 获取固定标签
     */
    affixTabs: (state) => state.visited.filter(t => t.affix),

    /**
     * 获取非固定标签
     */
    closableTabs: (state) => state.visited.filter(t => !t.affix),

    /**
     * 获取指定路径的下一个标签
     */
    getNextTabPath: (state) => (closedPath: string): string | null => {
      const index = state.visited.findIndex(t => t.path === closedPath)
      if (index === -1) return null
      
      const nextTab = state.visited[index + 1] || state.visited[index - 1]
      return nextTab?.path || '/dashboard'
    }
  },

  actions: {
    /**
     * 添加标签
     */
    add(tab: Tab) {
      const exists = this.visited.find(t => t.path === tab.path)
      if (!exists) {
        this.visited.push(tab)
        this._persist()
      } else {
        // 更新已存在的标签信息
        Object.assign(exists, tab)
      }

      // 添加到缓存
      if (tab.keepAlive && tab.name) {
        this.cached.add(tab.name)
      }
    },

    /**
     * 移除标签
     */
    remove(path: string) {
      const tab = this.visited.find(t => t.path === path)
      if (!tab) return false

      // 不允许关闭最后一个标签
      if (this.visited.length <= 1) return false

      // 不允许关闭固定标签
      if (tab.affix) return false

      this.visited = this.visited.filter(t => t.path !== path)
      
      // 从缓存中移除
      if (tab.name) {
        this.cached.delete(tab.name)
      }

      this._persist()
      return true
    },

    /**
     * 关闭其他标签（保留固定标签和当前标签）
     */
    closeOthers(currentPath: string) {
      // 移除非固定且非当前的标签
      const removed = this.visited.filter(
        t => !t.affix && t.path !== currentPath
      )

      this.visited = this.visited.filter(
        t => t.affix || t.path === currentPath
      )

      // 更新缓存
      removed.forEach(tab => {
        if (tab.name) this.cached.delete(tab.name)
      })

      this._persist()
    },

    /**
     * 关闭左侧标签
     */
    closeLeft(currentPath: string) {
      const index = this.visited.findIndex(t => t.path === currentPath)
      if (index === -1) return

      const removed = this.visited.slice(0, index).filter(t => !t.affix)
      
      this.visited = this.visited.filter(
        (t, i) => t.affix || i >= index
      )

      // 更新缓存
      removed.forEach(tab => {
        if (tab.name) this.cached.delete(tab.name)
      })

      this._persist()
    },

    /**
     * 关闭右侧标签
     */
    closeRight(currentPath: string) {
      const index = this.visited.findIndex(t => t.path === currentPath)
      if (index === -1) return

      const removed = this.visited.slice(index + 1).filter(t => !t.affix)
      
      this.visited = this.visited.filter(
        (t, i) => t.affix || i <= index
      )

      // 更新缓存
      removed.forEach(tab => {
        if (tab.name) this.cached.delete(tab.name)
      })

      this._persist()
    },

    /**
     * 关闭全部标签（只保留固定标签）
     */
    closeAll() {
      const removed = this.visited.filter(t => !t.affix)
      
      this.visited = this.visited.filter(t => t.affix)

      // 更新缓存
      removed.forEach(tab => {
        if (tab.name) this.cached.delete(tab.name)
      })

      this._persist()
    },

    /**
     * 重置所有标签
     */
    resetAll() {
      this.visited = []
      this.cached.clear()
      this._persist()
    },

    /**
     * 刷新标签（从 storage 恢复）
     */
    refresh() {
      const stored = storage.get<Tab[]>(STORAGE_KEY)
      if (stored && Array.isArray(stored)) {
        this.visited = stored
        // 恢复缓存
        stored.forEach(tab => {
          if (tab.keepAlive && tab.name) {
            this.cached.add(tab.name)
          }
        })
      }
    },

    /**
     * 重载当前激活的标签
     */
    reloadActive(name: string | null) {
      if (!name) return
      this.cached.delete(name)
    },

    /**
     * 私有方法：持久化到 storage
     */
    _persist() {
      storage.set(STORAGE_KEY, this.visited, { serialize: true })
    }
  }
})
```

### 改进 2：图标配置化

```typescript
// src/layouts/default/components/tab-icons.config.ts

import {
  HomeOutline,
  StatsChartOutline,
  BriefcaseOutline,
  GridOutline,
  DocumentTextOutline
} from '@vicons/ionicons5'
import type { Component } from 'vue'

/**
 * 标签图标映射配置
 * 用于根据路径匹配对应的图标
 */

// 精确匹配表
export const TAB_ICON_MAP: Record<string, Component> = {
  '/dashboard': HomeOutline,
  '/dashboard/console': HomeOutline,
  '/dashboard/monitor': StatsChartOutline,
  '/dashboard/workplace': BriefcaseOutline,
  '/components': GridOutline,
}

// 模式匹配表（优先级从上到下）
export const TAB_ICON_PATTERNS: Array<{ pattern: RegExp; icon: Component }> = [
  { pattern: /^\/dashboard/, icon: HomeOutline },
  { pattern: /^\/monitor/, icon: StatsChartOutline },
  { pattern: /^\/workplace/, icon: BriefcaseOutline },
  { pattern: /^\/components/, icon: GridOutline },
]

// 默认图标
export const DEFAULT_TAB_ICON = DocumentTextOutline

/**
 * 根据路径获取标签图标
 * 优先精确匹配，其次模式匹配，最后使用默认图标
 */
export function getTabIcon(path: string): Component {
  // 1. 精确匹配
  if (TAB_ICON_MAP[path]) {
    return TAB_ICON_MAP[path]
  }

  // 2. 模式匹配
  const matched = TAB_ICON_PATTERNS.find(({ pattern }) => pattern.test(path))
  if (matched) {
    return matched.icon
  }

  // 3. 默认图标
  return DEFAULT_TAB_ICON
}
```

### 改进 3：组件简化

```vue
<!-- src/layouts/default/components/AppTabs.vue -->
<template>
  <div class="app-tabs">
    <n-tabs 
      type="line" 
      animated 
      :value="active" 
      @update:value="handleSwitch" 
      @close="handleClose"
      class="tabbar-tabs google-tag"
    >
      <n-tab-pane 
        v-for="tab in tabs" 
        :key="tab.path" 
        :name="tab.path"
        :closable="canClose(tab)"
      >
        <template #tab>
          <div 
            class="n-flex tag-item flex items-center justify-center"
            :class="{ 
              'tag-selected': tab.path === active,
              'tag-affix': tab.affix 
            }"
          >
            <span class="tag-icon flex items-center">
              <n-icon :size="18" :component="getTabIcon(tab.path)" />
            </span>
            <span>{{ tab.title }}</span>
            <span 
              v-if="canClose(tab)"
              class="tag-icon tag-close-icon"
              @click.stop="handleClose(tab.path)"
            >
              <n-icon :size="14" :component="CloseOutline" />
            </span>
          </div>
        </template>
      </n-tab-pane>

      <template #suffix>
        <n-dropdown :options="menuOptions" trigger="hover" @select="handleMenu">
          <n-button text circle size="small" class="tabs-more-btn">
            <template #icon>
              <n-icon :component="EllipsisHorizontalOutline" />
            </template>
          </n-button>
        </n-dropdown>
      </template>
    </n-tabs>
  </div>
</template>

<script setup lang="ts">
import { h, computed, watch } from 'vue'
import { NIcon } from 'naive-ui'
import { useRoute, useRouter } from 'vue-router'
import { 
  EllipsisHorizontalOutline, 
  ExpandOutline, 
  RefreshOutline, 
  CloseOutline, 
  CloseCircleOutline, 
  ArrowBackOutline, 
  ArrowForwardOutline, 
  TrashOutline
} from '@vicons/ionicons5'
import { useTabsStore } from '@/core/store/modules/tabs'
import { getTabIcon } from './tab-icons.config'

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()

// ========== 响应式数据 ==========

const tabs = computed(() => tabsStore.visited)
const active = computed(() => route.path)

// 白名单：不添加到标签的路由
const whiteNames = new Set(['Redirect', 'login'])

// ========== 工具函数 ==========

/**
 * 判断标签是否可以关闭
 */
function canClose(tab: Tab): boolean {
  // 固定标签不可关闭
  if (tab.affix) return false
  // 最后一个标签不可关闭
  if (tabs.value.length <= 1) return false
  return true
}

/**
 * 渲染菜单图标
 */
function renderIcon(icon: Component) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

// ========== 计算属性 ==========

/**
 * 下拉菜单配置
 */
const menuOptions = computed(() => {
  const isLastTab = tabs.value.length === 1
  const isOnDashboard = route.path === '/dashboard'
  const disabled = isLastTab && isOnDashboard

  return [
    { label: '内容全屏', key: 'fullscreen', icon: renderIcon(ExpandOutline) },
    { label: '重新加载', key: 'reload', icon: renderIcon(RefreshOutline) },
    { type: 'divider', key: 'd1' },
    { label: '关闭当前', key: 'close-current', icon: renderIcon(CloseOutline), disabled },
    { label: '关闭其他', key: 'close-others', icon: renderIcon(CloseCircleOutline) },
    { label: '关闭左侧', key: 'close-left', icon: renderIcon(ArrowBackOutline) },
    { label: '关闭右侧', key: 'close-right', icon: renderIcon(ArrowForwardOutline) },
    { label: '关闭全部', key: 'close-all', icon: renderIcon(TrashOutline) },
  ]
})

// ========== 监听路由变化 ==========

watch(
  () => route.fullPath,
  () => {
    if (whiteNames.has(String(route.name || ''))) return
    
    const title = (route.meta?.title as string) || route.name?.toString() || route.path
    const affix = Boolean(route.meta?.affix)
    const keepAlive = Boolean(route.meta?.keepAlive)
    
    tabsStore.add({ 
      path: route.path, 
      title, 
      name: route.name?.toString(), 
      affix, 
      keepAlive 
    })
  },
  { immediate: true }
)

// ========== 事件处理 ==========

/**
 * 关闭标签
 */
function handleClose(path: string) {
  // 如果关闭的是当前标签，需要先跳转
  if (path === route.path) {
    const nextPath = tabsStore.getNextTabPath(path)
    if (nextPath) {
      router.push(nextPath).then(() => {
        tabsStore.remove(path)
      })
      return
    }
  }
  
  // 关闭非当前标签，直接移除
  tabsStore.remove(path)
}

/**
 * 切换标签
 */
function handleSwitch(path: string) {
  if (path && path !== route.path) {
    router.push(path)
  }
}

/**
 * 处理下拉菜单操作
 */
function handleMenu(key: string) {
  const current = route.path
  
  switch (key) {
    case 'fullscreen':
      toggleFullscreen()
      break
      
    case 'reload':
      tabsStore.reloadActive(route.name?.toString() ?? null)
      router.replace({ path: '/redirect' + route.fullPath })
      break
      
    case 'close-current':
      handleClose(current)
      break
      
    case 'close-others':
      tabsStore.closeOthers(current)
      if (route.path !== current) router.push(current)
      break
      
    case 'close-left':
      tabsStore.closeLeft(current)
      break
      
    case 'close-right':
      tabsStore.closeRight(current)
      break
      
    case 'close-all':
      tabsStore.closeAll()
      router.push('/dashboard')
      break
  }
}

/**
 * 全屏切换
 */
function toggleFullscreen() {
  const doc: any = document
  const el: any = document.documentElement
  const isFullscreen = doc.fullscreenElement || 
                       doc.webkitFullscreenElement || 
                       doc.mozFullScreenElement || 
                       doc.msFullscreenElement

  if (!isFullscreen) {
    (el.requestFullscreen || 
     el.webkitRequestFullscreen || 
     el.mozRequestFullScreen || 
     el.msRequestFullscreen)?.call(el)
  } else {
    (doc.exitFullscreen || 
     doc.webkitExitFullscreen || 
     doc.mozCancelFullScreen || 
     doc.msExitFullscreen)?.call(doc)
  }
}
</script>

<!-- 样式保持不变 -->
```

---

## 三、改进对比

### 改进前 vs 改进后

| 维度 | 改进前 | 改进后 |
|------|--------|--------|
| **组件行数** | 439 行 | ~200 行 |
| **组件职责** | UI + 业务逻辑 + 持久化 | 仅 UI 和用户交互 |
| **Store 职责** | 仅状态存储 | 业务逻辑 + 持久化 |
| **图标配置** | 硬编码 if/else | 配置化，易维护 |
| **可测试性** | 难以测试 | Store action 可单独测试 |
| **可维护性** | 逻辑分散 | 职责清晰 |
| **可扩展性** | 修改困难 | 配置驱动，易扩展 |

### 代码质量提升

```typescript
// ❌ 改进前
function closeOthers(currentPath: string) {
  tabsStore.$patch(state => {
    state.visited = state.visited.filter(t => t.affix || t.path === currentPath)
  })
  persist() // 组件负责持久化
}

// ✅ 改进后
function closeOthers(currentPath: string) {
  tabsStore.closeOthers(currentPath) // Store 负责业务和持久化
}
```

---

## 四、测试用例示例

```typescript
// tests/stores/tabs.spec.ts

import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach } from 'vitest'
import { useTabsStore } from '@/core/store/modules/tabs'

describe('TabsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should add tab', () => {
    const store = useTabsStore()
    store.add({ path: '/test', title: 'Test' })
    expect(store.visited).toHaveLength(1)
    expect(store.visited[0].path).toBe('/test')
  })

  it('should not close affix tab', () => {
    const store = useTabsStore()
    store.add({ path: '/dashboard', title: 'Dashboard', affix: true })
    const result = store.remove('/dashboard')
    expect(result).toBe(false)
    expect(store.visited).toHaveLength(1)
  })

  it('should close others correctly', () => {
    const store = useTabsStore()
    store.add({ path: '/dashboard', title: 'Dashboard', affix: true })
    store.add({ path: '/test1', title: 'Test 1' })
    store.add({ path: '/test2', title: 'Test 2' })
    store.closeOthers('/test1')
    
    expect(store.visited).toHaveLength(2) // Dashboard(affix) + test1
    expect(store.visited.map(t => t.path)).toEqual(['/dashboard', '/test1'])
  })

  it('should get next tab path', () => {
    const store = useTabsStore()
    store.add({ path: '/test1', title: 'Test 1' })
    store.add({ path: '/test2', title: 'Test 2' })
    store.add({ path: '/test3', title: 'Test 3' })
    
    const next = store.getNextTabPath('/test2')
    expect(next).toBe('/test3')
  })
})
```

---

## 五、迁移步骤

### Step 1: 更新 Store（不破坏现有功能）

```bash
# 1. 先完善 Store
git add src/core/store/modules/tabs/index.ts
git commit -m "feat(tabs): 完善 Store 业务逻辑和持久化"
```

### Step 2: 创建图标配置

```bash
# 2. 抽取图标配置
git add src/layouts/default/components/tab-icons.config.ts
git commit -m "feat(tabs): 抽取图标映射配置"
```

### Step 3: 简化组件

```bash
# 3. 重构组件，委托给 Store
git add src/layouts/default/components/AppTabs.vue
git commit -m "refactor(tabs): 简化组件职责，委托业务逻辑给 Store"
```

### Step 4: 测试验证

```bash
# 4. 运行测试
npm run test

# 5. 手动测试所有标签操作
✅ 添加标签
✅ 关闭标签
✅ 关闭其他
✅ 关闭左侧
✅ 关闭右侧
✅ 关闭全部
✅ 刷新页面（验证持久化）
```

---

## 六、收益总结

### 立即收益

1. **代码行数减少**：439 行 → ~200 行（-54%）
2. **职责清晰**：组件只管 UI，Store 管业务
3. **易于测试**：Store action 可单独测试
4. **易于维护**：图标配置化，易扩展

### 长期收益

1. **易扩展**：新增菜单操作只需在 Store 加 action
2. **易复用**：其他地方（如右键菜单）可直接调用 Store
3. **易理解**：新人看代码，职责一目了然
4. **易重构**：业务逻辑集中，修改影响范围明确

---

**总结**：这是一个**值得立即执行的重构**，投入产出比非常高！

