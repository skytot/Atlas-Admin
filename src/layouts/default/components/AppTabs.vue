<template>
  <div class="app-tabs">
    <n-tabs 
      type="line" 
      animated 
      :value="active" 
      @update:value="onSwitch" 
      @close="onClose"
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
              @click.stop="onClose(tab.path)"
            >
              <n-icon :size="14" :component="CloseOutline" />
            </span>
          </div>
        </template>
      </n-tab-pane>
      <template #suffix>
        <n-dropdown :options="menu" trigger="hover" @select="onMenu">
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
import { h, computed, watch, nextTick } from 'vue'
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
import { useTabsStore, type TabItem } from '@/core/store/modules/tabs'
import { getTabIcon } from './tab-icons.config'

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()

// ========== 响应式数据 ==========

const tabs = computed(() => tabsStore.visited)
const active = computed(() => route.path)

// 白名单：不添加到标签的路由
const whiteNames = new Set(['Redirect', 'login'])

// ========== 计算属性 ==========

/**
 * 标签可关闭状态 Map（缓存结果）
 */
const closableMap = computed(() => {
  const isOnlyOneTab = tabs.value.length <= 1
  const map = new Map<string, boolean>()
  
  tabs.value.forEach(tab => {
    // 固定标签不可关闭，最后一个标签不可关闭
    map.set(tab.path, !tab.affix && !isOnlyOneTab)
  })
  
  return map
})

// ========== 工具函数 ==========

/**
 * 判断标签是否可以关闭（使用缓存）
 */
function canClose(tab: TabItem): boolean {
  return closableMap.value.get(tab.path) ?? false
}

/**
 * 渲染菜单图标
 */
function renderIcon(icon: any) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

// ========== 常量：菜单图标缓存 ==========
const menuIcons = {
  fullscreen: renderIcon(ExpandOutline),
  reload: renderIcon(RefreshOutline),
  'close-current': renderIcon(CloseOutline),
  'close-others': renderIcon(CloseCircleOutline),
  'close-left': renderIcon(ArrowBackOutline),
  'close-right': renderIcon(ArrowForwardOutline),
  'close-all': renderIcon(TrashOutline),
}

/**
 * 下拉菜单配置
 */
const menu = computed(() => {
  const isLastTab = tabs.value.length === 1
  const isOnDashboard = route.path === '/dashboard'
  const disabled = isLastTab && isOnDashboard

  return [
    { label: '内容全屏', key: 'fullscreen', icon: menuIcons.fullscreen },
    { label: '重新加载', key: 'reload', icon: menuIcons.reload },
    { type: 'divider', key: 'd1' },
    { label: '关闭当前', key: 'close-current', icon: menuIcons['close-current'], disabled },
    { label: '关闭其他', key: 'close-others', icon: menuIcons['close-others'] },
    { label: '关闭左侧', key: 'close-left', icon: menuIcons['close-left'] },
    { label: '关闭右侧', key: 'close-right', icon: menuIcons['close-right'] },
    { label: '关闭全部', key: 'close-all', icon: menuIcons['close-all'] },
  ]
})

// ========== 监听路由变化 ==========

watch(
  () => route.fullPath,
  () => {
    if (whiteNames.has(String(route.name || ''))) return
    
    // 使用 nextTick 批处理，避免在同一个 tick 中触发过多响应式更新
    nextTick(() => {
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
    })
  },
  { immediate: true }
)

// ========== 事件处理 ==========

/**
 * 关闭标签
 */
