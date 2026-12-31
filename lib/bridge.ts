/** 桥假算法：给定一年公共假期与周末规则，枚举"用最少年假撬动最长连休"的请假方案（规范见 docs/03-bridge-algorithm.md）。纯函数模块：无文件 I/O、无国家语义；日期解析一律 UTC，避免时区偏移。 */

export interface Holiday {
  date: string // 'YYYY-MM-DD'
  name: string
  nameLocal?: string
  type: 'public' | 'regional' | 'observance'
  regions?: string[]
  note?: string
  /** 集群展示标签：多日假期（如中国国庆 Oct 1–7）的逐日记录共用同一 group，
   *  展示层据此归并为一个假期提及，避免逐日罗列重复名称 */
  group?: string
}

/** 周末规则：一周中固定休息的星期，0=周日 … 6=周六 */
export interface WeekendRule {
  weekendDays: number[]
  /** 调休上班日（'YYYY-MM-DD'，中国调休）：本应休息的日子按工作日处理。
   *  仅把周末降级为工作日，不覆盖假日；缺省为无 */
  workingWeekends?: string[]
}

/** 桥假方案（算法输出） */
export interface BridgePlan {
  leaveDays: number
  totalDaysOff: number
  startDate: string
  endDate: string
  holidaysInvolved: Holiday[]
  efficiency: number
}

/** 全年某天的状态；同一天既是周末又是假日记 'holiday' */
export type DayStatus = 'workday' | 'weekend' | 'holiday'

const MAX_INTERVAL_DAYS = 30 // 单方案区间长度硬上限，防病态长区间

/** 天然休息块：连续的 weekend/holiday 区间（index 0 = 1 月 1 日） */
interface RestBlock {
  start: number // 起始索引（含）
  end: number // 结束索引（含）
  holidays: Holiday[] // 块内 public 假日，按日期升序
}

