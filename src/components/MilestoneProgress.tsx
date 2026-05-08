import { Progress } from 'antd'
import type { Project } from '../types'

export function MilestoneProgressBar({ project }: { project: Project }) {
  const total = project.milestones.length
  const done = project.milestones.filter((m) => m.status === 'completed').length
  const pct = total ? Math.round((done / total) * 100) : 0
  return <Progress percent={pct} size="small" status="active" />
}
