import { Tag } from 'antd'
import type { MilestoneStatus, ProjectStatus } from '../types'

const projectColor: Record<ProjectStatus, string> = {
  pending: 'default',
  active: 'processing',
  paused: 'warning',
  completed: 'success',
}

const projectLabel: Record<ProjectStatus, string> = {
  pending: '待开始',
  active: '进行中',
  paused: '已暂停',
  completed: '已完成',
}

const milestoneColor: Record<MilestoneStatus, string> = {
  pending: 'default',
  active: 'processing',
  completed: 'success',
  review: 'purple',
}

const milestoneLabel: Record<MilestoneStatus, string> = {
  pending: '待开始',
  active: '进行中',
  completed: '已完成',
  review: '待验收',
}

export function ProjectStatusTag({ status }: { status: ProjectStatus }) {
  return <Tag color={projectColor[status]}>{projectLabel[status]}</Tag>
}

export function MilestoneStatusTag({ status }: { status: MilestoneStatus }) {
  return <Tag color={milestoneColor[status]}>{milestoneLabel[status]}</Tag>
}
