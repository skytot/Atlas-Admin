<template>
  <div class="logo" @click="goHome">
    <div class="logo-icon">
      <n-icon size="28" :component="LayersOutline" />
    </div>
    <span class="logo-text" v-if="!collapsed">
      <slot>Vue Admin</slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { LayersOutline } from '@vicons/ionicons5'

defineProps<{ collapsed?: boolean }>()

const router = useRouter()
function goHome() { router.push('/dashboard') }
</script>

<style scoped>
.logo { 
  height: 56px; 
  display: flex; 
  align-items: center; 
  gap: 12px;
  padding: 0 16px; 
  font-weight: 600; 
  cursor: pointer;
  transition: all 0.3s ease;
}

.logo:hover {
  opacity: 0.8;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color, #358cf1);
  transition: transform 0.3s ease;
}

.logo:hover .logo-icon {
  transform: scale(1.1);
}

.logo-text {
  font-size: 18px;
  white-space: nowrap;
  transition: opacity 0.3s ease;
}
</style>


