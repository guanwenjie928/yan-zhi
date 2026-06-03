/* ============================================
 * 言值 · WordCard 单词闪卡组件
 * 核心学习 UI：玻璃态 + framer-motion 拖拽手势
 * [FIX BUG_4] pointer-events 处理
 * [FIX BUG_9] transform 动画优化
 * ============================================ */

import { useRef, useCallback, type ReactNode } from 'react'
import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import type { WordEntry } from '@/types/word'

interface WordCardProps {
  word: WordEntry
  onSwipeLeft?: () => void     // 不认识
  onSwipeRight?: () => void    // 认识
  onTapFlip?: () => void
  flipped?: boolean
  disabled?: boolean
  ttsButton?: ReactNode
  header?: ReactNode
  footer?: ReactNode
}

const SWIPE_THRESHOLD = 100

export default function WordCard({
  word,
  onSwipeLeft,
  onSwipeRight,
  onTapFlip,
  flipped = false,
  disabled = false,
  ttsButton,
  header,
  footer,
}: WordCardProps) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 0, 300], [-25, 0, 25])
  const opacityKnow = useTransform(x, [0, 150], [0, 1])
  const opacityDontKnow = useTransform(x, [-150, 0], [1, 0])

  const constraintsRef = useRef<HTMLDivElement>(null)

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (disabled) return
      const { offset } = info
      if (offset.x > SWIPE_THRESHOLD && onSwipeRight) {
        onSwipeRight()
      } else if (offset.x < -SWIPE_THRESHOLD && onSwipeLeft) {
        onSwipeLeft()
      }
    },
    [disabled, onSwipeLeft, onSwipeRight]
  )

  const handleTap = useCallback(() => {
    if (disabled) return
    onTapFlip?.()
  }, [disabled, onTapFlip])

  return (
    <div ref={constraintsRef} className="relative w-full max-w-[var(--card-max-width)] mx-auto select-none">
      {/* 滑动指示器：认识（右侧绿色） */}
      <motion.div
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
        style={{ opacity: opacityKnow }}
      >
        <span className="text-2xl font-bold text-success bg-success-light rounded-full px-4 py-2">
          ✓ 认识
        </span>
      </motion.div>

      {/* 滑动指示器：不认识（左侧红色） */}
      <motion.div
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
        style={{ opacity: opacityDontKnow }}
      >
        <span className="text-2xl font-bold text-error bg-error-light rounded-full px-4 py-2">
          ✗ 不认识
        </span>
      </motion.div>

      <motion.div
        drag={disabled ? false : 'x'}
        dragConstraints={constraintsRef}
        dragElastic={0.7}
        onDragEnd={handleDragEnd}
        onTap={handleTap}
        style={{ x, rotate }}
        className={[
          'relative w-full rounded-2xl p-8 cursor-grab active:cursor-grabbing',
          'glass-strong shadow-lg min-h-[360px] flex flex-col',
          'touch-pan-y', // [FIX BUG_4] 允许垂直滚动
        ].join(' ')}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        animate={{ x: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        {/* 顶部插槽 */}
        {header && <div className="mb-4">{header}</div>}

        {/* 翻转内容 */}
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
          {!flipped ? (
            <>
              {/* 正面：单词 + 音标 */}
              <h2 className="text-4xl sm:text-5xl font-display font-bold text-text-primary tracking-tight">
                {word.word}
              </h2>
              {word.phonetic && (
                <p className="text-lg text-text-tertiary font-mono tracking-wide">
                  {word.phonetic}
                </p>
              )}
              {/* TTS 按钮 */}
              {ttsButton && <div className="mt-2">{ttsButton}</div>}
            </>
          ) : (
            <>
              {/* 背面：释义 + 词性 + 难度 */}
              <h2 className="text-4xl sm:text-5xl font-display font-bold text-text-primary tracking-tight">
                {word.word}
              </h2>
              <p className="text-2xl font-medium text-primary leading-relaxed max-w-sm">
                {word.meaning}
              </p>
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-primary-light text-primary">
                  {word.pos}
                </span>
                {word.collins > 0 && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-warm-light text-warm">
                    {'★'.repeat(word.collins)}
                  </span>
                )}
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-surface-pressed text-text-secondary">
                  难度 {word.difficulty}/5
                </span>
              </div>
            </>
          )}
        </div>

        {/* 底部插槽 */}
        {footer && <div className="mt-4">{footer}</div>}

        {/* 点击翻转提示 */}
        {!disabled && onTapFlip && (
          <p className="absolute bottom-3 left-0 right-0 text-center text-xs text-text-muted">
            点击翻转 · 左滑不认识 · 右滑认识
          </p>
        )}
      </motion.div>
    </div>
  )
}
