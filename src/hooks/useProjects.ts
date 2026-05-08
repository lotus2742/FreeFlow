import { useMemo } from 'react'
import { useProjectStore } from '../stores/projectStore'
import { useClientStore } from '../stores/clientStore'

export function useProjects() {
  const projects = useProjectStore((s) => s.projects)
  const clients = useClientStore((s) => s.clients)

  const clientMap = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c])), [clients])

  return { projects, clients, clientMap }
}

export function projectPaidAmount(projectId: string): number {
  const projects = useProjectStore.getState().projects
  const p = projects.find((x) => x.id === projectId)
  if (!p) return 0
  return p.milestones.filter((m) => m.paidAt).reduce((s, m) => s + m.amount, 0)
}

export function projectMilestoneProgress(projectId: string): number {
  const projects = useProjectStore.getState().projects
  const p = projects.find((x) => x.id === projectId)
  if (!p || p.milestones.length === 0) return 0
  const done = p.milestones.filter((m) => m.status === 'completed').length
  return Math.round((done / p.milestones.length) * 100)
}
