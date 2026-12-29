import { defineStore } from 'pinia'
import { storage } from '@/core/storage'

export interface TabItem {
  path: string
  title: string
  name?: string
  affix?: boolean
  keepAlive?: boolean
}

const STORAGE_KEY = 'TABS_VISITED'

function loadVisited(): TabItem[] {
  const list = storage.get<TabItem[]>(STORAGE_KEY, { defaultValue: [] })
  return Array.isArray(list) ? list : []
}

export const useTabsStore = defineStore('tabs', {
  state: () => ({
    visited: loadVisited() as TabItem[],
    cached: new Set<string>(),
    refreshName: null as string | null,
  }),

  getters: {
    /**
     * 获取固定标签
     */
    affixTabs: (state): TabItem[] => state.visited.filter(t => t.affix),

    /**
     * 获取非固定标签
     */
    closableTabs: (state): TabItem[] => state.visited.filter(t => !t.affix),

    /**
     * 获取指定路径的下一个标签
     */
    getNextTabPath: (state) => (closedPath: string): string | null => {
      const index = state.visited.findIndex(t => t.path === closedPath)
      if (index === -1) return null
      
      const nextTab = state.visited[index + 1] || state.visited[index - 1]
      return nextTab?.path || '/dashboard'
    },
  },

  actions: {
    /**
     * 添加标签
     */
    add(tab: TabItem): void {
      if (!tab.path) return
      
      const exists = this.visited.find(t => t.path === tab.path)
      if (!exists) {
        this.visited.push(tab)
        // 添加到缓存
        if (tab.keepAlive && tab.name) {
          this.cached.add(tab.name)
        }
        // 只有在添加新标签时才持久化，避免更新已存在标签时重复持久化
        this._persist()
      } else {
        // 更新已存在的标签信息（不触发持久化，减少存储操作）
        const oldKeepAlive = exists.keepAlive
        const oldName = exists.name
        Object.assign(exists, tab)
        
        // 如果缓存状态改变，才更新缓存
        if (tab.keepAlive && tab.name) {
          if (!oldKeepAlive || oldName !== tab.name) {
            if (oldName) this.cached.delete(oldName)
            this.cached.add(tab.name)
          }
        } else if (oldKeepAlive && oldName) {
          this.cached.delete(oldName)
        }
      }
    },

    /**
     * 移除标签
     */
    remove(path: string): boolean {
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
    closeOthers(currentPath: string): void {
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
    closeLeft(currentPath: string): void {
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
    closeRight(currentPath: string): void {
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
    closeAll(): void {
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
    resetAll(): void {
      this.visited = []
      this.cached.clear()
      this.refreshName = null
      storage.remove(STORAGE_KEY)
    },

    /**
     * 刷新标签（从 storage 恢复）
     */
    refresh(): void {
      const stored = storage.get<TabItem[]>(STORAGE_KEY)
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
    reloadActive(name?: string | null): void {
      if (name) {
        this.cached.delete(name)
      }
      // trigger keep-alive drop cache by temporarily excluding the component name
      this.refreshName = name ?? null
      // next microtask: clear to re-include
      setTimeout(() => { this.refreshName = null }, 0)
    },

    /**
     * 私有方法：持久化到 storage
     */
    _persist(): void {
      storage.set(STORAGE_KEY, this.visited, { serialize: true })
    },
  },
})


