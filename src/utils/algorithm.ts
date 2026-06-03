/* ============================================
 * 言值 · SM-2 简化版间隔重复算法
 * ============================================ */

import type { UserWordState, ReviewResult, WordLearningStatus } from '@/types/word'

export const SM2 = {
  BASE_INTERVAL: 1,
  MIN_INTERVAL: 0.25,
  MAX_INTERVAL: 30,
  FAMILIARITY_INCREMENT: 10,
  FAMILIARITY_DECREMENT: 15,
  FAMILIARITY_MAX: 100,
  FAMILIARITY_MIN: 0,
  CONSECUTIVE_CORRECT_MAX: 10,
  MASTERY_THRESHOLD: 90,
  LEARNING_THRESHOLD: 60,
  OVERDUE_MILD_PENALTY: 0.8,
  OVERDUE_SEVERE_PENALTY: 0.5,
} as const

/** 创建初始学习状态 */
export function createInitialState(wordId: string): UserWordState {
  const now = Date.now()
  return {
    wordId,
    familiarity: 0,
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
    totalReviews: 0,
    lastReviewDate: 0,
    nextReviewDate: now,
    currentInterval: 0.25,
    status: 'new',
    mistakes: [],
  }
}

/** 计算下一复习间隔（天） */
export function calculateNextInterval(
  familiarity: number,
  consecutiveCorrect: number
): number {
  const fam = Math.max(SM2.FAMILIARITY_MIN, Math.min(SM2.FAMILIARITY_MAX, familiarity))
  const cc = Math.min(SM2.CONSECUTIVE_CORRECT_MAX, consecutiveCorrect)
  const raw = SM2.BASE_INTERVAL * (fam / 100) * Math.pow(2, cc)
  return Math.max(SM2.MIN_INTERVAL, Math.min(SM2.MAX_INTERVAL, raw))
}

/** 根据复习结果更新单词状态 */
export function updateWordState(state: UserWordState, result: ReviewResult): UserWordState {
  const now = result.reviewedAt
  let { familiarity, consecutiveCorrect } = state
  let consecutiveWrong = state.consecutiveWrong
  let mistakes = state.mistakes

  if (result.recognized) {
    familiarity = Math.min(SM2.FAMILIARITY_MAX, familiarity + SM2.FAMILIARITY_INCREMENT)
    consecutiveCorrect = Math.min(SM2.CONSECUTIVE_CORRECT_MAX, consecutiveCorrect + 1)
    consecutiveWrong = 0
  } else {
    familiarity = Math.max(SM2.FAMILIARITY_MIN, familiarity - SM2.FAMILIARITY_DECREMENT)
    consecutiveCorrect = 0
    consecutiveWrong++
    mistakes = [...state.mistakes, {
      date: now,
      userAnswer: '不认识',
      correctAnswer: '应复习',
    }]
  }

  const nextInterval = calculateNextInterval(familiarity, consecutiveCorrect)
  const status = determineStatus(familiarity, consecutiveCorrect)

  return {
    ...state,
    familiarity,
    consecutiveCorrect,
    consecutiveWrong,
    mistakes,
    totalReviews: state.totalReviews + 1,
    lastReviewDate: now,
    nextReviewDate: now + nextInterval * 86400000,
    currentInterval: nextInterval,
    status,
  }
}

/** 确定学习状态 */
function determineStatus(familiarity: number, consecutiveCorrect: number): WordLearningStatus {
  if (familiarity >= SM2.MASTERY_THRESHOLD && consecutiveCorrect >= 3) return 'mastered'
  if (familiarity < SM2.LEARNING_THRESHOLD) return 'learning'
  return 'reviewing'
}

/** 逾期复习惩罚 */
export function applyOverduePenalty(state: UserWordState, now: number): UserWordState {
  if (state.nextReviewDate >= now) return state
  const overdueDays = (now - state.nextReviewDate) / 86400000

  if (overdueDays <= 3) return state

  if (overdueDays <= 7) {
    return {
      ...state,
      currentInterval: Math.max(SM2.MIN_INTERVAL, state.currentInterval * SM2.OVERDUE_MILD_PENALTY),
    }
  }

  if (overdueDays <= 14) {
    return {
      ...state,
      currentInterval: Math.max(SM2.MIN_INTERVAL, state.currentInterval * SM2.OVERDUE_SEVERE_PENALTY),
    }
  }

  // 严重逾期：降级到 learning 状态
  return {
    ...state,
    status: 'learning',
    familiarity: Math.max(SM2.FAMILIARITY_MIN, state.familiarity - 30),
    currentInterval: SM2.MIN_INTERVAL,
    nextReviewDate: now + SM2.MIN_INTERVAL * 86400000,
  }
}

/** 计算今日需要复习的单词ID列表 */
export function getDueWords(states: Map<string, UserWordState>): string[] {
  const now = Date.now()
  const due: { wordId: string; priority: number }[] = []

  for (const [wordId, state] of states) {
    if (state.nextReviewDate <= now) {
      const overdueDays = Math.max(0, (now - state.nextReviewDate) / 86400000)
      const priority = overdueDays * 10 + (100 - state.familiarity)
      due.push({ wordId, priority })
    }
  }

  return due.sort((a, b) => b.priority - a.priority).map(d => d.wordId)
}

/** 获取学习建议（今天该学多少新词） */
export function getStudySuggestion(
  dailyGoal: number,
  newWordsLearnedToday: number,
  dueCount: number
): { newWords: number; reviewWords: number } {
  return {
    newWords: Math.max(0, dailyGoal - newWordsLearnedToday),
    reviewWords: dueCount,
  }
}