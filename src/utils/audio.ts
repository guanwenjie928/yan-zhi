/* ============================================
 * 言值 · TTS 语音合成服务
 * 基于 Web Speech API，支持英美音切换
 * ============================================ */

import type { UserSettings } from '@/types/word'

/** 播放单词发音 */
export function speakWord(word: string, settings?: Partial<UserSettings>): Promise<void> {
  return new Promise((resolve, reject) => {
    // 先取消任何正在播放的语音，避免内存泄漏 [FIX BUG_5]
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = settings?.ttsVoice ?? 'en-US'
    utterance.rate = settings?.ttsSpeed ?? 1.0
    utterance.pitch = 1.0
    utterance.volume = 0.8

    // 选择合适的语音
    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) {
      const preferredVoice = voices.find(v =>
        v.lang.startsWith(utterance.lang) && v.name.includes('Female')
      ) ?? voices.find(v => v.lang.startsWith(utterance.lang))
      if (preferredVoice) utterance.voice = preferredVoice
    }

    utterance.onend = () => resolve()
    utterance.onerror = (e) => reject(new Error(`TTS error: ${e.error}`))

    window.speechSynthesis.speak(utterance)
  })
}

/** 播放单词发音（不等待，不返回 Promise） */
export function speakWordFireAndForget(word: string, settings?: Partial<UserSettings>): void {
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = settings?.ttsVoice ?? 'en-US'
  utterance.rate = settings?.ttsSpeed ?? 1.0
  utterance.volume = 0.8

  const voices = window.speechSynthesis.getVoices()
  if (voices.length > 0) {
    const preferred = voices.find(v =>
      v.lang.startsWith(utterance.lang) && v.name.includes('Female')
    ) ?? voices.find(v => v.lang.startsWith(utterance.lang))
    if (preferred) utterance.voice = preferred
  }

  window.speechSynthesis.speak(utterance)
}

/** 停止发音 */
export function stopSpeaking(): void {
  window.speechSynthesis.cancel()
}

/** 预加载语音列表（需在用户交互后调用） */
export function preloadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) {
      resolve(voices)
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        resolve(window.speechSynthesis.getVoices())
      }
    }
  })
}