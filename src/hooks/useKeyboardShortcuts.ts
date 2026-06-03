/* ============================================
 * 言值 · 键盘快捷键 Hook
 * [FIX BUG_2] 检测 activeElement 避免输入冲突
 * ============================================ */

import { useEffect, useCallback } from 'react'

type ShortcutHandler = (event: KeyboardEvent) => void

interface ShortcutConfig {
  key: string
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  handler: () => void
  description: string
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // [FIX BUG_2] 如果焦点在输入框，跳过快捷键
      const tag = (document.activeElement?.tagName ?? '').toLowerCase()
      const isEditable = document.activeElement?.getAttribute('contenteditable') === 'true'
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || isEditable) {
        return
      }

      for (const s of shortcuts) {
        const keyMatch = event.key.toLowerCase() === s.key.toLowerCase()
        const ctrlMatch = s.ctrlKey ? (event.ctrlKey || event.metaKey) : !event.ctrlKey && !event.metaKey
        const shiftMatch = s.shiftKey ? event.shiftKey : !event.shiftKey
        const altMatch = s.altKey ? event.altKey : !event.altKey

        if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
          event.preventDefault()
          s.handler()
          return
        }
      }
    },
    [shortcuts]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}

/** 常用快捷键定义 */
export const SHORTCUTS = {
  KNOW: { key: 'ArrowRight', handler: () => {}, description: '认识' },
  DONT_KNOW: { key: 'ArrowLeft', handler: () => {}, description: '不认识' },
  SPEAK: { key: ' ', handler: () => {}, description: '发音' },
  BOSS_KEY: { key: 'Escape', handler: () => {}, description: 'Boss Key' },
  UNDO: { key: 'z', ctrlKey: true, handler: () => {}, description: '撤销' },
} as const