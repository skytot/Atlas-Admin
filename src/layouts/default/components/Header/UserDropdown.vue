<template>
  <n-dropdown :options="options" @select="onSelect">
    <n-avatar size="small" style="cursor: pointer">
      <n-icon :component="PersonCircleOutline" />
    </n-avatar>
  </n-dropdown>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { NIcon } from 'naive-ui'
import { useRouter } from 'vue-router'
import { PersonOutline, SettingsOutline, LogOutOutline, PersonCircleOutline } from '@vicons/ionicons5'
import { auth } from '@/core/auth'
import { useTabsStore } from '@/core/store/modules/tabs'

const router = useRouter()

function renderIcon(icon: any) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

const options = [
  { label: '个人中心', key: 'profile', icon: renderIcon(PersonOutline) },
  { label: '项目设置', key: 'settings', icon: renderIcon(SettingsOutline) },
  { type: 'divider', key: 'd1' },
  { label: '退出登录', key: 'logout', icon: renderIcon(LogOutOutline) },
]

const emit = defineEmits<{ (e: 'open-settings'): void }>()

function onSelect(key: string) {
  if (key === 'profile') router.push('/dashboard')
  if (key === 'settings') emit('open-settings')
  if (key === 'logout') {
    const tabs = useTabsStore()
    tabs.resetAll()
    auth.logout()
    router.push('/login')
  }
}
</script>


