<template>
  <div class="login-container">
    <!-- 动态渐变背景 -->
    <div class="login-background">
      <div class="gradient-orb orb-1"></div>
      <div class="gradient-orb orb-2"></div>
      <div class="gradient-orb orb-3"></div>
    </div>

    <!-- 登录卡片 -->
    <div class="login-card-wrapper">
      <div class="login-card">
        <!-- Logo -->
        <div class="login-logo">
          <div class="logo-icon">
            <n-icon size="36" :component="LayersOutline" />
          </div>
          <h1 class="logo-title">Vue Admin</h1>
          <p class="logo-subtitle">企业级中后台管理系统</p>
        </div>

        <!-- 登录表单 -->
        <n-form :model="form" :rules="rules" ref="formRef" size="large" @keyup.enter="onSubmit">
          <n-form-item path="username">
            <n-input 
              v-model:value="form.username" 
              placeholder="用户名"
              :input-props="{ autocomplete: 'username' }"
            >
              <template #prefix>
                <n-icon :component="PersonOutline" />
              </template>
            </n-input>
          </n-form-item>
          
          <n-form-item path="password">
            <n-input 
              v-model:value="form.password" 
              type="password" 
              show-password-on="click"
              placeholder="密码"
              :input-props="{ autocomplete: 'current-password' }"
            >
              <template #prefix>
                <n-icon :component="LockClosedOutline" />
              </template>
            </n-input>
          </n-form-item>

          <n-form-item>
            <div class="login-options">
              <n-checkbox v-model:checked="rememberMe">记住密码</n-checkbox>
              <n-button text type="primary">
                <template #icon>
                  <n-icon :component="HelpCircleOutline" />
                </template>
                忘记密码？
              </n-button>
            </div>
          </n-form-item>

          <n-button 
            type="primary" 
            block 
            size="large"
            :loading="loading" 
            @click="onSubmit"
            class="login-button"
          >
            <template #icon>
              <n-icon :component="LogInOutline" />
            </template>
            登录
          </n-button>
        </n-form>

        <!-- 底部信息 -->
        <div class="login-footer">
          <n-text depth="3">还没有账号？</n-text>
          <n-button text type="primary">
            <template #icon>
              <n-icon :component="PersonAddOutline" />
            </template>
            立即注册
          </n-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'
import { 
  PersonOutline, 
  LockClosedOutline, 
  LayersOutline, 
  HelpCircleOutline, 
  PersonAddOutline, 
  LogInOutline 
} from '@vicons/ionicons5'
import { auth } from '@/core/auth'
import { useTabsStore } from '@/core/store/modules/tabs'
import { storage } from '@/core/storage'

interface LoginForm { username: string; password: string }
const form = ref<LoginForm>({ username: '', password: '' })
const rememberMe = ref(false)
const rules = {
  username: { required: true, message: '请输入用户名', trigger: 'blur' },
  password: { required: true, message: '请输入密码', trigger: 'blur' },
}
const formRef = ref()
const loading = ref(false)
const router = useRouter()
const route = useRoute()
const message = useMessage()

// 从本地存储加载记住的凭据
onMounted(() => {
  const remembered = storage.get<LoginForm>('remembered_credentials')
  if (remembered && remembered.username && remembered.password) {
    form.value = remembered
    rememberMe.value = true
  }
})

async function onSubmit() {
  await formRef.value?.validate()
  loading.value = true
  try {
    await auth.login({ username: form.value.username, password: form.value.password })
    
    // 记住密码
    if (rememberMe.value) {
      storage.set('remembered_credentials', form.value)
    } else {
      storage.remove('remembered_credentials')
    }
    
    // 登录成功后重置标签，保持会话干净
    useTabsStore().resetAll()
    message.success('登录成功')
    const redirect = (route.query.redirect as string) || '/dashboard'
    router.replace(redirect)
  } catch (e: any) {
    message.error(e?.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ========== 登录容器 ========== */
.login-container {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ========== 动态渐变背景 ========== */
.login-background {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  z-index: 0;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.6;
  animation: float 20s ease-in-out infinite;
}

.orb-1 {
  width: 500px;
  height: 500px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  top: -10%;
  left: -10%;
  animation-delay: 0s;
}

.orb-2 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  bottom: -10%;
  right: -10%;
  animation-delay: 5s;
}

.orb-3 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: 10s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(30px, -30px) scale(1.1);
  }
  66% {
    transform: translate(-20px, 20px) scale(0.9);
  }
}

/* ========== 登录卡片 ========== */
.login-card-wrapper {
  position: relative;
  z-index: 1;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-card {
  width: 420px;
  padding: 48px 40px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.35);
}

/* ========== Logo 区域 ========== */
.login-logo {
  text-align: center;
  margin-bottom: 20px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  background: linear-gradient(135deg, var(--primary-color, #358cf1) 0%, #667eea 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  animation: rotate3d 3s ease-in-out infinite;
}

.logo-icon :deep(.n-icon) {
  transition: transform 0.3s ease;
}

@keyframes rotate3d {
  0%, 100% {
    transform: rotateY(0deg);
  }
  50% {
    transform: rotateY(180deg);
  }
}

.logo-title {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  background: linear-gradient(135deg, var(--primary-color, #358cf1) 0%, #667eea 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--text-color-3, #999);
}

/* ========== 表单项样式 ========== */
/* 移除表单项默认的反馈容器高度，避免空白间距 */
:deep(.n-form-item) {
  margin-bottom: 16px;
}

:deep(.n-form-item-feedback-wrapper) {
  min-height: 0 !important;
  padding-top: 0 !important;
  margin-top: 0 !important;
}

/* 当有错误信息时才显示反馈区域 */
:deep(.n-form-item-feedback-wrapper:not(:empty)) {
  margin-top: 4px;
  min-height: auto;
}

/* ========== 表单选项 ========== */
.login-options {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* ========== 登录按钮 ========== */
.login-button {
  height: 44px;
  font-size: 16px;
  font-weight: 500;
  margin-top: 8px;
  background: linear-gradient(135deg, var(--primary-color, #358cf1) 0%, #667eea 100%);
  border: none;
  transition: all 0.3s ease;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(53, 140, 241, 0.4);
}

.login-button:active {
  transform: translateY(0);
}

/* ========== 底部信息 ========== */
.login-footer {
  margin-top: 24px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .login-card {
    width: 90%;
    max-width: 380px;
    padding: 36px 24px;
  }

  .logo-title {
    font-size: 24px;
  }
  
  .gradient-orb {
    filter: blur(60px);
  }
}
</style>
