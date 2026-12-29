<template>
  <div class="app-header">
    <n-space align="center" justify="space-between" class="w-100">
      <n-space align="center">
        <n-button quaternary circle @click="$emit('toggle-sider')">
          <template #icon>
            <n-icon :component="MenuOutline" />
          </template>
        </n-button>
        <slot name="left" />
      </n-space>
      <n-space align="center">
        <n-button quaternary circle @click="onToggleDark(!isDark)" :title="isDark ? '切换到亮色模式' : '切换到暗色模式'">
          <template #icon>
            <n-icon :component="isDark ? SunnyOutline : MoonOutline" />
          </template>
        </n-button>
        <n-button quaternary circle @click="openSettings" title="项目设置">
          <template #icon>
            <n-icon :component="SettingsOutline" />
          </template>
        </n-button>
        <UserDropdown @open-settings="openSettings" />
        <slot name="right" />
      </n-space>
    </n-space>
    <ProjectSetting ref="psRef" />
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDesignSettingStore } from '../../../store/modules/designSetting'
import { ref } from 'vue'
import { MenuOutline, SettingsOutline, SunnyOutline, MoonOutline } from '@vicons/ionicons5'
import ProjectSetting from './Header/ProjectSetting.vue'
import UserDropdown from './Header/UserDropdown.vue'

const designStore = useDesignSettingStore()
const { darkTheme: isDark } = storeToRefs(designStore)

function onToggleDark(next: boolean) {
  designStore.setDarkTheme(next)
}

const psRef = ref<InstanceType<typeof ProjectSetting> | null>(null)
function openSettings() { psRef.value?.open() }
</script>

<style scoped>
.app-header { 
  height: 46px; 
  min-height: 46px;
  display: flex; 
  align-items: center; 
  padding: 0 12px; 
  flex-shrink: 0;
}
.w-100 { width: 100%; }
</style>


