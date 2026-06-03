/* ============================================
 * 言值 · 学习会话状态管理
 * ============================================ */

import { create } from 'zustand'
import type { WordEntry } from '@/types/word'
import { generateId } from '@/utils/shuffle'

type SessionPhase = 'idle' | 'studying' | 'reviewing' | 'completed'

interface StudySessionState {
  phase: SessionPhase
  sessionId: string | null
  queue: string[]
  currentIndex: number
  newWordCount: number
  reviewWordCount: number
  recognizedCount: number
  forgottenCount: number
  startTime: number | null
  elapsedSeconds: number

  startSession: (wordIds: string[], newCount: number, reviewCount: number) => void
  advance: () => void
  recordResult: (recognized: boolean) => void
  endSession: () => {
    sessionId: string
    wordsStudied: number
    wordsRecognized: number
    wordsForgotten: number
    duration: number
  } | null
  tick: () => void
}

export const useStudySessionStore = create<StudySessionState>((set, get) => ({
  phase: 'idle',
  sessionId: null,
  queue: [],
  currentIndex: 0,
  newWordCount: 0,
  reviewWordCount: 0,
  recognizedCount: 0,
  forgottenCount: 0,
  startTime: null,
  elapsedSeconds: 0,

  startSession: (wordIds: string[], newCount: number, reviewCount: number) => {
    set({
      phase: 'studying',
      sessionId: generateId(),
      queue: wordIds,
      currentIndex: 0,
      newWordCount: newCount,
      reviewWordCount: reviewCount,
      recognizedCount: 0,
      forgottenCount: 0,
      startTime: Date.now(),
      elapsedSeconds: 0,
    })
  },

  advance: () => {
    const { currentIndex, queue } = get()
    if (currentIndex + 1 >= queue.length) {
      set({ phase: 'completed' })
    } else {
      set({ currentIndex: currentIndex + 1 })
    }
  },

  recordResult: (recognized: boolean) => {
    if (recognized) {
      set(s => ({ recognizedCount: s.recognizedCount + 1 }))
    } else {
      set(s => ({ forgottenCount: s.forgottenCount + 1 }))
    }
  },

  endSession: () => {
    const { sessionId, recognizedCount, forgottenCount, startTime } = get()
    if (!sessionId || !startTime) return null

    const duration = Math.floor((Date.now() - startTime) / 1000)
    const total = recognizedCount + forgottenCount

    set({ phase: 'idle', sessionId: null, queue: [], currentIndex: 0, startTime: null })

    return {
      sessionId,
      wordsStudied: total,
      wordsRecognized: recognizedCount,
      wordsForgotten: forgottenCount,
      duration,
    }
  },

  tick: () => {
    set(s => ({ elapsedSeconds: s.elapsedSeconds + 1 }))
  },
}))