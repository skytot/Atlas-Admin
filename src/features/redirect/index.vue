<script lang="ts" setup>
import { onBeforeMount } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

onBeforeMount(() => {
  const { params } = route
  const pathParam = (params as any).path
  const target = '/' + (Array.isArray(pathParam) ? pathParam.join('/') : pathParam)
  // 只使用 path，移除 query 参数（包括时间戳），避免影响 keep-alive 缓存
  router.replace({ path: target })
})
</script>

<template>
  <div />
  
</template>


