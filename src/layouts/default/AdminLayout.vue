<template>
  <div
    class="app-layout-wrapper"
    :class="{
      'header-opacity': opacitySetting.headerOpacity,
      'sidebar-opacity': opacitySetting.sidebarOpacity,
      'container-opacity': opacitySetting.containerOpacity,
      'with-gap': layoutSetting.enableGap,
      'dark-theme': getDarkTheme
    }"
    :style="layoutStyles"
  >
    <!-- 背景皮肤层 -->
    <transition name="fade">
      <div
        v-if="backgroundSkin.enabled && backgroundSkin.imageUrl"
        class="layout-background-skin"
        :style="backgroundSkinStyles"
      ></div>
    </transition>

    <n-layout class="layout layout-with-gap" :position="fixedMenu" has-sider>
      <transition name="slide-fade-left">
        <n-layout-sider
          v-if="
            !isMobile &&
            isMixMenuNoneSub &&
            (navMode === 'vertical' || navMode === 'horizontal-mix')
          "
          :show-trigger="menuSetting.showTrigger ? 'bar' : false"
          @collapse="collapsed = true"
          @expand="collapsed = false"
          :position="fixedMenu"
          :collapsed="collapsed"
          collapse-mode="width"
          :collapsed-width="64"
          :width="leftMenuWidth"
          :native-scrollbar="false"
          :inverted="inverted"
          class="layout-sider"
        >
          <Logo :collapsed="collapsed" />
          <AsideMenu v-model:collapsed="collapsed" location="left" />
        </n-layout-sider>
      </transition>
      <n-drawer
        v-model:show="showSideDrawer"
        :width="menuWidth"
        :placement="'left'"
        class="layout-side-drawer"
      >
        <n-layout-sider
          :position="fixedMenu"
          :collapsed="false"
          :width="menuWidth"
          :native-scrollbar="false"
          :inverted="inverted"
          class="layout-sider"
        >
          <Logo :collapsed="collapsed" />
          <AsideMenu location="left" />
        </n-layout-sider>
      </n-drawer>

      <n-layout :inverted="inverted" class="layout-content-wrapper">
        <n-layout-header
          :inverted="getHeaderInverted"
          class="layout-header-with-tabs"
        >
          <PageHeader v-model:collapsed="collapsed" :inverted="inverted">
            <template #default>
              <transition name="fade-slide" mode="out-in">
                <AppMenu
                  v-if="navMode === 'horizontal' || navMode === 'horizontal-mix'"
                  :collapsed="false"
                  mode="horizontal"
                  location="header"
                  key="menu"
                />
                <AppBreadcrumb v-else key="breadcrumb" />
              </transition>
            </template>
          </PageHeader>
          <!-- 标签栏作为顶栏的一部分 -->
          <TabsView v-if="isMultiTabs" v-model:collapsed="collapsed" />
        </n-layout-header>

        <n-layout-content
          class="layout-content"
          :class="{ 'layout-default-background': getDarkTheme === false }"
        >
          <div
            class="layout-content-main"
            :class="{
              'layout-content-main-fix': fixedMulti,
              'fluid-header': fixedHeader === 'static',
              'with-tabs': isMultiTabs
            }"
          >
            <div
              class="main-view"
              :class="{
                'main-view-fix': fixedMulti,
                noMultiTabs: !isMultiTabs,
                'mt-3': !isMultiTabs
              }"
            >
              <MainView />
            </div>
          </div>
          <n-back-top :right="100" />
        </n-layout-content>
      </n-layout>
    </n-layout>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRef } from 'vue'
import { Logo } from './components/Logo'
import { TabsView } from './components/TagsView'
import { MainView } from './components/Main'
import { AsideMenu } from './components/Menu'
import { PageHeader } from './components/Header'
import AppMenu from './components/AppMenu.vue'
import AppBreadcrumb from './components/AppBreadcrumb.vue'
import { useProjectSettingStore } from '@/store/modules/projectSetting'
import { useLayout } from './composables/useLayout'

// ========== 组合逻辑 ==========
const {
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
} = useLayout()

// ========== Store 状态 ==========
const settingStore = useProjectSettingStore()

// 直接使用 toRef 访问 store 状态，避免创建额外的 computed
const opacitySetting = toRef(settingStore, 'opacitySetting')
const backgroundSkin = toRef(settingStore, 'backgroundSkin')
const layoutSetting = toRef(settingStore, 'layoutSetting')
const navMode = toRef(settingStore, 'navMode')
const menuSetting = toRef(settingStore, 'menuSetting')
const menuWidth = computed(() => menuSetting.value.menuWidth)

// ========== 样式计算 ==========

// 布局样式（使用CSS变量）
const layoutStyles = computed(() => {
  // 顶栏高度：基础56px + (标签栏高度56px，如果启用)
  const headerHeight = isMultiTabs.value ? 100 : 56
  return {
    '--primary-color': '#358cf1',
    '--pro-layout-sidebar-width': `${leftMenuWidth.value}px`,
    '--pro-layout-header-height': `${headerHeight}px`,
    '--pro-layout-z-index': '1000',
    '--layout-gap-size': `${layoutSetting.value.gapSize}px`,
    '--layout-border-radius': `${layoutSetting.value.borderRadius}px`
  }
})

