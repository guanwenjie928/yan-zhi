/* ============================================
 * 言值 · 个人页面（统计仪表盘）
 * ============================================ */

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import ProgressRing from '@/components/common/ProgressRing'
import { useUserStore } from '@/stores/userStore'

export default function ProfilePage() {
  const userStore = useUserStore()
  const stats = useMemo(() => userStore.getStatsOverview(), [
    userStore.userStates,
    userStore.todayNewWords,
    userStore.todayReviewed,
    userStore.currentStreak,
  ])

  const accuracy = stats.averageAccuracy || 0

  return (
    <motion.div
      className="flex flex-col items-center gap-6 px-4 pt-6 pb-24 max-w-lg mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* 标题 */}
      <div className="text-center">
        <h1 className="text-2xl font-display font-bold text-text-primary">学习统计</h1>
        <p className="text-text-secondary mt-1">每一次努力都算数</p>
      </div>

      {/* 正确率环形图 */}
      <ProgressRing
        progress={accuracy}
        size={160}
        strokeWidth={10}
        label={`${accuracy}%`}
        sublabel="正确率"
        color="var(--color-success)"
      />

      {/* 数据网格 */}
      <div className="grid grid-cols-2 gap-3 w-full">
        {[
          { label: '已学单词', value: stats.wordsLearned },
          { label: '已掌握', value: stats.wordsMastered },
          { label: '学习中', value: stats.wordsLearning },
          { label: '待复习', value: stats.wordsReviewing },
          { label: '今日新词', value: stats.todayNewWords },
          { label: '今日复习', value: stats.todayReviewed },
          { label: '连续天数', value: `${stats.streak} 天` },
          { label: '学习时长', value: `${stats.totalStudyTime} 分钟` },
        ].map(item => (
          <div key={item.label} className="glass rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-text-primary font-display">
              {item.value}
            </div>
            <div className="text-xs text-text-tertiary mt-1">{item.label}</div>
          </div>
        ))}
      </div>

      {/* 掌握进度条 */}
      <div className="w-full space-y-4">
        <h3 className="text-sm font-semibold text-text-secondary">学习进度</h3>
        {[
          { label: '已掌握', value: stats.wordsMastered, total: stats.totalWords, color: 'bg-success' },
          { label: '学习中', value: stats.wordsLearning + stats.wordsReviewing, total: stats.totalWords, color: 'bg-warm' },
          { label: '未学习', value: stats.totalWords - stats.wordsLearned, total: stats.totalWords, color: 'bg-surface-pressed' },
        ].map(item => {
          const pct = item.total > 0 ? Math.round((item.value / item.total) * 100) : 0
          return (
            <div key={item.label} className="flex items-center gap-3">
              <span className="text-sm text-text-secondary w-16 flex-shrink-0">{item.label}</span>
              <div className="flex-1 h-3 rounded-full bg-surface-pressed overflow-hidden">
                <div
                  className={`h-full rounded-full ${item.color} transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-text-primary w-10 text-right">
                {pct}%
              </span>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}