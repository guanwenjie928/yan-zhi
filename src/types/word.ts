/* ============================================
 * 言值 · 核心类型定义
 * ============================================ */

/** 单词数据接口 */
export interface WordEntry {
  id: string           // "cet4_0001"
  word: string         // 英文单词
  phonetic: string     // IPA音标
  meaning: string      // 中文释义
  pos: string          // 词性
  difficulty: number   // 1-5
  collins: number      // 0-5 柯林斯星级
  tags: string[]       // 考试标签: gk/cet4/cet6/ky/toefl/ielts/gre/zk
}

/** 学习状态 */
export type WordLearningStatus = 'new' | 'learning' | 'reviewing' | 'mastered'

/** 用户单词状态 */
export interface UserWordState {
  wordId: string
  familiarity: number          // 0-100
  consecutiveCorrect: number   // 连续正确次数
  consecutiveWrong: number     // 连续错误次数
  totalReviews: number         // 总复习次数
  lastReviewDate: number       // 上次复习时间戳
  nextReviewDate: number       // 下次复习时间戳
  currentInterval: number      // 当前间隔(天)
  status: WordLearningStatus
  mistakes: MistakeRecord[]    // 错误记录
}

/** 错误记录 */
export interface MistakeRecord {
  date: number
  userAnswer: string
  correctAnswer: string
}

/** 复习结果 */
export interface ReviewResult {
  wordId: string
  recognized: boolean
  reviewedAt: number
}

/** 学习会话 */
export interface StudySession {
  sessionId: string
  date: string           // YYYY-MM-DD
  wordsStudied: number
  wordsRecognized: number
  wordsForgotten: number
  duration: number       // 秒
  completed: boolean
}

/** 用户设置 */
export interface UserSettings {
  theme: 'light' | 'dark' | 'auto'
  dailyGoal: number           // 每日新词目标 默认20
  reviewCount: number         // 每日复习量 默认50
  ttsSpeed: number            // 语速 0.5-2.0
  ttsVoice: 'en-US' | 'en-GB'
  disguiseTheme: DisguiseTheme
  bossKeyEnabled: boolean
  bossKeyShortcut: string     // 默认 'Escape'
  autoPlayPronunciation: boolean
  showPhonetic: boolean
  showDifficulty: boolean
}

/** Boss Key 伪装主题 */
export type DisguiseTheme = 'excel' | 'word' | 'vscode' | 'wechat' | 'wiki' | 'terminal'

/** 导航路由 */
export type AppRoute = '/' | '/study' | '/review' | '/profile' | '/settings' | '/welcome'

/** 统计概览 */
export interface StatsOverview {
  totalWords: number
  wordsLearned: number
  wordsMastered: number
  wordsLearning: number
  wordsReviewing: number
  todayNewWords: number
  todayReviewed: number
  streak: number             // 连续学习天数
  totalStudyTime: number     // 总学习时长(分钟)
  averageAccuracy: number    // 平均正确率
}

/** 每日统计 */
export interface DailyStats {
  date: string
  newWords: number
  reviewed: number
  recognized: number
  forgotten: number
  studyTime: number
}