/** 主入口：按 efficiency 降序 → leaveDays 升序 → startDate 升序返回前 N 个方案；无 public 假日返回 [] */
export function computeBridgePlans(
  holidays: Holiday[],
  weekendRule: WeekendRule,
  options?: { maxLeaveDays?: number; topN?: number }
): BridgePlan[] {
  const maxLeaveDays = options?.maxLeaveDays ?? 5
  const topN = Math.max(0, options?.topN ?? 5)

  // 步骤 1：解析 public 假日并推导年份（regional/observance 不参与计算），同日多条记录合并为一条
  let year = -1
  const holidayAt: (Holiday | undefined)[] = []
  for (const h of holidays) {
    if (h.type !== 'public') continue
    const d = new Date(h.date + 'T00:00:00Z')
    if (isNaN(d.getTime())) continue // 非法日期跳过
    const y = d.getUTCFullYear()
    if (year === -1) year = y
    if (y !== year) continue // 跨年数据不处理
    const idx = Math.round((d.getTime() - Date.UTC(y, 0, 1)) / 86400000)
    if (!holidayAt[idx]) holidayAt[idx] = h
  }
  if (year === -1) return []
  const days = year % 4 === 0 && (year % 100 !== 0 || year % 400 !== 0) ? 366 : 365 // 闰年 366 天

  // 步骤 2：构建全年日历状态（index 0 = 1 月 1 日）
  const dates: string[] = new Array(days)
  const statuses: DayStatus[] = new Array(days)
  const jan1Weekday = new Date(Date.UTC(year, 0, 1)).getUTCDay()
  const workingWeekendSet = new Set(weekendRule.workingWeekends ?? [])
  for (let i = 0; i < days; i++) {
    dates[i] = new Date(Date.UTC(year, 0, i + 1)).toISOString().slice(0, 10)
    const h = holidayAt[i]
    const weekend =
      !workingWeekendSet.has(dates[i]) &&
      weekendRule.weekendDays.indexOf((jan1Weekday + i) % 7) !== -1
    statuses[i] = h ? 'holiday' : weekend ? 'weekend' : 'workday'
  }

  // 步骤 3：线性扫描"天然休息块"
  const blocks: RestBlock[] = []
  for (let i = 0; i < days; ) {
    if (statuses[i] === 'workday') { i++; continue }
    const start = i
    const blockHolidays: Holiday[] = []
    while (i < days && statuses[i] !== 'workday') {
      const h = holidayAt[i]
      if (h) blockHolidays.push(h)
      i++
    }
    blocks.push({ start, end: i - 1, holidays: blockHolidays })
  }

  // 向年初方向填 a 个连续 workday：返回新区间起点与最左合并块索引；年初越界即浪费，返回 null
  const extendFront = (bi: number, a: number): { start: number; first: number } | null => {
    let first = bi
    let start = blocks[bi].start
    let rem = a
    while (rem > 0) {
      const gap = start - (first > 0 ? blocks[first - 1].end + 1 : 0) // 与上一休息块间的 workday 数
      if (gap <= 0) return null // 不向前一年延伸
      if (rem < gap) { start -= rem; break } // 紧邻块边界填一段（延长）
      rem -= gap // 填满 gap，与上一休息块合并，可继续再前穿一个 gap
      start = first > 0 ? blocks[first - 1].start : 0
      if (first > 0) first--
    }
    return { start, first }
  }

  // 向年末方向填 b 个连续 workday：与 extendFront 对称；12-31 之后越界即浪费，返回 null
  const extendBack = (bi: number, b: number): { end: number; last: number } | null => {
    let last = bi
    let end = blocks[bi].end
    let rem = b
    while (rem > 0) {
      const gap = (last < blocks.length - 1 ? blocks[last + 1].start : days) - end - 1
      if (gap <= 0) return null // 不向次年延伸
      if (rem < gap) { end += rem; break } // 紧邻块边界填一段（延长）
      rem -= gap // 填满 gap，与下一休息块合并，可继续再后穿一个 gap
      end = last < blocks.length - 1 ? blocks[last + 1].end : days - 1
      if (last < blocks.length - 1) last++
    }
    return { end, last }
  }

  // 步骤 4：以含 public 假日的休息块为锚点，枚举"向前 a 天 + 向后 b 天"的所有请假分配
  const candidates: { [key: string]: BridgePlan } = {}
  for (let bi = 0; bi < blocks.length; bi++) {
    if (blocks[bi].holidays.length === 0) continue // 纯周末块不单独催生方案
    for (let leave = 1; leave <= maxLeaveDays; leave++) {
      for (let a = 0; a <= leave; a++) {
        const b = leave - a
        const front = a === 0 ? { start: blocks[bi].start, first: bi } : extendFront(bi, a)
        if (!front) continue // 向前方向有浪费天，丢弃该组合
        const back = b === 0 ? { end: blocks[bi].end, last: bi } : extendBack(bi, b)
        if (!back) continue
        const total = back.end - front.start + 1 // 自然日跨度，两端均为休息日
        if (total > MAX_INTERVAL_DAYS) continue
        const involved: Holiday[] = []
        for (let k = front.first; k <= back.last; k++) involved.push(...blocks[k].holidays) // 各合并块假日并集
        const plan: BridgePlan = {
          leaveDays: leave, // 实际消耗 = a + b，无浪费
          totalDaysOff: total,
          startDate: dates[front.start],
          endDate: dates[back.end],
          holidaysInvolved: involved,
          efficiency: total / leave, // 浮点除法，不四舍五入
        }
        const key = plan.startDate + '~' + plan.endDate
        if (!candidates[key] || leave < candidates[key].leaveDays) candidates[key] = plan // 去重：保留 leaveDays 最小
      }
    }
  }

  // 步骤 5：排序（efficiency 降序 → leaveDays 升序 → startDate 升序）并截断 topN
  const plans = Object.keys(candidates).map((key) => candidates[key])
  plans.sort(
    (p, q) =>
      q.efficiency - p.efficiency ||
      p.leaveDays - q.leaveDays ||
      (p.startDate < q.startDate ? -1 : p.startDate > q.startDate ? 1 : 0)
  )
  return plans.slice(0, topN)
}
