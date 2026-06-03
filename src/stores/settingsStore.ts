/* ============================================
 * 言值 · 设置状态管理
 * ============================================ */

import { create } from 'zustand'
import type { UserSettings, DisguiseTheme } from '@/types/word'
import { getSettings, saveSettings, getDefaultSettings } from '@/utils/storage'

interface SettingsStoreState extends UserSettings {
  loaded: boolean
  load: () => Promise<void>
  update: (partial: Partial<UserSettings>) => Promise<void>
  toggleTheme: () => Promise<void>
  setDisguiseTheme: (theme: DisguiseTheme) => Promise<void>
}

export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  ...getDefaultSettings(),
  loaded: false,

  load: async () => {
    const settings = await getSettings()
    set({ ...settings, loaded: true })
  },

  update: async (partial: Partial<UserSettings>) => {
    const current = get()
    const updated: UserSettings = {
      theme: current.theme,
      dailyGoal: current.dailyGoal,
      reviewCount: current.reviewCount,
      ttsSpeed: current.ttsSpeed,
      ttsVoice: current.ttsVoice,
      disguiseTheme: current.disguiseTheme,
      bossKeyEnabled: current.bossKeyEnabled,
      bossKeyShortcut: current.bossKeyShortcut,
      autoPlayPronunciation: current.autoPlayPronunciation,
      showPhonetic: current.showPhonetic,
      showDifficulty: current.showDifficulty,
      ...partial,
    }
    await saveSettings(updated)
    set(updated)
  },

  toggleTheme: async () => {
    const { theme, update } = get()
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'auto' : 'light'
    await update({ theme: next })
  },

  setDisguiseTheme: async (theme: DisguiseTheme) => {
    await get().update({ disguiseTheme: theme })
  },
}))