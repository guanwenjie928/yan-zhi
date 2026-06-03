/* ============================================
 * 言值 · 复习页面
 * ============================================ */

import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import ReviewSession from '@/components/ReviewMode/ReviewSession'

export default function ReviewPage() {
  const navigate = useNavigate()

  const handleComplete = useCallback(() => {
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <div className="min-h-[100dvh] pt-6">
      <ReviewSession onComplete={handleComplete} />
    </div>
  )
}