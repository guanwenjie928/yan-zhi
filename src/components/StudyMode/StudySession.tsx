/* ============================================
 * 言值 · 学习会话控制器
 * 组装 WordCard + TTS + 快捷键 + 进度
 * ============================================ */

import { useCallback, useEffect, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import WordCard from '@/components/WordCard/WordCard'
import StudyProgress from '@/components/Progress/StudyProgress'
import Button from '@/components/common/Button'
import { useStudySessionStore } from '@/stores/studySessionStore'
import { useWordStore } from '@/stores/wordStore'
import { useUserStore } from '@/stores/userStore'
import { useTTS } from '@/hooks/useTTS'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

interface StudySessionProps {
  onComplete: () => void
}

export default function StudySession({ onComplete }: StudySessionProps) {
  const session = useStudySessionStore()
  const wordStore = useWordStore()
  const userStore = useUserStore()
  const { speak, stop } = useTTS()

  const currentWordId = session.queue[session.currentIndex]
  const currentWord = wordStore.getWord(currentWordId)
  const total = session.queue.length
  const isComplete = session.phase === 'completed'

  // 发音当前单词
  useEffect(() => {
    if (currentWord) {
      speak(currentWord.word)
    }
  }, [currentWordId])

  const handleRecognize = useCallback(() => {
    if (!currentWordId) return
    userStore.recordReview(currentWordId, true)
    session.recordResult(true)
    session.advance()
  }, [currentWordId])

  const handleForget = useCallback(() => {
    if (!currentWordId) return
    userStore.recordReview(currentWordId, false)
    session.recordResult(false)
    session.advance()
  }, [currentWordId])

  const handleSpeak = useCallback(() => {
    if (currentWord) speak(currentWord.word)
  }, [currentWord, speak])

  // 键盘快捷键
  const shortcuts = useMemo(() => [
    { key: 'ArrowRight', handler: handleRecognize, description: '认识' },
    { key: 'ArrowLeft', handler: handleForget, description: '不认识' },
    { key: ' ', handler: handleSpeak, description: '发音' },
  ], [handleRecognize, handleForget, handleSpeak])

  useKeyboardShortcuts(shortcuts)

  // 会话结束
  useEffect(() => {
    if (isComplete) {
      stop()
      const result = session.endSession()
      if (result) {
        userStore.trackStudyTime(result.duration)
      }
      onComplete()
    }
  }, [isComplete])

  if (!currentWord && !isComplete) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full" />
        <p className="text-text-secondary">加载单词中...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-lg mx-auto px-4 pb-8">
      {/* 进度条 */}
      <StudyProgress
        current={session.currentIndex}
        total={total}
        recognized={session.recognizedCount}
        forgotten={session.forgottenCount}
      />

      {/* 单词卡片 */}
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

      {/* 操作按钮 */}
      <div className="flex items-center justify-center gap-4 mt-2">
        <Button
          variant="danger"
          size="lg"
          onClick={handleForget}
          className="w-32"
        >
          不认识
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={handleRecognize}
          className="w-32"
        >
          认识
        </Button>
      </div>

      {/* 键盘提示 */}
      <p className="text-center text-xs text-text-muted">
        ← 不认识 | → 认识 | 空格键 发音
      </p>
    </div>
  )
}