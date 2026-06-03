/* ============================================
 * 言值 · Service Worker
 * [FIX BUG_10] 缓存版本管理
 * ============================================ */

const CACHE_NAME = 'yanzhi-v1.0.0'
// 动态计算基础路径，兼容开发环境 (/) 与 GitHub Pages (/yan-zhi/)
const BASE = self.location.pathname.replace(/\/sw\.js$/, '')

// 需要预缓存的资源
const PRECACHE_URLS = [
  `${BASE}/`,
  `${BASE}/cet4-words.json`,
  `${BASE}/manifest.json`,
  `${BASE}/favicon.svg`,
]

self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Precaching...')
      return cache.addAll(PRECACHE_URLS)
    })
  )
  // 立即激活
  self.skipWaiting()
})

self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name)
            return caches.delete(name)
          })
      )
    })
  )
  // 接管所有客户端
  self.clients.claim()
})

self.addEventListener('fetch', (event: FetchEvent) => {
  // 只处理 GET 请求
  if (event.request.method !== 'GET') return

  event.respondWith(
    caches.match(event.request).then((cached) => {
      // 命中缓存 → 直接返回，同时后台更新
      if (cached) {
        // 对于 JSON 数据，后台静默刷新
        if (event.request.url.endsWith('.json')) {
          fetch(event.request)
            .then((response) => {
              if (response.ok) {
                caches.open(CACHE_NAME).then((cache) => {
                  cache.put(event.request, response)
                })
              }
            })
            .catch(() => {})
        }
        return cached
      }

      // 未命中 → 网络请求
      return fetch(event.request)
        .then((response) => {
          // 缓存成功的响应
          if (response.ok) {
            const cloned = response.clone()
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, cloned)
            })
          }
          return response
        })
        .catch(() => {
          // 网络失败 → 返回离线兜底页
          if (event.request.mode === 'navigate') {
            return new Response(
              '<html><body style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;background:#FFF8F5;color:#2D1A14"><div style="text-align:center"><h1 style="font-size:4rem">🐦</h1><p>言值 · 离线模式</p><p style="color:#A89A95">请联网后使用完整功能</p></div></body></html>',
              { headers: { 'Content-Type': 'text/html' } }
            )
          }
          return new Response('', { status: 408 })
        })
    })
  )
})