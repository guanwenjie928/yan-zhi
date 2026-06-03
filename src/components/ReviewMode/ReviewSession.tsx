/* ============================================
 * 言值 · 复习会话组件
 * ============================================ */

import { useCallback, useEffect, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import WordCard from '@/components/WordCard/WordCard'
import StudyProgress from '@/components/Progress/StudyProgress'
import Button from '@/components/common/Button'
import { useWordStore } from '@/stores/wordStore'
import { useUserStore } from '@/stores/userStore'
import { useTTS } from '@/hooks/useTTS'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useState } from 'react'

interface ReviewSessionProps {
  onComplete: () => void
}

export default function ReviewSession({ onComplete }: ReviewSessionProps) {
  const wordStore = useWordStore()
  const userStore = useUserStore()
  const { speak } = useTTS()

  const [queue, setQueue] = useState<string[]>(() => userStore.getDueReviewWords())
  const [index, setIndex] = useState(0)
  const [recognized, setRecognized] = useState(0)
  const [forgotten, setForgotten] = useState(0)
  const [completed, setCompleted] = useState(false)

  const currentWordId = queue[index]
  const currentWord = currentWordId ? wordStore.getWord(currentWordId) : undefined
  const total = queue.length

  // 发音
  useEffect(() => {
    if (currentWord) speak(currentWord.word)
  }, [currentWordId])

  const advance = useCallback(() => {
    if (index + 1 >= total) {
      setCompleted(true)
    } else {
      setIndex(i => i + 1)
    }
  }, [index, total])

  const handleRecognize = useCallback(() => {
    if (!currentWordId) return
    userStore.recordReview(currentWordId, true)
    setRecognized(c => c + 1)
    advance()
  }, [currentWordId, advance])

  const handleForget = useCallback(() => {
    if (!currentWordId) return
    userStore.recordReview(currentWordId, false)
    setForgotten(c => c + 1)
    advance()
  }, [currentWordId, advance])

  const handleSpeak = useCallback(() => {
    if (currentWord) speak(currentWord.word)
  }, [currentWord, speak])

  const shortcuts = useMemo(() => [
    { key: 'ArrowRight', handler: handleRecognize, description: '认识' },
    { key: 'ArrowLeft', handler: handleForget, description: '不认识' },
    { key: ' ', handler: handleSpeak, description: '发音' },
  ], [handleRecognize, handleForget, handleSpeak])

  useKeyboardShortcuts(shortcuts)

  useEffect(() => {
    if (completed) onComplete()
  }, [completed, onComplete])

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-6xl">🎉</div>
        <h2 className="text-xl font-semibold text-text-primary">暂无待复习单词</h2>
        <p className="text-text-secondary">你已经完成了所有复习任务！</p>
        <Button onClick={onComplete}>返回</Button>
      </div>
    )
  }

  if (!currentWord && !completed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full" />
        <p className="text-text-secondary">加载中...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-lg mx-auto px-4 pb-8">
      <StudyProgress
        current={index}
        total={total}
        recognized={recognized}
        forgotten={forgotten}
      />

      <AnimatePresence mode="wait">
        {currentWord && (
          <motion.div
            key={currentWord.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <WordCard
              word={currentWord}
              onSwipeRight={handleRecognize}
              onSwipeLeft={handleForget}
              ttsButton={
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleSpeak() }}
                  className="w-12 h-12 rounded-full bg-primary-light text-primary flex items-center justify-center
                             hover:bg-primary hover:text-white transition-colors duration-200"
                  aria-label="发音"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                </button>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-center gap-4 mt-2">
        <Button variant="danger" size="lg" onClick={handleForget} className="w-32">
          不认识
        </Button>
        <Button variant="primary" size="lg" onClick={handleRecognize} className="w-32">
          认识
        </Button>
      </div>

      <p className="text-center text-xs text-text-muted">
        ← 不认识 | → 认识 | 空格键 发音
      </p>
    </div>
  )
}