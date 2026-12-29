<template>
  <router-view v-slot="{ Component, route }">
    <transition :name="transitionName" mode="out-in">
      <keep-alive :include="includeNames">
        <component :is="Component" :key="route.path" />
      </keep-alive>
    </transition>
  </router-view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTabsStore } from '@/core/store/modules/tabs'
import { useProjectSetting } from '@/hooks/setting/useProjectSetting'

const tabsStore = useTabsStore()
const { getPageAnimation } = useProjectSetting()

/**
 * Keep-alive 组件名称列表
 * 优化：先过滤再映射，减少迭代次数
 */
const includeNames = computed(() => {
  if (!tabsStore.refreshName) {
    // 直接返回需要缓存的标签名称
    return tabsStore.visited.filter(t => t.keepAlive && t.name).map(t => t.name as string)
  }
  // 排除需要刷新的标签
  return tabsStore.visited
    .filter(t => t.keepAlive && t.name && t.name !== tabsStore.refreshName)
    .map(t => t.name as string)
})

const transitionName = computed(() => {
  return getPageAnimation.value || 'fade-transform'
})
</script>

<style scoped>
/* ========== 页面切换动画 ========== */

/* 淡入淡出 + 位移（默认动画） */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.25s var(--bezier, ease);
}
.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

/* 纯淡入淡出 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s var(--bezier, ease);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 从下方滑入（与 AdminLayout 中的 fade-slide 不同方向）*/
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s var(--bezier, ease);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* 缩放效果 */
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.25s var(--bezier, ease);
}
.fade-scale-enter-from {
  opacity: 0;
  transform: scale(0.95);
}
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(1.05);
}
</style>
