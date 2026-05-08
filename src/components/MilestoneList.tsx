import { Collapse, Typography } from 'antd'
import type { Milestone } from '../types'
import { formatDateCN } from '../utils/format'
import { AmountDisplay } from './AmountDisplay'
import { MilestoneStatusTag } from './StatusTag'

export function MilestoneCollapseList({ milestones }: { milestones: Milestone[] }) {
  if (milestones.length === 0) {
    return <Typography.Text type="secondary">暂无里程碑</Typography.Text>
  }
  return (
    <Collapse
      items={milestones.map((m) => ({
        key: m.id,
        label: (
          <span className="flex flex-wrap items-center gap-2">
            <strong>{m.name}</strong>
            <MilestoneStatusTag status={m.status} />
            <AmountDisplay value={m.amount} />
            <Typography.Text type="secondary">{formatDateCN(m.expectedDate)}</Typography.Text>
          </span>
        ),
        children: (
          <div className="space-y-1 text-sm">
            {m.description ? <p>{m.description}</p> : null}
            <p className="text-gray-500">
              计划完成：{formatDateCN(m.expectedDate)}
              {m.completedDate ? ` · 实际完成：${formatDateCN(m.completedDate)}` : ''}
              {m.paidAt ? ` · 已到账：${formatDateCN(m.paidAt)}` : ' · 未到账'}
            </p>
          </div>
        ),
      }))}
    />
  )
}
