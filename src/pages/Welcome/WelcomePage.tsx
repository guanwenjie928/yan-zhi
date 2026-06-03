/* ============================================
 * 言值 · 欢迎/引导页
 * ============================================ */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '@/components/common/Button'
import { useSettingsStore } from '@/stores/settingsStore'
import { useWordStore } from '@/stores/wordStore'
import { useUserStore } from '@/stores/userStore'

const slides = [
  {
    emoji: '🐦',
    title: '欢迎来到言值',
    desc: '我是知雀，一只陪你背单词的小麻雀。\nCET-4 词汇之旅，从现在开始。',
  },
  {
    emoji: '🧠',
    title: '科学记忆',
    desc: 'SM-2 间隔记忆算法\n在你即将遗忘时精准提醒，效率翻倍。',
  },
  {
    emoji: '🕶️',
    title: 'Boss Key 伪装',
    desc: '按 Esc 一键切换 Excel / VSCode 等界面\n地铁上、办公室都能优雅学习。',
  },
  {
    emoji: '📱',
    title: '离线可用',
    desc: 'PWA 技术加持，无需网络也能畅快背词\n地铁通勤路上的最佳伴侣。',
  },
]

export default function WelcomePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const settings = useSettingsStore()
  const wordStore = useWordStore()
  const userStore = useUserStore()

  // 检查是否已完成引导
  useEffect(() => {
    if (settings.loaded && userStore.loaded) {
      // 已经初始化过 → 直接跳转首页
      if (userStore.userStates.size > 0) {
        navigate('/', { replace: true })
      }
    }
  }, [settings.loaded, userStore.loaded])

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep(s => s + 1)
    } else {
      handleFinish()
    }
  }

  const handleFinish = async () => {
    // 确保数据已加载
    if (!wordStore.loaded) await wordStore.loadWords()
    navigate('/', { replace: true })
  }

  const current = slides[step]

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-6 gap-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          className="flex flex-col items-center gap-6 text-center max-w-sm"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3 }}
        >
          <span className="text-7xl">{current.emoji}</span>
          <h1 className="text-3xl font-display font-bold text-text-primary">
            {current.title}
          </h1>
          <p className="text-text-secondary leading-relaxed whitespace-pre-line">
            {current.desc}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* 进度点 */}
      <div className="flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStep(i)}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === step ? 'w-8 bg-primary' : 'w-2 bg-text-muted'
            }`}
            aria-label={`第 ${i + 1} 页`}
          />
        ))}
      </div>

      <div className="w-full max-w-xs space-y-3">
        <Button size="lg" className="w-full" onClick={handleNext}>
          {step < slides.length - 1 ? '继续' : '开始学习'}
        </Button>
        {step < slides.length - 1 && (
          <Button variant="ghost" className="w-full" onClick={handleFinish}>
            跳过引导
          </Button>
        )}
      </div>
    </div>
  )
}