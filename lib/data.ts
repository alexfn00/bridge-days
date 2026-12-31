import fs from 'node:fs'
import path from 'node:path'
import type { Holiday } from './bridge'

export const SUPPORTED_COUNTRIES = ['cn', 'us', 'de', 'jp', 'gb'] as const
export const SUPPORTED_YEARS = ['2027', '2028'] as const

const HOLIDAY_TYPES = ['public', 'regional', 'observance'] as const

function isHoliday(value: unknown): value is Holiday {
  if (typeof value !== 'object' || value === null) return false
  const h = value as Record<string, unknown>
  return (
    typeof h.date === 'string' &&
    typeof h.name === 'string' &&
    (HOLIDAY_TYPES as readonly string[]).includes(h.type as string)
  )
}

export function getHolidays(country: string, year: string): Holiday[] | null {
  try {
    const raw = fs.readFileSync(
      path.join(process.cwd(), 'data', 'holidays', country, `${year}.json`),
      'utf-8',
    )
    const parsed: unknown = JSON.parse(raw)
    const list: unknown = Array.isArray(parsed)
      ? parsed
      : (parsed as { holidays?: unknown } | null)?.holidays
    if (!Array.isArray(list)) return null
    return list.filter(isHoliday)
  } catch {
    return null
  }
}

/** 调休上班日（中国 workingWeekends）；文件或字段缺失时返回 [] */
export function getWorkingWeekends(country: string, year: string): string[] {
  try {
    const raw = fs.readFileSync(
      path.join(process.cwd(), 'data', 'holidays', country, `${year}.json`),
      'utf-8',
    )
    const parsed = JSON.parse(raw) as { workingWeekends?: unknown } | null
    const list = parsed?.workingWeekends
    if (!Array.isArray(list)) return []
    return list.filter((d): d is string => typeof d === 'string')
  } catch {
    return []
  }
}
