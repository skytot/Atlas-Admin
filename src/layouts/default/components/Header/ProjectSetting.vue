<template>
  <n-drawer v-model:show="isDrawer" :width="360" placement="right">
    <n-drawer-content title="项目配置" :native-scrollbar="false">
      <n-divider title-placement="center">主题</n-divider>
      <div class="row">
        <span>暗黑模式</span>
        <n-switch :value="designStore.darkTheme" @update:value="designStore.setDarkTheme($event)" />
      </div>

      <n-divider title-placement="center">主题预设</n-divider>
      <div class="theme-presets">
        <div 
          v-for="preset in themePresets" 
          :key="preset.name"
          class="preset-card"
          :class="{ active: isActivePreset(preset) }"
          @click="applyPreset(preset)"
        >
          <div class="preset-colors">
            <div class="color-dot" :style="{ backgroundColor: preset.primary }"></div>
            <div class="color-dot" :style="{ backgroundColor: preset.secondary }"></div>
          </div>
          <span class="preset-name">{{ preset.name }}</span>
        </div>
      </div>

      <n-divider title-placement="center">系统主题色</n-divider>
      <div class="palette">
        <button
          v-for="c in designStore.appThemeList"
          :key="c"
          class="swatch"
          :style="{ backgroundColor: c, outline: c === designStore.appTheme ? '2px solid #18a058' : 'none' }"
          @click="designStore.appTheme = c"
        />
      </div>

      <n-divider title-placement="center">导航模式/风格</n-divider>
      <div class="row">
        <span>导航模式</span>
        <n-select :value="settingStore.navMode" :options="navModeOptions" style="width: 160px" @update:value="settingStore.setNavMode($event)" />
      </div>
      <div class="row">
        <span>导航风格</span>
        <n-select :value="settingStore.navTheme" :options="navThemeOptions" style="width: 160px" @update:value="settingStore.setNavTheme($event)" />
      </div>

      <n-divider title-placement="center">界面功能</n-divider>
      <div class="row">
        <span>固定顶栏</span>
        <n-switch :value="settingStore.headerSetting.fixed" @update:value="settingStore.setHeaderFixed($event)" />
      </div>
      <div class="row">
        <span>固定多标签</span>
        <n-switch :value="settingStore.multiTabsSetting.fixed" @update:value="settingStore.setMultiTabsFixed($event)" />
      </div>
      <div class="row">
        <span>显示多标签</span>
        <n-switch :value="settingStore.multiTabsSetting.show" @update:value="settingStore.setMultiTabsShow($event)" />
      </div>
      <div class="row">
        <span>显示面包屑</span>
        <n-switch :value="settingStore.crumbsSetting.show" @update:value="settingStore.setCrumbsShow($event)" />
      </div>
      <div class="row">
        <span>侧栏折叠器</span>
        <n-switch :value="settingStore.menuSetting.showTrigger" @update:value="settingStore.setMenuShowTrigger($event)" />
      </div>

      <n-divider title-placement="center">透明度与背景</n-divider>
      <div class="row">
        <span>顶栏透明</span>
        <n-switch :value="settingStore.opacitySetting.headerOpacity" @update:value="settingStore.setOpacitySetting('headerOpacity', $event)" />
      </div>
      <div class="row">
        <span>侧栏透明</span>
        <n-switch :value="settingStore.opacitySetting.sidebarOpacity" @update:value="settingStore.setOpacitySetting('sidebarOpacity', $event)" />
      </div>
      <div class="row">
        <span>容器透明</span>
        <n-switch :value="settingStore.opacitySetting.containerOpacity" @update:value="settingStore.setOpacitySetting('containerOpacity', $event)" />
      </div>
      <div class="row">
        <span>背景皮肤</span>
        <n-switch :value="settingStore.backgroundSkin.enabled" @update:value="settingStore.setBackgroundSkin({ enabled: $event })" />
      </div>
      <div class="row" v-if="settingStore.backgroundSkin.enabled">
        <n-input 
          v-model:value="backgroundImageUrl" 
          placeholder="背景图片URL" 
          @blur="settingStore.setBackgroundSkin({ imageUrl: backgroundImageUrl })"
          size="small"
        />
      </div>

      <n-divider title-placement="center">布局设置</n-divider>
      <div class="row">
        <span>布局间隙</span>
        <n-switch 
          :value="settingStore.layoutSetting.enableGap" 
          @update:value="settingStore.setLayoutSetting('enableGap', $event)" 
        />
      </div>
      <div class="row" v-if="settingStore.layoutSetting.enableGap">
        <span>间隙大小 ({{ settingStore.layoutSetting.gapSize }}px)</span>
        <n-slider 
          :value="settingStore.layoutSetting.gapSize" 
          :min="8" 
          :max="24" 
          :step="4"
          style="width: 120px"
          @update:value="settingStore.setLayoutSetting('gapSize', $event)" 
        />
      </div>
      <div class="row">
        <span>圆角 ({{ settingStore.layoutSetting.borderRadius }}px)</span>
        <n-slider 
          :value="settingStore.layoutSetting.borderRadius" 
          :min="0" 
          :max="16" 
          :step="2"
          style="width: 120px"
          @update:value="settingStore.setLayoutSetting('borderRadius', $event)" 
        />
      </div>
      <div class="row">
        <span>内容宽度</span>
        <n-select 
          :value="settingStore.layoutSetting.contentWidth" 
          :options="contentWidthOptions" 
          style="width: 120px" 
          @update:value="settingStore.setLayoutSetting('contentWidth', $event)" 
        />
      </div>
      <div class="row">
        <span>内边距 ({{ settingStore.layoutSetting.contentPadding }}px)</span>
        <n-slider 
          :value="settingStore.layoutSetting.contentPadding" 
          :min="0" 
          :max="32" 
          :step="4"
          style="width: 120px"
          @update:value="settingStore.setLayoutSetting('contentPadding', $event)" 
        />
      </div>

      <n-divider title-placement="center">动画设置</n-divider>
      <div class="row">
        <span>页面动画</span>
        <n-switch :value="settingStore.isPageAnimate" @update:value="settingStore.setIsPageAnimate($event)" />
      </div>
      <div class="row" v-if="settingStore.isPageAnimate">
        <span>动画类型</span>
        <n-select 
          :value="settingStore.pageAnimateType" 
          :options="animateTypeOptions" 
          style="width: 160px" 
          @update:value="settingStore.setPageAnimateType($event)" 
        />
      </div>
    </n-drawer-content>
  </n-drawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useProjectSettingStore } from '@/store/modules/projectSetting'