function onClose(path: string) {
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
function onSwitch(path: string) {
  if (path && path !== route.path) {
    router.push(path)
  }
}

/**
 * 处理下拉菜单操作
 */
function onMenu(key: string) {
  const current = route.path
  
  switch (key) {
    case 'fullscreen':
      toggleFullscreen()
      break
      
    case 'reload':
      tabsStore.reloadActive(route.name?.toString() ?? null)
      // 只使用 path，移除 query 参数（包括时间戳），避免影响 keep-alive 缓存
      router.replace({ path: '/redirect' + route.path })
      break
      
    case 'close-current':
      onClose(current)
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

<style scoped>
.app-tabs { 
  padding: 0;
  background: var(--n-card-color, #ffffff);
  border-top: 1px solid var(--n-border-color);
  /* 移除 transition: all，避免主题切换时产生动画时差 */
  flex-shrink: 0;
  width: 100%;
  height: var(--pro-layout-tabbar-height, 40px);
  box-sizing: border-box;
}

/* 隐藏空的 tabs pane wrapper */
.app-tabs :deep(.n-tabs-pane-wrapper) {
  display: none;
}

.tabs-more-btn {
  margin-left: 8px;
  opacity: 0.7;
  transition: all 0.2s ease;
}

.tabs-more-btn:hover {
  opacity: 1;
}

.tabs-more-btn :deep(.n-icon) {
  transition: transform 0.2s ease;
}

.tabs-more-btn:hover :deep(.n-icon) {
  transform: rotate(90deg);
}

/* Google 标签样式 */
.app-tabs :deep(.tabbar-tabs) {
  width: 100%;
  height: var(--pro-layout-tabbar-height, 40px);
}

.app-tabs :deep(.tabbar-tabs .n-tabs-nav) {
  border: none;
  height: var(--pro-layout-tabbar-height, 40px);
  background-color: transparent;
}

.app-tabs :deep(.tabbar-tabs .n-tabs-wrapper) {
  height: var(--pro-layout-tabbar-height, 40px);
}

.app-tabs :deep(.tabbar-tabs .n-tabs-bar) {
  display: none;
}

.app-tabs :deep(.tabbar-tabs .n-tabs-tab) {
  padding: 0;
  border: none;
  height: var(--pro-layout-tabbar-height, 40px);
  display: flex;
  align-items: center;
}

.app-tabs :deep(.tabbar-tabs .n-tabs-tab .n-tabs-tab__label) {
  height: var(--pro-layout-tabbar-height, 40px);
}

.app-tabs :deep(.tabbar-tabs .n-tabs-tab.n-tabs-tab--active) {
  background-color: transparent;
}

.app-tabs :deep(.tabbar-tabs .n-tabs-tab-pad) {
  display: none;
  padding: 0;
  width: 0;
}

.app-tabs :deep(.tabbar-tabs .n-tabs-tab-wrapper) {
  padding: 0;
  height: var(--pro-layout-tabbar-height, 40px);
}

.app-tabs :deep(.tabbar-tabs .n-tabs-nav.n-tabs-nav--line-type.n-tabs-nav--top .n-tabs-nav-scroll-content),
.app-tabs :deep(.tabbar-tabs .n-tabs-nav.n-tabs-nav--line-type.n-tabs-nav--top .n-tabs-nav__suffix) {
  border-bottom: none;
}
.app-tabs :deep(.tabbar-tabs .n-tabs-nav.n-tabs-nav--line-type.n-tabs-nav--top .n-tabs-nav__suffix) {
  padding-left: 4px;
  padding-right: 10px;
}

/* Google 标签效果 */
.app-tabs :deep(.google-tag) {
  height: 100%;
}

.app-tabs :deep(.google-tag .tag-item) {
  padding: 7px 28px 9px 26px;
  -webkit-mask-box-image: url("data:image/svg+xml,%3Csvg width='67' height='33' viewBox='0 0 67 33' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M27 0c-6.627 0-12 5.373-12 12v6c0 8.284-6.716 15-15 15h67c-8.284 0-15-6.716-15-15v-6c0-6.627-5.373-12-12-12H27z' fill='%23F8EAE7'/%3E%3C/svg%3E") 12 27 15;
  margin: 2px -12px 0;
  position: relative;
  border-radius: 0;
  cursor: pointer;
  color: var(--n-text-color);
  background-color: transparent;
  /* 移除 transition，避免主题切换时产生动画时差 */
}

.app-tabs :deep(.google-tag .tag-item:first-child) {
  margin-left: 6px;
}

.app-tabs :deep(.google-tag .tag-item:hover) {
  background-color: var(--n-hover-color, rgba(0, 0, 0, 0.04));
}

.app-tabs :deep(.google-tag .tag-selected) {
  background-color: var(--n-item-color-active, #e8f4ff);
  z-index: 1;
}

.app-tabs :deep(.google-tag .tag-selected:hover) {
  background-color: var(--n-item-color-active, #e8f4ff);
}

.app-tabs :deep(.google-tag .tag-selected:hover span),
.app-tabs :deep(.google-tag .tag-selected span) {
  color: var(--n-tab-text-color-active);
}

.app-tabs :deep(.google-tag .tag-item .tag-icon) {
  margin-right: 5px;
}

.app-tabs :deep(.google-tag .tag-item .tag-close-icon) {
  display: flex;
  align-items: center;
  color: var(--n-text-color);
  flex-shrink: 0;
  margin-left: 2px;
  margin-top: 1px;
  margin-right: -4px;
  background: transparent;
  border-radius: 50%;
  font-size: 18px;
  padding: 1px;
  box-sizing: border-box;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.app-tabs :deep(.google-tag .tag-item:hover .tag-close-icon),
.app-tabs :deep(.google-tag .tag-selected .tag-close-icon) {
  opacity: 1;
  color: var(--n-text-color);
}

.app-tabs :deep(.google-tag .tag-item:hover .tag-close-icon:hover),
.app-tabs :deep(.google-tag .tag-selected .tag-close-icon:hover) {
  background-color: var(--n-border-color);
  color: var(--n-text-color);
}

.app-tabs :deep(.google-tag .tag-item:hover span),
.app-tabs :deep(.google-tag .tag-item:hover .tag-icon) {
  color: var(--n-tab-text-color-hover);
}

.app-tabs :deep(.google-tag .tag-selected span),
.app-tabs :deep(.google-tag .tag-selected .tag-icon) {
  color: var(--n-tab-text-color-active);
}

</style>


