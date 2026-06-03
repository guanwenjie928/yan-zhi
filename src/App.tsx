/* ============================================
 * 言值 · 应用入口 — 路由 + 全局布局 + BossKey
 * ============================================ */

import { useEffect, useState } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import BottomNav from '@/components/Navigation/BottomNav'
import DisguiseOverlay from '@/components/BossKey/DisguiseOverlay'
import WelcomePage from '@/pages/Welcome/WelcomePage'
import TodayPage from '@/pages/Today/TodayPage'
import StudyPage from '@/pages/Study/StudyPage'
import ReviewPage from '@/pages/Review/ReviewPage'
import ProfilePage from '@/pages/Profile/ProfilePage'
import { useSettingsStore } from '@/stores/settingsStore'
import { useUserStore } from '@/stores/userStore'

function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [initializing, setInitializing] = useState(true)

  const settings = useSettingsStore()
  const userStore = useUserStore()

  // 初始化：加载设置 + 用户数据
  useEffect(() => {
    let cancelled = false
    async function init() {
      await settings.load()
      // 应用主题
      applyTheme(settings.theme)

      // 加载用户数据（如果非首次使用）
      await userStore.loadUserStates()

      if (cancelled) return

      // 首次使用 → 引导页
      const isFirstTime = userStore.userStates.size === 0
      setInitializing(false)

      if (isFirstTime && location.pathname !== '/welcome') {
        navigate('/welcome', { replace: true })
      }
    }
    init()
    return () => { cancelled = true }
  }, [])

  // 主题切换
  useEffect(() => {
    applyTheme(settings.theme)
  }, [settings.theme])

  if (initializing) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center gap-4">
        <span className="text-6xl animate-bounce">🐦</span>
        <p className="text-text-secondary text-lg">知雀在准备中...</p>
        <div className="h-1 w-40 rounded-full bg-surface-pressed overflow-hidden">
          <div className="h-full rounded-full bg-primary animate-shimmer w-1/2" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[100dvh] bg-bg-primary text-text-primary" data-theme={settings.theme === 'auto' ? undefined : settings.theme}>
      {/* 路由 */}
      <AnimatePresence mode="wait">
        <Routes>
          <Route
            path="/welcome"
            element={
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <WelcomePage />
              </motion.div>
            }
          />
          <Route
            path="/"
            element={
              <PageWrapper key="today">
                <TodayPage />
              </PageWrapper>
            }
          />
          <Route
            path="/study"
            element={
              <PageWrapper key="study">
                <StudyPage />
              </PageWrapper>
            }
          />
          <Route
            path="/review"
            element={
              <PageWrapper key="review">
                <ReviewPage />
              </PageWrapper>
            }
          />
          <Route
            path="/profile"
            element={
              <PageWrapper key="profile">
                <ProfilePage />
              </PageWrapper>
            }
          />
        </Routes>
      </AnimatePresence>

      {/* 底部导航（学习页面隐藏以提供沉浸式体验） */}
      {location.pathname !== '/study' && location.pathname !== '/review' && location.pathname !== '/welcome' && (
        <BottomNav />
      )}

      {/* Boss Key 伪装层 */}
      <DisguiseOverlay />
    </div>
  )
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}

/** 应用主题到 data-theme 属性 */
function applyTheme(theme: string) {
  const root = document.documentElement
  if (theme === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
  } else {
    root.setAttribute('data-theme', theme)
  }
}

export default AppShell