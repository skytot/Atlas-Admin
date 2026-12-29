<template>
  <AppHeader @toggle-sider="$emit('update:collapsed', !$props.collapsed)">
    <template #left>
      <slot />
    </template>
  </AppHeader>
</template>

<script setup lang="ts">
import AppHeader from '../AppHeader.vue'
defineProps<{ collapsed?: boolean; inverted?: boolean }>()
defineEmits(['update:collapsed'])
</script>


