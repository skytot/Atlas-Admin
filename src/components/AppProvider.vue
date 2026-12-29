<template>
  <n-config-provider class="app-provider" :theme="theme" :theme-overrides="themeOverrides">
    <n-loading-bar-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <n-message-provider>
            <slot />
          </n-message-provider>
        </n-notification-provider>
      </n-dialog-provider>
    </n-loading-bar-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { darkTheme, type GlobalTheme, type GlobalThemeOverrides } from 'naive-ui'
import { useDesignSettingStore } from '@/store/modules/designSetting'

const designStore = useDesignSettingStore()

const theme = computed<GlobalTheme | null>(() => (designStore.darkTheme ? darkTheme : null))
const themeOverrides = computed<GlobalThemeOverrides>(() => ({
  common: {
    primaryColor: designStore.appTheme,
  },
  LoadingBar: {
    colorLoading: designStore.appTheme,
  },
  Tabs: {
    tabTextColorActive: designStore.appTheme,
    tabTextColorHover: designStore.appTheme,
  },
}))
</script>

<style scoped>
.app-provider {
  height: 100%;
  width: 100%;
}

/* 确保所有嵌套的提供者组件也占据全高 */
.app-provider :deep(.n-config-provider),
.app-provider :deep(.n-loading-bar-provider),
.app-provider :deep(.n-dialog-provider),
.app-provider :deep(.n-notification-provider),
.app-provider :deep(.n-message-provider) {
  height: 100%;
  width: 100%;
}
</style>