// 背景皮肤样式
const backgroundSkinStyles = computed(() => ({
  backgroundImage: `url(${backgroundSkin.value.imageUrl})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat'
}))

// 控制显示或隐藏移动端侧边栏
const showSideDrawer = computed({
  get: () => isMobile.value && collapsed.value,
  set: val => (collapsed.value = val)
})
</script>

<style lang="scss">
// ========== 全局样式（非 scoped）==========
// Naive UI 布局组件样式覆盖

.layout-with-gap {
  // 浅色主题背景
  background-color: #f0f2f5;
  transition: background-color 0.3s var(--bezier, ease);
  
  &.n-layout {
    display: flex;
    flex-direction: row;
  }

  .n-layout {
    &.n-layout--static-positioned {
      background-color: transparent;
      height: 100%;
      overflow: hidden;
    }
  }

  .n-layout-sider {
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .n-layout-header {
    flex-shrink: 0;
  }

  .n-layout-content {
    flex: 1;
    overflow: hidden; // 改为 hidden，由内部的 .layout-content 处理滚动
    min-height: 0;
  }
}

// 暗色主题下的 layout-with-gap 背景
// 使用更深的背景色形成对比，让内容区域的卡片更突出
.dark-theme .layout-with-gap {
  background-color: #101014; // 更深的背景色，与内容区域形成色差
}

// 移动端侧边栏抽屉
.layout-side-drawer {
  background-color: rgb(0, 20, 40); // 浅色主题下的深色背景
  z-index: var(--z-index-drawer, 2030);
  transition: background-color 0.3s var(--bezier, ease);

  .layout-sider {
    height: 100%;
    box-shadow: 2px 0 8px 0 rgb(29 35 41 / 5%);
    position: relative;
    z-index: var(--z-index-sidebar, 1005);
    transition: all 0.2s ease-in-out;
  }
}

// 暗色主题下的移动端侧边栏
.dark-theme .layout-side-drawer {
  background-color: rgba(0, 0, 0, 0.6);
}
</style>

<style lang="scss" scoped>
// ========== 布局容器 ==========

.app-layout-wrapper {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

// 背景皮肤层
.layout-background-skin {
  position: fixed;
  inset: 0;
  z-index: var(--z-index-base, 0);
  pointer-events: none;
}

// ========== 主布局 ==========

.layout {
  display: flex;
  flex-direction: row;
  height: 100vh;
  overflow: hidden;

  // 侧边栏
  .layout-sider {
    height: 100%;
    margin-right: 10px;
    overflow: hidden;
    box-shadow: 2px 0 8px 0 rgb(29 35 41 / 5%);
    position: relative;
    z-index: var(--z-index-sidebar, 1005);
    transition: all 0.2s ease-in-out;
  }

  // 内容包装器
  .layout-content-wrapper {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 100%;
    box-sizing: border-box;
  }

  // 内容区
  .layout-content {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  // 固定头部的 z-index
  .n-layout-header.n-layout-header--absolute-positioned {
    z-index: var(--z-index-header, 1010);
  }
}

// ========== 头部 ==========

.layout-header-with-tabs {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: auto !important;
  padding: 0 !important;
  display: flex;
  flex-direction: column;
  overflow: visible;
  z-index: var(--z-index-header);
}

// ========== 内容主体 ==========

.layout-content-main {
  margin: 0;

  // 固定 header 且有 tabs
  &.layout-content-main-fix.with-tabs {
    padding-top: var(--pro-layout-header-height);
  }

  // 固定 header 但没有 tabs
  &.layout-content-main-fix:not(.with-tabs) {
    padding-top: 56px;
  }

  // 非固定 header 或无 tabs
  &:not(.layout-content-main-fix),
  &.fluid-header {
    padding-top: 0;
  }
}

// 主视图容器
.main-view {
  width: 100%;

  &.mt-3 {
    margin-top: 12px;
  }

  // 固定模式或无标签时的样式
  &.main-view-fix,
  &.noMultiTabs {
    padding-top: 0;
  }
}

// ========== 透明度控制 ==========

.header-opacity .n-layout-header,
.sidebar-opacity .layout-sider,
.container-opacity .layout-content {
  background-color: rgba(255, 255, 255, 0.8) !important;
  backdrop-filter: blur(10px);
}

// 暗色主题下的透明度
.dark-theme.header-opacity .n-layout-header,
.dark-theme.sidebar-opacity .layout-sider,
.dark-theme.container-opacity .layout-content {
  background-color: rgba(24, 24, 28, 0.8) !important;
}

// 暗色主题下的 tabs 背景 - 与 header 保持一致
.dark-theme .app-tabs {
  background: transparent !important;
}

// 暗色主题下的标签 hover 和选中状态
.dark-theme .app-tabs :deep(.google-tag .tag-item:hover) {
  background-color: var(--n-hover-color, rgba(255, 255, 255, 0.08)) !important;
}

.dark-theme .app-tabs :deep(.google-tag .tag-selected) {
  background-color: var(--n-item-color-active, rgba(53, 140, 241, 0.2)) !important;
}

.dark-theme .app-tabs :deep(.google-tag .tag-selected:hover) {
  background-color: var(--n-item-color-active, rgba(53, 140, 241, 0.2)) !important;
}

// ========== Vue Transition 动画 ==========

// 淡入淡出
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s var(--bezier, ease);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

// 从左侧滑入
.slide-fade-left-enter-active {
  transition: all 0.3s var(--bezier, ease);
}
.slide-fade-left-leave-active {
  transition: all 0.2s var(--bezier, ease);
}
.slide-fade-left-enter-from,
.slide-fade-left-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}

// 淡入淡出 + 轻微位移（用于顶部菜单/面包屑切换）
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.25s var(--bezier, ease);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
