/* ============================================
 * 言值 · 通用 ProgressRing 环形进度组件
 * ============================================ */

interface ProgressRingProps {
  progress: number        // 0-100
  size?: number           // px
  strokeWidth?: number
  color?: string
  bgColor?: string
  label?: string
  sublabel?: string
}

export default function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 8,
  color = 'var(--color-primary)',
  bgColor = 'var(--color-surface-pressed)',
  label,
  sublabel,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const clampedProgress = Math.max(0, Math.min(100, progress))
  const offset = circumference - (clampedProgress / 100) * circumference

  return (
    <div className="relative inline-flex flex-col items-center" style={{ width: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s var(--ease-spring)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label && <span className="text-2xl font-bold text-text-primary font-display">{label}</span>}
        {sublabel && <span className="text-xs text-text-tertiary mt-0.5">{sublabel}</span>}
      </div>
    </div>
  )
}
