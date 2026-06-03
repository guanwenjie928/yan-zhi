/* ============================================
 * 言值 · 今日首页
 * 展示学习进度、快速开始、连续天数
 * ============================================ */

import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import ProgressRing from '@/components/common/ProgressRing'
import Button from '@/components/common/Button'
import { useWordStore } from '@/stores/wordStore'
import { useUserStore } from '@/stores/userStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useStudySessionStore } from '@/stores/studySessionStore'
import { shuffle } from '@/utils/shuffle'

export default function TodayPage() {
  const navigate = useNavigate()
  const wordStore = useWordStore()
  const userStore = useUserStore()
  const settings = useSettingsStore()
  const session = useStudySessionStore()

  const stats = useMemo(() => userStore.getStatsOverview(), [
    userStore.userStates,
    userStore.todayNewWords,
    userStore.todayReviewed,
    userStore.currentStreak,
  ])

  // 加载词库
  useEffect(() => {
    if (!wordStore.loaded && !wordStore.loading) {
      wordStore.loadWords()
    }
  }, [])

  const handleStartStudy = () => {
    const learnedIds = new Set(userStore.userStates.keys())
    const newWords = wordStore.getRandomNewWords(settings.dailyGoal, learnedIds)
    const dueIds = userStore.getDueReviewWords().slice(0, settings.reviewCount)

    // 混合：新词 + 复习，然后打乱
    const allIds = [...newWords.map(w => w.id), ...dueIds]
    session.startSession(shuffle(allIds), newWords.length, dueIds.length)
    navigate('/study')
  }

  const handleGoReview = () => {
    navigate('/review')
  }

  const dueCount = userStore.getDueReviewWords().length

  return (
    <motion.div
      className="flex flex-col items-center gap-6 px-4 pt-6 pb-24 max-w-lg mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* 问候语 */}
      <div className="text-center">
        <h1 className="text-2xl font-display font-bold text-text-primary">
          今日学习
        </h1>
        <p className="text-text-secondary mt-1">
          {stats.streak > 0 ? `🔥 已连续学习 ${stats.streak} 天` : '千里之行，始于足下'}
        </p>
      </div>

      {/* 环形进度 */}
      <ProgressRing
        progress={stats.totalWords > 0 ? Math.round((stats.wordsLearned / stats.totalWords) * 100) : 0}
        size={160}
        strokeWidth={10}
        label={`${stats.wordsLearned}`}
        sublabel={`/ ${stats.totalWords}`}
      />

      {/* 统计卡片行 */}
      <div className="grid grid-cols-3 gap-3 w-full">
        {[
          { label: '今日新词', value: stats.todayNewWords, color: 'text-primary' },
          { label: '今日复习', value: stats.todayReviewed, color: 'text-accent' },
          { label: '已掌握', value: stats.wordsMastered, color: 'text-success' },
        ].map(item => (
          <div
            key={item.label}
            className="glass rounded-xl p-4 text-center"
          >
            <div className={`text-2xl font-bold font-display ${item.color}`}>
              {item.value}
            </div>
            <div className="text-xs text-text-tertiary mt-1">{item.label}</div>
          </div>
        ))}
      </div>

      {/* 操作按钮 */}
      <div className="w-full space-y-3 mt-2">
        <Button size="lg" className="w-full" onClick={handleStartStudy}>
          开始学习 {settings.dailyGoal} 个新词
        </Button>

        {dueCount > 0 && (
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={handleGoReview}
          >
            复习待办 · {dueCount} 个单词
          </Button>
        )}
      </div>

      {/* 提示 */}
      {!wordStore.loaded && (
        <p className="text-xs text-text-muted animate-pulse">正在加载词库...</p>
      )}
      {wordStore.error && (
        <p className="text-xs text-error">词库加载失败: {wordStore.error}</p>
      )}
    </motion.div>
  )
}