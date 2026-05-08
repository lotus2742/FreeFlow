import { Button, Card, Col, List, Row, Statistic, Typography } from 'antd'
import dayjs from 'dayjs'
import ReactECharts from 'echarts-for-react'
import { Plus } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ProjectStatusTag } from '../../components/StatusTag'
import { useFinance } from '../../hooks/useFinance'
import { useProjects } from '../../hooks/useProjects'
import { formatCurrency, formatDateCN, hoursThisWeek } from '../../utils/format'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { projects, clientMap } = useProjects()
  const { monthIncomeSeries } = useFinance()

  const activeCount = useMemo(() => projects.filter((p) => p.status === 'active' && !p.archived).length, [projects])

  const month = dayjs().format('YYYY-MM')
  const { monthReceived, monthPending } = useMemo(() => {
    let received = 0
    let pending = 0
    for (const p of projects) {
      for (const m of p.milestones) {
        if (m.paidAt && dayjs(m.paidAt).format('YYYY-MM') === month) received += m.amount
        else if (!m.paidAt && dayjs(m.expectedDate).format('YYYY-MM') === month) pending += m.amount
      }
    }
    return { monthReceived: received, monthPending: pending }
  }, [projects, month])

  const { todoMilestones, pendingMilestoneCount } = useMemo(() => {
    const rows: { projectName: string; name: string; date: string; projectId: string }[] = []
    for (const p of projects) {
      if (p.archived) continue
      for (const m of p.milestones) {
        if (m.status !== 'completed') rows.push({ projectName: p.name, name: m.name, date: m.expectedDate, projectId: p.id })
      }
    }
    rows.sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf())
    return { todoMilestones: rows.slice(0, 3), pendingMilestoneCount: rows.length }
  }, [projects])

  const recentProjects = useMemo(() => {
    return [...projects]
      .filter((p) => !p.archived)
      .sort((a, b) => dayjs(b.updatedAt).valueOf() - dayjs(a.updatedAt).valueOf())
      .slice(0, 3)
  }, [projects])

  const nextMilestoneDate = (projectId: string) => {
    const p = projects.find((x) => x.id === projectId)
    if (!p) return '-'
    const upcoming = [...p.milestones]
      .filter((m) => m.status !== 'completed')
      .sort((a, b) => dayjs(a.expectedDate).valueOf() - dayjs(b.expectedDate).valueOf())[0]
    return upcoming ? formatDateCN(upcoming.expectedDate) : '-'
  }

  const weekHours = useMemo(() => {
    const logs = projects.flatMap((p) => p.timeLogs)
    return hoursThisWeek(logs)
  }, [projects])

  const weeklyEstimate = useMemo(() => {
    const actives = projects.filter((p) => p.status === 'active' && !p.archived)
    if (actives.length === 0) return 0
    const est = actives.reduce((s, p) => {
      const done = p.timeLogs.reduce((x, l) => x + l.hours, 0)
      const remain = Math.max(0, p.estimatedHours - done)
      const weeks = Math.max(1, Math.ceil(dayjs(p.deadline).diff(dayjs(), 'day') / 7))
      return s + remain / weeks
    }, 0)
    return Math.round(est)
  }, [projects])

  const lineOption = useMemo(() => {
    const { labels, received } = monthIncomeSeries(6)
    return {
      color: ['#4F46E5'],
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 16, top: 24, bottom: 28 },
      xAxis: { type: 'category', data: labels, boundaryGap: false },
      yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `¥${v / 1000}k` } },
      series: [{ name: '已到账', type: 'line', smooth: true, areaStyle: { opacity: 0.08 }, data: received }],
    }
  }, [monthIncomeSeries])

  const pieOption = useMemo(() => {
    const counts = { pending: 0, active: 0, paused: 0, completed: 0 }
    for (const p of projects) {
      if (p.archived) continue
      counts[p.status] += 1
    }
    return {
      color: ['#9CA3AF', '#3B82F6', '#F59E0B', '#10B981'],
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [
        {
          type: 'pie',
          radius: ['36%', '62%'],
          data: [
            { name: '待开始', value: counts.pending },
            { name: '进行中', value: counts.active },
            { name: '已暂停', value: counts.paused },
            { name: '已完成', value: counts.completed },
          ],
        },
      ],
    }
  }, [projects])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Typography.Title level={3} className="!mb-1">
            仪表盘
          </Typography.Title>
          <Typography.Text type="secondary">接单全流程一览：客户 → 排期 → 里程碑 → 收款</Typography.Text>
        </div>
        <Button type="primary" icon={<Plus size={16} />} onClick={() => navigate('/projects/new')}>
          快速创建项目
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="进行中项目" value={activeCount} suffix="个" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Typography.Text type="secondary">本月收入（已到账 / 待到账）</Typography.Text>
            <Typography.Title level={4} className="!mb-1 !mt-1">
              {formatCurrency(monthReceived)} / {formatCurrency(monthPending)}
            </Typography.Title>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="待交付里程碑" value={pendingMilestoneCount} suffix="项" />
            <Typography.Text type="secondary" className="mt-1 block text-xs">
              下方列表展示最早到期的 3 条
            </Typography.Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="本周工时" value={weekHours} suffix="h 记录" />
            <Typography.Text type="secondary" className="mt-2 block text-xs">
              本周预估剩余分配约 {weeklyEstimate} h（按截止日期均摊）
            </Typography.Text>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="月度收入趋势（近6个月 · 已到账）">
            <ReactECharts option={lineOption} style={{ height: 320 }} notMerge lazyUpdate />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="项目状态分布">
            <ReactECharts option={pieOption} style={{ height: 320 }} notMerge lazyUpdate />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="最近项目">
            <List
              locale={{ emptyText: '暂无项目' }}
              dataSource={recentProjects}
              renderItem={(p) => (
                <List.Item className="cursor-pointer hover:bg-gray-50" onClick={() => navigate(`/projects/${p.id}`)}>
                  <div className="flex w-full items-center justify-between gap-2">
                    <div>
                      <Typography.Text strong>{p.name}</Typography.Text>
                      <div className="text-xs text-gray-500">
                        客户：{clientMap[p.clientId]?.name ?? '-'} · 下次里程碑 {nextMilestoneDate(p.id)}
                      </div>
                    </div>
                    <ProjectStatusTag status={p.status} />
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="近期待办里程碑">
            <List
              locale={{ emptyText: '暂无待办里程碑' }}
              dataSource={todoMilestones}
              renderItem={(m) => (
                <List.Item className="cursor-pointer hover:bg-gray-50" onClick={() => navigate(`/projects/${m.projectId}`)}>
                  <div>
                    <Typography.Text strong>{m.projectName}</Typography.Text>
                    <div className="text-sm text-gray-600">
                      {m.name} · 截止 {formatDateCN(m.date)}
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
