<template>
  <n-card :bordered="false">
    <div class="result-box">
      <n-result status="error" title="操作失败" description="这是一条失败提示示例。">
        <template #footer>
          <div class="footer">
            <n-space>
              <n-button type="info" @click="goHome">回到首页</n-button>
              <n-button>查看详情</n-button>
            </n-space>
          </div>
        </template>
      </n-result>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
function goHome() { router.push('/') }
</script>

<style scoped>
.result-box { width: 72%; margin: 0 auto; text-align: center; padding-top: 5px; }
.footer { display: flex; justify-content: center; margin-bottom: 12px; }
</style>


