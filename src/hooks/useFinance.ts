import dayjs from 'dayjs'
import { useMemo } from 'react'
import { useProjectStore } from '../stores/projectStore'
import { useClientStore } from '../stores/clientStore'
import type { Milestone, Project } from '../types'

export interface PendingMilestoneRow {
  projectId: string
  projectName: string
  milestone: Milestone
}

export function useFinance() {
  const projects = useProjectStore((s) => s.projects)
  const clients = useClientStore((s) => s.clients)

  const clientSourceMap = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c.source])), [clients])

  const pendingMilestones = useMemo(() => {
    const rows: PendingMilestoneRow[] = []
    for (const p of projects) {
      if (p.archived) continue
      for (const m of p.milestones) {
        if (!m.paidAt && m.amount > 0) rows.push({ projectId: p.id, projectName: p.name, milestone: m })
      }
    }
    return rows.sort((a, b) => dayjs(a.milestone.expectedDate).valueOf() - dayjs(b.milestone.expectedDate).valueOf())
  }, [projects])

  /** 按月聚合：已到账 / 待到账（未完成收款的里程碑金额按预计月份归档） */
  const monthlyBuckets = useMemo(() => {
    const map = new Map<string, { received: number; pending: number }>()
    const add = (key: string, field: 'received' | 'pending', v: number) => {
      const cur = map.get(key) ?? { received: 0, pending: 0 }
      cur[field] += v
      map.set(key, cur)
    }

    for (const p of projects) {
      for (const m of p.milestones) {
        if (m.paidAt) {
          const key = dayjs(m.paidAt).format('YYYY-MM')
          add(key, 'received', m.amount)
        } else if (m.amount > 0) {
          const key = dayjs(m.expectedDate).format('YYYY-MM')
          add(key, 'pending', m.amount)
        }
      }
    }

    return map
  }, [projects])

  const monthIncomeSeries = (monthsBack: number) => {
    const labels: string[] = []
    const received: number[] = []
    const pending: number[] = []
    const start = dayjs().subtract(monthsBack - 1, 'month').startOf('month')
    for (let i = 0; i < monthsBack; i++) {
      const d = start.add(i, 'month')
      const key = d.format('YYYY-MM')
      labels.push(d.format('YYYY年M月'))
      const b = monthlyBuckets.get(key) ?? { received: 0, pending: 0 }
      received.push(b.received)
      pending.push(b.pending)
    }
    return { labels, received, pending }
  }

  const incomeByClientSource = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of projects) {
      const src = clientSourceMap[p.clientId] ?? '未知来源'
      let paid = 0
      for (const m of p.milestones) {
        if (m.paidAt) paid += m.amount
      }
      map.set(src, (map.get(src) ?? 0) + paid)
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }))
  }, [projects, clientSourceMap])

  const projectAmountDistribution = useMemo(() => {
    const bins = [
      { label: '1万以下', min: 0, max: 10000, count: 0 },
      { label: '1-3万', min: 10000, max: 30000, count: 0 },
      { label: '3-8万', min: 30000, max: 80000, count: 0 },
      { label: '8万以上', min: 80000, max: Infinity, count: 0 },
    ]
    for (const p of projects) {
      const a = p.totalAmount
      const b = bins.find((x) => a >= x.min && a < x.max)
      if (b) b.count += 1
    }
    return bins.map((b) => ({ name: b.label, value: b.count }))
  }, [projects])

  const totals = useMemo(() => {
    const monthKey = dayjs().format('YYYY-MM')
    const yearKey = dayjs().format('YYYY')
    let monthReceived = 0
    let monthPending = 0
    let yearReceived = 0
    let pendingTotal = 0
    let paidProjects = 0
    let sumAmount = 0

    for (const p of projects) {
      sumAmount += p.totalAmount
      if (p.status === 'completed') paidProjects += 1
      for (const m of p.milestones) {
        if (m.paidAt) {
          if (dayjs(m.paidAt).format('YYYY-MM') === monthKey) monthReceived += m.amount
          if (dayjs(m.paidAt).format('YYYY') === yearKey) yearReceived += m.amount
        } else {
          pendingTotal += m.amount
          if (dayjs(m.expectedDate).format('YYYY-MM') === monthKey) monthPending += m.amount
        }
      }
    }

    const avg = projects.length ? sumAmount / projects.length : 0

    return {
      monthReceived,
      monthPending,
      yearReceived,
      pendingTotal,
      avgProjectAmount: avg,
    }
  }, [projects])

  return {
    pendingMilestones,
    monthlyBuckets,
    monthIncomeSeries,
    incomeByClientSource,
    projectAmountDistribution,
    totals,
  }
}

export function paidAmountForProject(p: Project): number {
  return p.milestones.filter((m) => m.paidAt).reduce((s, m) => s + m.amount, 0)
}
