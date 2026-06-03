/* ============================================
 * 言值 · 词库状态管理 (Zustand)
 * 负责词库加载、分片、索引
 * ============================================ */

import { create } from 'zustand'
import type { WordEntry } from '@/types/word'

interface WordStoreState {
  words: WordEntry[]
  wordsMap: Map<string, WordEntry>
  loaded: boolean
  loading: boolean
  error: string | null

  loadWords: () => Promise<void>
  getWord: (id: string) => WordEntry | undefined
  getWordsByIds: (ids: string[]) => WordEntry[]
  searchWords: (query: string) => WordEntry[]
  getRandomNewWords: (count: number, excludeIds: Set<string>) => WordEntry[]
}

export const useWordStore = create<WordStoreState>((set, get) => ({
  words: [],
  wordsMap: new Map(),
  loaded: false,
  loading: false,
  error: null,

  loadWords: async () => {
    const { loaded, loading } = get()
    if (loaded || loading) return

    set({ loading: true, error: null })
    try {
      // 从 public 目录加载词库
      const response = await fetch('/cet4-words.json')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const words: WordEntry[] = await response.json()

      const wordsMap = new Map<string, WordEntry>()
      for (const w of words) {
        wordsMap.set(w.id, w)
      }

      set({ words, wordsMap, loaded: true, loading: false })
    } catch (err) {
      set({ error: (err as Error).message, loading: false })
    }
  },

  getWord: (id: string) => {
    return get().wordsMap.get(id)
  },

  getWordsByIds: (ids: string[]) => {
    const { wordsMap } = get()
    return ids.map(id => wordsMap.get(id)).filter(Boolean) as WordEntry[]
  },

  searchWords: (query: string) => {
    const { words } = get()
    const q = query.toLowerCase().trim()
    if (!q) return []
    return words.filter(w =>
      w.word.toLowerCase().includes(q) ||
      w.meaning.includes(q)
    ).slice(0, 50)
  },

  getRandomNewWords: (count: number, excludeIds: Set<string>) => {
    const { words } = get()
    const available = words.filter(w => !excludeIds.has(w.id))
    // Fisher-Yates shuffle
    const result = [...available]
    for (let i = result.length - 1; i > 0 && result.length - i <= count; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]]
    }
    return result.slice(-Math.min(count, result.length))
  },
}))