import { useDesignSettingStore } from '@/store/modules/designSetting'

const settingStore = useProjectSettingStore()
const designStore = useDesignSettingStore()

const isDrawer = ref(false)
const backgroundImageUrl = ref(settingStore.backgroundSkin.imageUrl || '')

// 主题预设
interface ThemePreset {
  name: string
  primary: string
  secondary: string
  dark: boolean
}

const themePresets: ThemePreset[] = [
  { name: '默认', primary: '#2d8cf0', secondary: '#0960bd', dark: false },
  { name: '经典蓝', primary: '#358cf1', secondary: '#667eea', dark: false },
  { name: '商务黑', primary: '#2c3e50', secondary: '#34495e', dark: true },
  { name: '活力橙', primary: '#ff6b35', secondary: '#f7931e', dark: false },
  { name: '清新绿', primary: '#18a058', secondary: '#52c41a', dark: false },
  { name: '紫罗兰', primary: '#9c27b0', secondary: '#673ab7', dark: false },
  { name: '科技灰', primary: '#5a6c7d', secondary: '#8492a6', dark: true },
]

function isActivePreset(preset: ThemePreset): boolean {
  return designStore.appTheme === preset.primary && 
         designStore.darkTheme === preset.dark
}

function applyPreset(preset: ThemePreset): void {
  designStore.appTheme = preset.primary
  designStore.setDarkTheme(preset.dark)
}

const navModeOptions = [
  { label: '左侧菜单', value: 'vertical' },
  { label: '顶部菜单', value: 'horizontal' },
  { label: '顶部混合', value: 'horizontal-mix' },
]

const navThemeOptions = [
  { label: '暗色侧边栏', value: 'dark' },
  { label: '白色侧边栏', value: 'light' },
  { label: '暗色顶栏', value: 'header-dark' },
]

const contentWidthOptions = [
  { label: '流式', value: 'full' },
  { label: '定宽', value: 'content' },
]

const animateTypeOptions = [
  { label: '滑动淡入', value: 'fade-transform' },
  { label: '淡入淡出', value: 'fade' },
  { label: '下滑淡入', value: 'fade-slide' },
  { label: '缩放淡入', value: 'fade-scale' },
]

function open() { isDrawer.value = true }
defineExpose({ open })
</script>

<style scoped>
.row { 
  display: flex; 
  align-items: center; 
  justify-content: space-between; 
  padding: 8px 0; 
}

.palette { 
  display: flex; 
  flex-wrap: wrap; 
  gap: 8px; 
}

.swatch { 
  width: 20px; 
  height: 20px; 
  border-radius: 2px; 
  cursor: pointer; 
  border: 1px solid #eee;
  transition: all 0.2s ease;
}

.swatch:hover {
  transform: scale(1.2);
}

/* 主题预设样式 */
.theme-presets {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 8px 0;
}

.preset-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border: 2px solid var(--n-border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--n-color);
}

.preset-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.preset-card.active {
  border-color: var(--primary-color, #18a058);
  background: rgba(var(--primary-color-rgb, 24, 160, 88), 0.05);
}

.preset-colors {
  display: flex;
  gap: 6px;
}

.color-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.preset-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--n-text-color);
}

.preset-card.active .preset-name {
  color: var(--primary-color, #18a058);
}
</style>


