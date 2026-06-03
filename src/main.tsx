import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App'

/* ============================================
 * 言值 · PWA Service Worker 注册
 * 动态路径：兼容本地开发 (/) 与 GitHub Pages (/yan-zhi/)
 * ============================================ */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // 动态计算 SW 路径
    const basePath = import.meta.env.BASE_URL
    navigator.serviceWorker.register(`${basePath}sw.js`).then(
      (registration) => {
        console.log('[言值] SW registered:', registration.scope)
      },
      (err) => {
        console.warn('[言值] SW registration failed:', err)
      },
    )
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)