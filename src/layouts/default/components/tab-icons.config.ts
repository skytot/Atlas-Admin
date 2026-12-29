import {
  HomeOutline,
  StatsChartOutline,
  BriefcaseOutline,
  GridOutline,
  DocumentTextOutline
} from '@vicons/ionicons5'
import type { Component } from 'vue'

/**
 * 标签图标映射配置
 * 用于根据路径匹配对应的图标
 */

// 精确匹配表
export const TAB_ICON_MAP: Record<string, Component> = {
  '/dashboard': HomeOutline,
  '/dashboard/console': HomeOutline,
  '/dashboard/monitor': StatsChartOutline,
  '/dashboard/workplace': BriefcaseOutline,
  '/components': GridOutline,
}

// 模式匹配表（优先级从上到下）
export const TAB_ICON_PATTERNS: Array<{ pattern: RegExp; icon: Component }> = [
  { pattern: /^\/dashboard/, icon: HomeOutline },
  { pattern: /^\/monitor/, icon: StatsChartOutline },
  { pattern: /^\/workplace/, icon: BriefcaseOutline },
  { pattern: /^\/components/, icon: GridOutline },
]

// 默认图标
export const DEFAULT_TAB_ICON = DocumentTextOutline

/**
 * 根据路径获取标签图标
 * 优先精确匹配，其次模式匹配，最后使用默认图标
 */
export function getTabIcon(path: string): Component {
  // 1. 精确匹配
  if (TAB_ICON_MAP[path]) {
    return TAB_ICON_MAP[path]
  }

  // 2. 模式匹配
  const matched = TAB_ICON_PATTERNS.find(({ pattern }) => pattern.test(path))
  if (matched) {
    return matched.icon
  }

  // 3. 默认图标
  return DEFAULT_TAB_ICON
}

