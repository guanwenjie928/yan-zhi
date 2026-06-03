/* ============================================
 * 言值 · TTS Hook
 * ============================================ */

import { useCallback, useRef } from 'react'
import { speakWordFireAndForget, stopSpeaking, preloadVoices } from '@/utils/audio'
import { useSettingsStore } from '@/stores/settingsStore'

export function useTTS() {
  const settings = useSettingsStore()
  const lastSpokenRef = useRef<string>('')

  const speak = useCallback((word: string) => {
    if (word === lastSpokenRef.current) return
    lastSpokenRef.current = word
    speakWordFireAndForget(word, {
      ttsVoice: settings.ttsVoice,
      ttsSpeed: settings.ttsSpeed,
    })
  }, [settings.ttsVoice, settings.ttsSpeed])

  const stop = useCallback(() => {
    stopSpeaking()
    lastSpokenRef.current = ''
  }, [])

  const preload = useCallback(async () => {
    await preloadVoices()
  }, [])

  return { speak, stop, preload }
}