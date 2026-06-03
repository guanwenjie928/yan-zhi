/* ============================================
 * 言值 · 学习进度条组件
 * ============================================ */

interface StudyProgressProps {
  current: number
  total: number
  recognized: number
  forgotten: number
  phase?: 'studying' | 'reviewing'
}

export default function StudyProgress({ current, total, recognized, forgotten }: StudyProgressProps) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0

  return (
    <div className="w-full space-y-2">
      {/* 数字 */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-text-secondary font-medium">
          {current} / {total}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-success font-semibold">✓ {recognized}</span>
          <span className="text-error font-semibold">✗ {forgotten}</span>
        </div>
      </div>

      {/* 进度条 */}
      <div className="h-2 rounded-full bg-surface-pressed overflow-hidden group relative">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
        {/* hover: 浮出进度提示 */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-text-primary text-white text-xs rounded-lg px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          进度 {pct}%
        </div>
      </div>
    </div>
  )
}