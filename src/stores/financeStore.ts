import { create } from 'zustand'

/** 财务页面临时筛选状态（PRD 目录中的 financeStore） */
interface FinanceState {
  /** 0-11，配合当年 */
  highlightMonth: number | null
  setHighlightMonth: (m: number | null) => void
}

export const useFinanceStore = create<FinanceState>((set) => ({
  highlightMonth: null,
  setHighlightMonth: (m) => set({ highlightMonth: m }),
}))
