/* ============================================
 * 言值 · 日期工具函数
 * ============================================ */

/** 获取今日日期字符串 YYYY-MM-DD */
export function today(): string {
  return formatDate(new Date())
}

/** 格式化日期 */
export function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** 获取相对时间描述 */
export function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 30) return `${Math.floor(days / 30)}月前`
  if (days > 0) return `${days}天前`
  if (hours > 0) return `${hours}小时前`
  if (minutes > 0) return `${minutes}分钟前`
  return '刚刚'
}

/** 判断两个日期字符串是否同一天 */
export function isSameDay(a: string, b: string): boolean {
  return a === b
}

/** 获取连续天数 */
export function calcStreak(dates: string[]): number {
  if (dates.length === 0) return 0
  const sorted = [...new Set(dates)].sort().reverse()
  let streak = 0
  const todayStr = today()

  for (let i = 0; i < sorted.length; i++) {
    const expected = new Date()
    expected.setDate(expected.getDate() - i)
    if (sorted[i] === formatDate(expected)) {
      streak++
    } else if (i === 0 && sorted[i] === todayStr) {
      streak++
    } else {
      break
    }
  }
  return streak
}

/** 获取本周起始日期 */
export function getWeekRange(): { start: string; end: string } {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const start = new Date(now)
  start.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  return {
    start: formatDate(start),
    end: today(),
  }
}