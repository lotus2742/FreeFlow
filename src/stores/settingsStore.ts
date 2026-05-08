import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Settings } from '../types'

export const defaultSettings: Settings = {
  userName: '自由职业者',
  techStack: ['React', 'TypeScript', 'Node.js'],
  dailyRate: 1200,
  hourlyRate: 200,
  defaultMilestones: [
    { name: '定金', percentage: 30 },
    { name: '中期款', percentage: 40 },
    { name: '尾款', percentage: 30 },
  ],
}

interface SettingsState extends Settings {
  patch: (p: Partial<Settings>) => void
  replace: (s: Settings) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      patch: (p) => set((s) => ({ ...s, ...p })),
      replace: (next) =>
        set({
          userName: next.userName,
          techStack: next.techStack,
          dailyRate: next.dailyRate,
          hourlyRate: next.hourlyRate,
          defaultMilestones: next.defaultMilestones,
        }),
    }),
    {
      name: 'freeflow-settings',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        userName: s.userName,
        techStack: s.techStack,
        dailyRate: s.dailyRate,
        hourlyRate: s.hourlyRate,
        defaultMilestones: s.defaultMilestones,
      }),
    },
  ),
)
