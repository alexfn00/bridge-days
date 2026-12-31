import { describe, expect, it } from 'vitest'
import { computeBridgePlans, type Holiday, type WeekendRule } from '../lib/bridge'

// 构造数据，非真实假期。统一使用 2027 年（1 月 1 日为周五），周末为周六/周日
const WEEKEND: WeekendRule = { weekendDays: [0, 6] }

/** 构造数据，非真实假期 */
const holiday = (date: string, type: Holiday['type'] = 'public'): Holiday => ({
  date,
  name: `构造假期 ${date}`,
  type,
})

describe('computeBridgePlans', () => {
  it('周五假日：请 1 天（周四或周一）连休 4 天，efficiency 4', () => {
    // 构造数据，非真实假期：2027-01-15 为周五
    const plans = computeBridgePlans([holiday('2027-01-15')], WEEKEND, { topN: 100 })
    const oneDay = plans.filter((p) => p.leaveDays === 1)
    expect(oneDay).toHaveLength(2)
    expect(new Set(oneDay.map((p) => `${p.startDate}~${p.endDate}`))).toEqual(
      new Set(['2027-01-14~2027-01-17', '2027-01-15~2027-01-18'])
    )
    for (const p of oneDay) {
      expect(p.totalDaysOff).toBe(4)
      expect(p.efficiency).toBe(4)
    }
    expect(plans[0].leaveDays).toBe(1)
    expect(plans[0].efficiency).toBe(4)
  })

  it('周一假日对称情形：请周五 1 天连休 4 天', () => {
    // 构造数据，非真实假期：2027-01-18 为周一
    const plans = computeBridgePlans([holiday('2027-01-18')], WEEKEND, { topN: 100 })
    expect(plans[0]).toMatchObject({
      leaveDays: 1,
      totalDaysOff: 4,
      startDate: '2027-01-15',
      endDate: '2027-01-18',
      efficiency: 4,
    })
    // 对称路径：请周二 1 天 → 01-16(周六)~01-19(周二) 同为 4 天
    expect(plans[1]).toMatchObject({
      leaveDays: 1,
      totalDaysOff: 4,
      startDate: '2027-01-16',
      endDate: '2027-01-19',
      efficiency: 4,
    })
  })

  it('双假日簇：周四+下周一假日，仅请周五 1 天即连休 1/14–1/18 共 5 天', () => {
    // 构造数据，非真实假期：2027-01-14 周四、2027-01-18 周一
    const plans = computeBridgePlans([holiday('2027-01-14'), holiday('2027-01-18')], WEEKEND, {
      topN: 100,
    })
    const best = plans[0]
    expect(best).toMatchObject({
      leaveDays: 1,
      totalDaysOff: 5,
      startDate: '2027-01-14',
      endDate: '2027-01-18',
      efficiency: 5,
    })
    expect(best.holidaysInvolved.map((h) => h.date).sort()).toEqual(['2027-01-14', '2027-01-18'])
    // 请 1 天的方案排在最前：efficiency 5 的方案仅此一条
    expect(plans.filter((p) => p.efficiency === 5)).toHaveLength(1)
    for (const p of plans.slice(1)) expect(p.efficiency).toBeLessThanOrEqual(best.efficiency)
  })

  it('假日撞周末：周六假日不产生虚高方案，单请 1 天只得 3 天', () => {
    // 构造数据，非真实假期：2027-01-16 为周六
    const plans = computeBridgePlans([holiday('2027-01-16')], WEEKEND, { topN: 100 })
    const oneDay = plans.filter((p) => p.leaveDays === 1)
    expect(oneDay).toHaveLength(2)
    expect(new Set(oneDay.map((p) => `${p.startDate}~${p.endDate}`))).toEqual(
      new Set(['2027-01-15~2027-01-17', '2027-01-16~2027-01-18'])
    )
    for (const p of oneDay) expect(p.totalDaysOff).toBe(3)
    // 与纯周末 + 请 1 天完全等价：任何方案效率都不超过 3
    expect(Math.max(...plans.map((p) => p.efficiency))).toBe(3)
  })

  it('maxLeaveDays 上限：默认 ≤5，传 2 时无超过 2 天的方案', () => {
    // 构造数据，非真实假期：2027-01-15 为周五
    const all = computeBridgePlans([holiday('2027-01-15')], WEEKEND, { topN: 100 })
    expect(all.length).toBeGreaterThan(0)
    expect(Math.max(...all.map((p) => p.leaveDays))).toBe(5)

    const capped = computeBridgePlans([holiday('2027-01-15')], WEEKEND, {
      maxLeaveDays: 2,
      topN: 100,
    })
    expect(capped.length).toBeGreaterThan(0)
    for (const p of capped) expect(p.leaveDays).toBeLessThanOrEqual(2)
    expect(capped.some((p) => p.leaveDays === 2)).toBe(true)
    // 请 2 天才能形成的区间仍在，请 3 天的区间（01-12 起）已不存在
    expect(capped.some((p) => p.startDate === '2027-01-13' && p.endDate === '2027-01-17')).toBe(
      true
    )
    expect(capped.some((p) => p.startDate === '2027-01-12')).toBe(false)
  })

  it('去重：同一 startDate~endDate 区间只保留 leaveDays 最小的方案', () => {
    // 构造数据，非真实假期：1/14 块向后延与 1/16-18 块向前延都能拼出 01-14~01-18
    const plans = computeBridgePlans([holiday('2027-01-14'), holiday('2027-01-18')], WEEKEND, {
      topN: 100,
    })
    const merged = plans.filter((p) => p.startDate === '2027-01-14' && p.endDate === '2027-01-18')
    expect(merged).toHaveLength(1)
    expect(merged[0].leaveDays).toBe(1)
    // 整个结果中没有任何重复区间
    const keys = plans.map((p) => `${p.startDate}~${p.endDate}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('排序：efficiency 降序 → leaveDays 升序 → startDate 升序；topN 截断', () => {
    // 构造数据，非真实假期：1/15(五)+1/18(一) 簇 eff 5/3；5/1(六) 请 1 天 eff 3，用于验证 leaveDays 打破平手
    const hs = [holiday('2027-01-15'), holiday('2027-01-18'), holiday('2027-05-01')]
    const plans = computeBridgePlans(hs, WEEKEND, { topN: 100 })
    for (let i = 1; i < plans.length; i++) {
      const a = plans[i - 1]
      const b = plans[i]
      expect(a.efficiency).toBeGreaterThanOrEqual(b.efficiency)
      if (a.efficiency === b.efficiency) {
        expect(a.leaveDays).toBeLessThanOrEqual(b.leaveDays)
        if (a.leaveDays === b.leaveDays) expect(a.startDate <= b.startDate).toBe(true)
      }
    }
    expect(plans.slice(0, 7).map((p) => [p.startDate, p.endDate, p.leaveDays, p.efficiency])).toEqual([
      ['2027-01-14', '2027-01-18', 1, 5],
      ['2027-01-15', '2027-01-19', 1, 5],
      ['2027-04-30', '2027-05-02', 1, 3], // eff 同为 3，leaveDays 1 排在 leaveDays 2 之前
      ['2027-05-01', '2027-05-03', 1, 3],
      ['2027-01-13', '2027-01-18', 2, 3],
      ['2027-01-14', '2027-01-19', 2, 3],
      ['2027-01-15', '2027-01-20', 2, 3],
    ])
    const two = computeBridgePlans(hs, WEEKEND, { topN: 2 })
    expect(two).toHaveLength(2)
    expect(two.map((p) => `${p.startDate}~${p.endDate}`)).toEqual([
      '2027-01-14~2027-01-18',
      '2027-01-15~2027-01-19',
    ])
  })

  it('空数组与全 regional/observance 假日均返回 []', () => {
    expect(computeBridgePlans([], WEEKEND)).toEqual([])
    // 构造数据，非真实假期：regional / observance 不参与计算
    expect(
      computeBridgePlans(
        [
          holiday('2027-01-15', 'regional'),
          { ...holiday('2027-02-01', 'observance'), regions: ['XX'] },
        ],
        WEEKEND
      )
    ).toEqual([])
  })

  it('调休上班日：workingWeekends 将周末降级为工作日，方案天数不再虚高', () => {
    // 构造数据，非真实假期：2027-01-15 为周五假日
    const hs = [holiday('2027-01-15')]

    // 对照组：普通周末规则下，请 1 天可连休 4 天（01-14~01-17）
    const normal = computeBridgePlans(hs, WEEKEND, { topN: 100 })
    expect(
      normal.some((p) => p.leaveDays === 1 && p.totalDaysOff === 4)
    ).toBe(true)

    // 2027-01-17（周日）为调休上班日：该日降级为工作日，
    // 请 1 天最多连休 3 天（01-14~01-16，或请 01-17 本身得 01-15~01-17）
    const tiáoxiū: WeekendRule = { weekendDays: [0, 6], workingWeekends: ['2027-01-17'] }
    const plans = computeBridgePlans(hs, tiáoxiū, { topN: 100 })
    expect(
      plans.some((p) => p.leaveDays === 1 && p.totalDaysOff === 4)
    ).toBe(false)
    const oneDay = plans.filter((p) => p.leaveDays === 1)
    expect(oneDay.length).toBeGreaterThan(0)
    for (const p of oneDay) expect(p.totalDaysOff).toBe(3)
    // 连续休息区间不得"免费"包含调休上班日：
    // 请 1 天的合法区间只有 01-14~01-16 与 01-15~01-17
    expect(new Set(oneDay.map((p) => `${p.startDate}~${p.endDate}`))).toEqual(
      new Set(['2027-01-14~2027-01-16', '2027-01-15~2027-01-17'])
    )
  })
})
