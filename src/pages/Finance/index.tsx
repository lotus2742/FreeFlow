import { App, Button, Card, Col, Row, Statistic, Table, Typography } from 'antd'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { MilestoneStatusTag } from '../../components/StatusTag'
import { useFinance } from '../../hooks/useFinance'
import { useProjectStore } from '../../stores/projectStore'
import { formatCurrency, formatDateCN } from '../../utils/format'

export default function FinancePage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const markMilestonePaid = useProjectStore((s) => s.markMilestonePaid)
  const {
    pendingMilestones,
    monthIncomeSeries,
    incomeByClientSource,
    projectAmountDistribution,
    totals,
  } = useFinance()

  const barOption = useMemo(() => {
    const { labels, received, pending } = monthIncomeSeries(12)
    return {
      color: ['#10B981', '#F59E0B'],
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0 },
      grid: { left: 40, right: 16, top: 24, bottom: 48 },
      xAxis: { type: 'category', data: labels },
      yAxis: { type: 'value' },
      series: [
        { name: '已到账', type: 'bar', stack: 'a', data: received },
        { name: '待到账（按预计月份）', type: 'bar', stack: 'a', data: pending },
      ],
    }
  }, [monthIncomeSeries])

  const pieSources = useMemo(
    () => ({
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['35%', '65%'],
          data: incomeByClientSource.map((x) => ({ name: x.name, value: x.value })),
        },
      ],
    }),
    [incomeByClientSource],
  )

  const pieAmountDist = useMemo(
    () => ({
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['35%', '65%'],
          data: projectAmountDistribution.map((x) => ({ name: x.name, value: x.value })),
        },
      ],
    }),
    [projectAmountDistribution],
  )

  return (
    <div className="space-y-4">
      <Typography.Title level={3}>财务总览</Typography.Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="本月已到账" value={totals.monthReceived} prefix="¥" precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="本年累计已到账" value={totals.yearReceived} prefix="¥" precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="待收款总额" value={totals.pendingTotal} prefix="¥" precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="项目均价（按列表）" value={totals.avgProjectAmount} prefix="¥" precision={2} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="月度收入（近12个月）">
            <ReactECharts option={barOption} style={{ height: 360 }} notMerge lazyUpdate />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="收入来源（按客户来源 · 已到账）">
            <ReactECharts option={pieSources} style={{ height: 320 }} notMerge lazyUpdate />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="项目金额分布（按项目总金额区间）">
            <ReactECharts option={pieAmountDist} style={{ height: 320 }} notMerge lazyUpdate />
          </Card>
        </Col>
      </Row>

      <Card title="待收款里程碑">
        <Table
          rowKey={(r) => `${r.projectId}-${r.milestone.id}`}
          locale={{ emptyText: '暂无待收款' }}
          dataSource={pendingMilestones}
          columns={[
            {
              title: '项目',
              key: 'p',
              render: (_, r) => (
                <Button type="link" className="!px-0" onClick={() => navigate(`/projects/${r.projectId}`)}>
                  {r.projectName}
                </Button>
              ),
            },
            { title: '里程碑', key: 'm', render: (_, r) => r.milestone.name },
            {
              title: '金额',
              key: 'a',
              render: (_, r) => formatCurrency(r.milestone.amount),
            },
            {
              title: '预计日期',
              key: 'd',
              render: (_, r) => formatDateCN(r.milestone.expectedDate),
            },
            {
              title: '状态',
              key: 's',
              render: (_, r) => <MilestoneStatusTag status={r.milestone.status} />,
            },
            {
              title: '操作',
              key: 'act',
              render: (_, r) => (
                <Button
                  type="primary"
                  size="small"
                  onClick={() => {
                    markMilestonePaid(r.projectId, r.milestone.id, new Date().toISOString().slice(0, 10))
                    message.success('已标记为到账')
                  }}
                >
                  标记已到账
                </Button>
              ),
            },
          ]}
        />
      </Card>
    </div>
  )
}
