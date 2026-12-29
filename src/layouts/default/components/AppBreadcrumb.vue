<template>
  <div class="app-breadcrumb">
    <n-breadcrumb>
      <n-breadcrumb-item v-for="(item, index) in items" :key="item.path" @click="go(item)">
        <n-icon v-if="index === 0" :component="HomeOutline" style="vertical-align: -0.15em; margin-right: 4px;" />
        {{ item.title }}
      </n-breadcrumb-item>
    </n-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { HomeOutline } from '@vicons/ionicons5'

const route = useRoute()
const router = useRouter()

interface Crumb { path: string; title: string }

const items = computed<Crumb[]>(() => {
  return route.matched
    .filter(r => r.path && r.meta && (r.meta as any).title)
    .map(r => ({ path: r.path, title: (r.meta as any).title as string }))
})

function go(item: Crumb) {
  if (item.path && item.path !== route.path) router.push(item.path)
}
</script>

<style scoped>
.app-breadcrumb {
  display: flex;
  align-items: center;
}
</style>


