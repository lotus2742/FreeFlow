import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'
import isoWeek from 'dayjs/plugin/isoWeek'

dayjs.extend(relativeTime)
dayjs.extend(isoWeek)
dayjs.locale('zh-cn')

export function formatCurrency(n: number): string {
  return `¥${n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDateCN(d: string): string {
  return dayjs(d).format('YYYY年M月D日')
}

/** PRD：距今 X 天 / 逾期 */
export function daysFromNow(d: string): string {
  const target = dayjs(d).startOf('day')
  const now = dayjs().startOf('day')
  const diff = target.diff(now, 'day')
  if (diff === 0) return '今天截止'
  if (diff > 0) return `距今${diff}天`
  return `已逾期${Math.abs(diff)}天`
}

export function isDeadlineSoon(d: string, thresholdDays = 7): boolean {
  const diff = dayjs(d).startOf('day').diff(dayjs().startOf('day'), 'day')
  return diff >= 0 && diff <= thresholdDays
}

export function hoursThisWeek(logs: { date: string; hours: number }[]): number {
  const start = dayjs().startOf('isoWeek')
  const end = dayjs().endOf('isoWeek')
  return logs
    .filter((l) => {
      const d = dayjs(l.date)
      return (d.isAfter(start) || d.isSame(start, 'day')) && (d.isBefore(end) || d.isSame(end, 'day'))
    })
    .reduce((s, l) => s + l.hours, 0)
}
