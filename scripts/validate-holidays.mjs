#!/usr/bin/env node
/**
 * 假期数据校验脚本（零依赖）
 *
 * 依据 docs/02-data-spec.md §数据校验脚本：遍历 data/holidays 下全部 JSON 文件，
 * 校验 JSON 可解析、必需字段存在、日期格式合法、type 枚举合法、
 * 日期升序且无重复、文件路径与内容 country/year 一致、
 * date 年份与文件年份一致、workingWeekends（若存在）日期格式合法。
 * 任何一项失败即打印文件与原因，并以非零退出码退出（阻断 CI / 构建）。
 *
 * 用法：node scripts/validate-holidays.mjs
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = 'data/holidays'
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const COUNTRY_CODES = ['cn', 'us', 'de', 'jp', 'gb']
const TYPES = ['public', 'regional', 'observance']

/** 递归收集目录下所有 .json 文件（相对 ROOT 的路径） */
function collectJsonFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      files.push(...collectJsonFiles(full))
    } else if (entry.endsWith('.json')) {
      files.push(full)
    }
  }
  return files
}

/** YYYY-MM-DD 格式且为真实存在的日历日期 */
function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  )
}

const errors = []
const fail = (path, msg) => errors.push(`${path}: ${msg}`)

let files
try {
  files = collectJsonFiles(ROOT)
} catch (err) {
  console.error(`无法读取 ${ROOT}: ${err.message}`)
  process.exit(1)
}

if (files.length === 0) {
  console.error(`未在 ${ROOT} 下找到任何 .json 文件`)
  process.exit(1)
}

for (const full of files) {
  const path = relative('.', full)

  // 1. JSON 可解析
  let data
  try {
    data = JSON.parse(readFileSync(full, 'utf8'))
  } catch (err) {
    fail(path, `JSON 解析失败: ${err.message}`)
    continue
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    fail(path, '顶层必须是 JSON 对象')
    continue
  }

  // 2. 路径结构与内容一致：data/holidays/{country}/{year}.json
  const segments = full.split(/[/\\]/)
  const isExpectedShape =
    segments.length === 4 &&
    segments[0] === 'data' &&
    segments[1] === 'holidays'
  const countryDir = isExpectedShape ? segments[2] : null
  const fileYear = isExpectedShape ? segments[3].replace(/\.json$/, '') : null

  if (!isExpectedShape) {
    fail(path, '文件应位于 data/holidays/{country}/{year}.json 路径下')
    continue
  }
  if (!COUNTRY_CODES.includes(countryDir)) {
    fail(path, `非法国家码目录: ${countryDir}（应为 ${COUNTRY_CODES.join('/')} 之一）`)
  }
  if (!/^\d{4}$/.test(fileYear)) {
    fail(path, `文件名应为四位年份: ${segments[3]}`)
  }

  // 3. 必需字段存在
  if (typeof data.country !== 'string' || data.country.length === 0) {
    fail(path, '缺少 country 字段或类型错误')
  }
  if (!Number.isInteger(data.year)) {
    fail(path, '缺少 year 字段或不是整数')
  }
  if (!Array.isArray(data.holidays)) {
    fail(path, '缺少 holidays 数组')
    continue
  }
  if (data.holidays.length === 0) {
    fail(path, 'holidays 数组为空')
  }

  // 4. 路径参数与内容一致
  if (data.country !== countryDir) {
    fail(path, `country 应为 "${countryDir}"，实际为 "${data.country}"`)
  }
  if (Number.isInteger(data.year) && `${data.year}` !== fileYear) {
    fail(path, `year 应为 ${fileYear}，实际为 ${data.year}`)
  }

  // 5. 逐条校验 holidays
  let prev = ''
  const seen = new Set()
  for (const [index, holiday] of data.holidays.entries()) {
    const label = `holidays[${index}]`

    if (typeof holiday !== 'object' || holiday === null || Array.isArray(holiday)) {
      fail(path, `${label}: 条目必须是对象`)
      continue
    }

    // 必需字段：date / name / type
    if (!isValidDate(holiday.date)) {
      fail(path, `${label}: 非法日期 ${JSON.stringify(holiday.date)}`)
    }
    if (typeof holiday.name !== 'string' || holiday.name.trim().length === 0) {
      fail(path, `${label}: 缺少 name 或 name 为空`)
    }
    if (!TYPES.includes(holiday.type)) {
      fail(path, `${label}: 非法 type ${JSON.stringify(holiday.type)}（应为 ${TYPES.join('/')} 之一）`)
    }

    // 可选字段类型检查
    if (holiday.nameLocal !== undefined && typeof holiday.nameLocal !== 'string') {
      fail(path, `${label}: nameLocal 应为字符串`)
    }
    if (holiday.group !== undefined && typeof holiday.group !== 'string') {
      fail(path, `${label}: group 应为字符串`)
    }
    if (holiday.note !== undefined && typeof holiday.note !== 'string') {
      fail(path, `${label}: note 应为字符串`)
    }
    if (holiday.regions !== undefined) {
      if (
        !Array.isArray(holiday.regions) ||
        holiday.regions.some((r) => typeof r !== 'string' || r.trim().length === 0)
      ) {
        fail(path, `${label}: regions 应为非空字符串数组`)
      }
    }
    if (holiday.substituteFor !== undefined && !isValidDate(holiday.substituteFor)) {
      fail(path, `${label}: 非法 substituteFor 日期 ${JSON.stringify(holiday.substituteFor)}`)
    }

    // regional 类型必须提供 regions（docs/02 人工核对 checklist）
    if (holiday.type === 'regional' && (!Array.isArray(holiday.regions) || holiday.regions.length === 0)) {
      fail(path, `${label}: type 为 regional 时必须提供非空 regions`)
    }

    if (typeof holiday.date === 'string' && DATE_RE.test(holiday.date)) {
      // 升序且无重复
      if (holiday.date <= prev) {
        if (holiday.date === prev) {
          fail(path, `重复日期: ${holiday.date}`)
        } else {
          fail(path, `日期未按升序排列: ${holiday.date}（前一个为 ${prev}）`)
        }
      }
      // date 年份与文件年份一致
      if (Number.isInteger(data.year) && holiday.date.slice(0, 4) !== `${data.year}`) {
        fail(path, `日期年份与文件年份不一致: ${holiday.date}（文件年份为 ${data.year}）`)
      }
      prev = holiday.date
      seen.add(holiday.date)
    }
  }

  // 6. workingWeekends（若存在）
  if (data.workingWeekends !== undefined) {
    if (!Array.isArray(data.workingWeekends)) {
      fail(path, 'workingWeekends 应为数组')
    } else {
      for (const [index, day] of data.workingWeekends.entries()) {
        if (!isValidDate(day)) {
          fail(path, `workingWeekends[${index}]: 非法日期 ${JSON.stringify(day)}`)
        } else if (Number.isInteger(data.year) && day.slice(0, 4) !== `${data.year}`) {
          fail(path, `workingWeekends[${index}]: 日期年份与文件年份不一致: ${day}（文件年份为 ${data.year}）`)
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`❌ 假日数据校验失败（${errors.length} 处错误）`)
  console.error(errors.join('\n'))
  process.exit(1)
}

console.log(`✅ 假日数据校验通过（${files.length} 个文件）`)
