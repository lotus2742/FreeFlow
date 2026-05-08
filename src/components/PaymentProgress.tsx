import { Progress, Typography } from 'antd'
import type { Project } from '../types'
import { AmountDisplay } from './AmountDisplay'

export function PaymentProgress({ project }: { project: Project }) {
  const paid = project.milestones.filter((m) => m.paidAt).reduce((s, m) => s + m.amount, 0)
  const pct = project.totalAmount ? Math.min(100, Math.round((paid / project.totalAmount) * 100)) : 0
  return (
    <div className="flex w-full flex-col gap-1">
      <Progress percent={pct} strokeColor="#10B981" />
      <Typography.Text type="secondary" className="text-xs">
        已收款 <AmountDisplay value={paid} /> / <AmountDisplay value={project.totalAmount} />
      </Typography.Text>
    </div>
  )
}
