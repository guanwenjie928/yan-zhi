/* ============================================
 * 言值 · IndexedDB 数据持久化层
 * 使用 idb 库封装，提供 Promise 风格 API
 * ============================================ */

import { openDB, type IDBPDatabase } from 'idb'
import type { UserWordState, StudySession, DailyStats, UserSettings } from '@/types/word'

const DB_NAME = 'yanzhi-db'
const DB_VERSION = 1

interface YanZhiDBSchema {
  userStates: {
    key: string         // wordId
    value: UserWordState
  }
  studySessions: {
    key: string         // sessionId
    value: StudySession
  }
  dailyStats: {
    key: string         // date (YYYY-MM-DD)
    value: DailyStats
  }
  settings: {
    key: string         // 'userSettings'
    value: UserSettings
  }
  syncQueue: {
    key: string         // auto-increment
    value: { action: string; payload: unknown; timestamp: number }
  }
}

let dbInstance: IDBPDatabase<YanZhiDBSchema> | null = null

/** 获取数据库实例（单例） */
async function getDB(): Promise<IDBPDatabase<YanZhiDBSchema>> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<YanZhiDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('userStates')) {
        db.createObjectStore('userStates', { keyPath: 'wordId' })
      }
      if (!db.objectStoreNames.contains('studySessions')) {
        db.createObjectStore('studySessions', { keyPath: 'sessionId' })
      }
      if (!db.objectStoreNames.contains('dailyStats')) {
        db.createObjectStore('dailyStats', { keyPath: 'date' })
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'wordId' })
      }
      if (!db.objectStoreNames.contains('syncQueue')) {
        db.createObjectStore('syncQueue', {
          keyPath: 'id',
          autoIncrement: true,
        })
      }
    },
  })

  return dbInstance
}

// ============================================
// 用户单词状态
// ============================================

export async function getUserState(wordId: string): Promise<UserWordState | undefined> {
  const db = await getDB()
  return db.get('userStates', wordId)
}

export async function getAllUserStates(): Promise<Map<string, UserWordState>> {
  const db = await getDB()
  const all = await db.getAll('userStates')
  const map = new Map<string, UserWordState>()
  for (const state of all) {
    map.set(state.wordId, state)
  }
  return map
}

export async function saveUserState(state: UserWordState): Promise<void> {
  const db = await getDB()
  await db.put('userStates', state)
}

export async function saveUserStates(states: UserWordState[]): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('userStates', 'readwrite')
  for (const state of states) {
    await tx.store.put(state)
  }
  await tx.done
}

// ============================================
// 学习会话
// ============================================

export async function saveStudySession(session: StudySession): Promise<void> {
  const db = await getDB()
  await db.put('studySessions', session)
}

export async function getSessionsByDate(date: string): Promise<StudySession[]> {
  const db = await getDB()
  const all = await db.getAll('studySessions')
  return all.filter(s => s.date === date)
}

// ============================================
// 每日统计
// ============================================

export async function getDailyStats(date: string): Promise<DailyStats | undefined> {
  const db = await getDB()
  return db.get('dailyStats', date)
}

export async function upsertDailyStats(stats: DailyStats): Promise<void> {
  const db = await getDB()
  const existing = await db.get('dailyStats', stats.date)
  if (existing) {
    await db.put('dailyStats', {
      ...existing,
      newWords: existing.newWords + stats.newWords,
      reviewed: existing.reviewed + stats.reviewed,
      recognized: existing.recognized + stats.recognized,
      forgotten: existing.forgotten + stats.forgotten,
      studyTime: existing.studyTime + stats.studyTime,
    })
  } else {
    await db.put('dailyStats', stats)
  }
}

export async function getAllDailyStats(): Promise<DailyStats[]> {
  const db = await getDB()
  return db.getAll('dailyStats')
}

// ============================================
// 用户设置
// ============================================

export async function getSettings(): Promise<UserSettings> {
  const db = await getDB()
  const settings = await db.get('settings', 'userSettings')
  return settings ?? getDefaultSettings()
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  const db = await getDB()
  // settings store uses wordId as keyPath, so we repurpose it
  await db.put('settings', { wordId: 'userSettings', ...settings } as unknown as UserSettings)
}

// ============================================
// 同步队列
// ============================================

export async function addToSyncQueue(action: string, payload: unknown): Promise<void> {
  const db = await getDB()
  await db.add('syncQueue', { action, payload, timestamp: Date.now() })
}

export async function clearSyncQueue(): Promise<void> {
  const db = await getDB()
  await db.clear('syncQueue')
}

// ============================================
// 默认设置
// ============================================

export function getDefaultSettings(): UserSettings {
  return {
    theme: 'auto',
    dailyGoal: 20,
    reviewCount: 50,
    ttsSpeed: 1.0,
    ttsVoice: 'en-US',
    disguiseTheme: 'excel',
    bossKeyEnabled: true,
    bossKeyShortcut: 'Escape',
    autoPlayPronunciation: true,
    showPhonetic: true,
    showDifficulty: true,
  }
}