/* ============================================
 * 言值 · 学习页面
 * ============================================ */

import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import StudySession from '@/components/StudyMode/StudySession'

export default function StudyPage() {
  const navigate = useNavigate()

  const handleComplete = useCallback(() => {
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <div className="min-h-[100dvh] pt-6">
      <StudySession onComplete={handleComplete} />
    </div>
  )
}