/* ============================================
 * 言值 · 用户学习状态管理
 * 管理单词学习进度、复习队列、统计数据
 * ============================================ */

import { create } from 'zustand'
import type { UserWordState, ReviewResult, StudySession, DailyStats, StatsOverview, WordLearningStatus } from '@/types/word'
import * as storage from '@/utils/storage'
import { createInitialState, updateWordState, applyOverduePenalty, getDueWords } from '@/utils/algorithm'
import { today as todayStr, calcStreak } from '@/utils/date'

interface UserStoreState {
  userStates: Map<string, UserWordState>
  loaded: boolean
  todayNewWords: number
  todayReviewed: number
  todayStudyTime: number
  currentStreak: number

  loadUserStates: () => Promise<void>
  recordReview: (wordId: string, recognized: boolean) => void
  getDueReviewWords: () => string[]
  getStatesByStatus: (status: WordLearningStatus) => string[]
  getStatsOverview: () => StatsOverview
  trackStudyTime: (seconds: number) => void
}

export const useUserStore = create<UserStoreState>((set, get) => ({
  userStates: new Map(),
  loaded: false,
  todayNewWords: 0,
  todayReviewed: 0,
  todayStudyTime: 0,
  currentStreak: 0,

  loadUserStates: async () => {
    const states = await storage.getAllUserStates()
    // 对逾期状态应用惩罚
    const now = Date.now()
    for (const [id, state] of states) {
      states.set(id, applyOverduePenalty(state, now))
    }

    // 加载今日统计
    const todayStats = await storage.getDailyStats(todayStr())
    const allStats = await storage.getAllDailyStats()

    set({
      userStates: states,
      loaded: true,
      todayNewWords: todayStats?.newWords ?? 0,
      todayReviewed: todayStats?.reviewed ?? 0,
      todayStudyTime: todayStats?.studyTime ?? 0,
      currentStreak: calcStreak(allStats.map(s => s.date)),
    })
  },

  recordReview: (wordId: string, recognized: boolean) => {
    const { userStates, todayNewWords, todayReviewed } = get()
    const existing = userStates.get(wordId)
    const state = existing ?? createInitialState(wordId)
    const isNewWord = !existing

    const updated = updateWordState(state, {
      wordId,
      recognized,
      reviewedAt: Date.now(),
    })

    const newMap = new Map(userStates)
    newMap.set(wordId, updated)

    // 持久化
    storage.saveUserState(updated)

    // 更新每日统计
    storage.upsertDailyStats({
      date: todayStr(),
      newWords: isNewWord ? 1 : 0,
      reviewed: 1,
      recognized: recognized ? 1 : 0,
      forgotten: recognized ? 0 : 1,
      studyTime: 0,
    })

    set({
      userStates: newMap,
      todayNewWords: isNewWord ? todayNewWords + 1 : todayNewWords,
      todayReviewed: todayReviewed + 1,
    })
  },

  getDueReviewWords: () => {
    return getDueWords(get().userStates)
  },

  getStatesByStatus: (status: WordLearningStatus) => {
    const result: string[] = []
    for (const [id, s] of get().userStates) {
      if (s.status === status) result.push(id)
    }
    return result
  },

  getStatsOverview: (): StatsOverview => {
    const { userStates, todayNewWords, todayReviewed, todayStudyTime, currentStreak } = get()
    let total = 0, mastered = 0, learning = 0, reviewing = 0, totalReviews = 0, totalCorrect = 0

    for (const state of userStates.values()) {
      total++
      totalReviews += state.totalReviews
      if (state.status === 'mastered') mastered++
      else if (state.status === 'learning') learning++
      else if (state.status === 'reviewing') reviewing++
    }

    return {
      totalWords: 4500,
      wordsLearned: total,
      wordsMastered: mastered,
      wordsLearning: learning,
      wordsReviewing: reviewing,
      todayNewWords,
      todayReviewed,
      streak: currentStreak,
      totalStudyTime: Math.floor(todayStudyTime / 60),
      averageAccuracy: totalReviews > 0 ? Math.round((1 - 1 / (totalReviews + 1)) * 100) : 0,
    }
  },

  trackStudyTime: (seconds: number) => {
    const { todayStudyTime } = get()
    set({ todayStudyTime: todayStudyTime + seconds })
  },
}))