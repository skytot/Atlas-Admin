import { defineStore } from 'pinia'

export interface ThemeState {
  isDark: boolean
  primaryColor: string
}

export const useThemeStore = defineStore('theme', {
  state: (): ThemeState => ({
    isDark: false,
    primaryColor: '#2d8cf0',
  }),
  actions: {
    toggleDark(next?: boolean): void {
      this.isDark = typeof next === 'boolean' ? next : !this.isDark
    },
    setPrimary(color: string): void {
      this.primaryColor = color
    },
  },
})


