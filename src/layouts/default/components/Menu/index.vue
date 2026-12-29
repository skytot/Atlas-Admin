<template>
  <AppMenu :collapsed="collapsed" :location="location" />
  
</template>

<script setup lang="ts">
import AppMenu from '../AppMenu.vue'
defineProps<{ collapsed?: boolean; location?: 'left' | 'header' }>()
</script>


