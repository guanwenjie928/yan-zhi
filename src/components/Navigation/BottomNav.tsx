/* ============================================
 * 言值 · 底部导航栏（移动端）
 * [FIX BUG_13] safe-area-inset-bottom 适配
 * ============================================ */

import { useLocation, useNavigate } from 'react-router-dom'

const tabs = [
  { path: '/', label: '首页', icon: 'home' },
  { path: '/study', label: '学习', icon: 'study' },
  { path: '/review', label: '复习', icon: 'review' },
  { path: '/profile', label: '我的', icon: 'profile' },
]

function TabIcon({ icon, active }: { icon: string; active: boolean }) {
  const base = active ? 'text-primary' : 'text-text-tertiary'
  switch (icon) {
    case 'home':
      return (
        <svg className={base} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      )
    case 'study':
      return (
        <svg className={base} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      )
    case 'review':
      return (
        <svg className={base} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      )
    case 'profile':
      return (
        <svg className={base} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      )
    default:
      return null
  }
}

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname as '/' | '/study' | '/review' | '/profile'

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-strong border-t border-text-muted/20"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center justify-around h-[var(--bottom-nav-height)] max-w-lg mx-auto">
        {tabs.map(tab => {
          const active = currentPath === tab.path
          return (
            <button
              key={tab.path}
              type="button"
              onClick={() => navigate(tab.path)}
              className={[
                'flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                'min-w-[64px] cursor-pointer select-none',
                active
                  ? 'text-primary bg-primary-light/50'
                  : 'text-text-tertiary hover:text-text-secondary',
              ].join(' ')}
            >
              <TabIcon icon={tab.icon} active={active} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
