import { Button, Card, Descriptions, Space, Table, Typography } from 'antd'
import { ArrowLeft } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ProjectStatusTag } from '../../components/StatusTag'
import { paidAmountForProject } from '../../hooks/useFinance'
import { useProjects } from '../../hooks/useProjects'
import { formatCurrency, formatDateCN } from '../../utils/format'

export default function ClientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { projects, clients } = useProjects()

  const client = useMemo(() => clients.find((c) => c.id === id), [clients, id])
  const related = useMemo(() => projects.filter((p) => p.clientId === id), [projects, id])

  const revenue = useMemo(() => related.reduce((s, p) => s + paidAmountForProject(p), 0), [related])

  if (!client) {
    return (
      <Card>
        <Typography.Text type="danger">未找到客户</Typography.Text>
        <Button className="ml-3" onClick={() => navigate('/clients')}>
          返回
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Space>
        <Button icon={<ArrowLeft size={16} />} onClick={() => navigate('/clients')}>
          返回
        </Button>
        <Typography.Title level={3} className="!mb-0">
          {client.name}
        </Typography.Title>
      </Space>

      <Card title="基本信息">
        <Descriptions column={2}>
          <Descriptions.Item label="联系人">{client.contact}</Descriptions.Item>
          <Descriptions.Item label="手机">{client.phone}</Descriptions.Item>
          <Descriptions.Item label="邮箱">{client.email}</Descriptions.Item>
          <Descriptions.Item label="来源">{client.source}</Descriptions.Item>
          <Descriptions.Item label="平台 ID">{client.sourceId || '-'}</Descriptions.Item>
          <Descriptions.Item label="备注" span={2}>
            {client.notes || '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="收款汇总">
        <Typography.Title level={4}>累计已到账 {formatCurrency(revenue)}</Typography.Title>
        <Typography.Text type="secondary">统计自关联项目中已标记到账的里程碑金额</Typography.Text>
      </Card>

      <Card title="关联项目">
        <Table
          rowKey="id"
          locale={{ emptyText: '暂无项目' }}
          dataSource={related}
          columns={[
            {
              title: '项目名称',
              dataIndex: 'name',
              render: (v, r) => (
                <Button type="link" className="!px-0" onClick={() => navigate(`/projects/${r.id}`)}>
                  {v}
                </Button>
              ),
            },
            {
              title: '状态',
              dataIndex: 'status',
              render: (s) => <ProjectStatusTag status={s} />,
            },
            {
              title: '总金额',
              dataIndex: 'totalAmount',
              render: (n: number) => formatCurrency(n),
            },
            {
              title: '已到账',
              key: 'paid',
              render: (_, r) => formatCurrency(paidAmountForProject(r)),
            },
            {
              title: '截止日期',
              dataIndex: 'deadline',
              render: (d: string) => formatDateCN(d),
            },
          ]}
        />
      </Card>
    </div>
  )
}
