import { Button, Input, Popconfirm, Select, Space, Table, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { Archive, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AmountDisplay } from '../../components/AmountDisplay'
import { MilestoneProgressBar } from '../../components/MilestoneProgress'
import { PaymentProgress } from '../../components/PaymentProgress'
import { ProjectStatusTag } from '../../components/StatusTag'
import { useProjects } from '../../hooks/useProjects'
import { useProjectStore } from '../../stores/projectStore'
import type { Project, ProjectStatus } from '../../types'
import { daysFromNow, isDeadlineSoon } from '../../utils/format'

type SortKey = 'createdAt' | 'deadline' | 'totalAmount'

export default function ProjectsPage() {
  const navigate = useNavigate()
  const { projects, clientMap } = useProjects()
  const archiveProject = useProjectStore((s) => s.archiveProject)
  const deleteProject = useProjectStore((s) => s.deleteProject)

  const [status, setStatus] = useState<ProjectStatus | 'all'>('all')
  const [clientId, setClientId] = useState<string | 'all'>('all')
  const [keyword, setKeyword] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('createdAt')

  const clientOptions = useMemo(
    () =>
      Object.values(clientMap)
        .filter((c) => !c.archived)
        .map((c) => ({ label: c.name, value: c.id })),
    [clientMap],
  )

  const filtered = useMemo(() => {
    let rows = projects.filter((p) => !p.archived)
    if (status !== 'all') rows = rows.filter((p) => p.status === status)
    if (clientId !== 'all') rows = rows.filter((p) => p.clientId === clientId)
    if (keyword.trim()) {
      const k = keyword.trim().toLowerCase()
      rows = rows.filter((p) => p.name.toLowerCase().includes(k))
    }
    rows = [...rows].sort((a, b) => {
      if (sortKey === 'createdAt') return b.createdAt.localeCompare(a.createdAt)
      if (sortKey === 'deadline') return a.deadline.localeCompare(b.deadline)
      return b.totalAmount - a.totalAmount
    })
    return rows
  }, [projects, status, clientId, keyword, sortKey])

  const columns: ColumnsType<Project> = [
    {
      title: '项目名称',
      dataIndex: 'name',
      render: (v: string, r) => (
        <Button type="link" className="!px-0" onClick={() => navigate(`/projects/${r.id}`)}>
          {v}
        </Button>
      ),
    },
    {
      title: '客户',
      dataIndex: 'clientId',
      render: (id: string) => clientMap[id]?.name ?? '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (s: ProjectStatus) => <ProjectStatusTag status={s} />,
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      render: (n: number) => <AmountDisplay value={n} />,
    },
    {
      title: '已收款',
      key: 'paid',
      render: (_, r) => {
        const paid = r.milestones.filter((m) => m.paidAt).reduce((s, m) => s + m.amount, 0)
        const pct = r.totalAmount ? Math.round((paid / r.totalAmount) * 100) : 0
        return (
          <div className="min-w-[140px]">
            <AmountDisplay value={paid} />
            <Typography.Text type="secondary" className="ml-2 text-xs">
              {pct}%
            </Typography.Text>
          </div>
        )
      },
    },
    {
      title: '里程碑进度',
      key: 'prog',
      render: (_, r) => <MilestoneProgressBar project={r} />,
    },
    {
      title: '截止日期',
      dataIndex: 'deadline',
      render: (d: string) => {
        const rel = daysFromNow(d)
        const soon = isDeadlineSoon(d)
        return (
          <Typography.Text type={soon ? 'warning' : undefined} strong={soon}>
            {rel}
          </Typography.Text>
        )
      },
    },
    {
      title: '收款进度',
      key: 'payprog',
      width: 220,
      render: (_, r) => <PaymentProgress project={r} />,
    },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 200,
      render: (_, r) => (
        <Space size="small">
          <Button size="small" icon={<Pencil size={14} />} onClick={() => navigate(`/projects/${r.id}/edit`)}>
            编辑
          </Button>
          <Popconfirm title="归档该项目？" onConfirm={() => archiveProject(r.id, true)}>
            <Button size="small" icon={<Archive size={14} />}>
              归档
            </Button>
          </Popconfirm>
          <Popconfirm title="确认删除？此操作不可恢复" okButtonProps={{ danger: true }} onConfirm={() => deleteProject(r.id)}>
            <Button size="small" danger icon={<Trash2 size={14} />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Typography.Title level={3} className="!mb-0">
          项目列表
        </Typography.Title>
        <Button type="primary" icon={<Plus size={16} />} onClick={() => navigate('/projects/new')}>
          新建项目
        </Button>
      </div>

      <Space wrap className="w-full">
        <Select
          value={status}
          onChange={setStatus}
          style={{ width: 160 }}
          options={[
            { label: '全部状态', value: 'all' },
            { label: '待开始', value: 'pending' },
            { label: '进行中', value: 'active' },
            { label: '已暂停', value: 'paused' },
            { label: '已完成', value: 'completed' },
          ]}
        />
        <Select
          value={clientId}
          onChange={setClientId}
          style={{ width: 220 }}
          options={[{ label: '全部客户', value: 'all' }, ...clientOptions]}
        />
        <Input.Search allowClear placeholder="按项目名称搜索" onSearch={setKeyword} onChange={(e) => setKeyword(e.target.value)} style={{ width: 260 }} />
        <Select
          value={sortKey}
          onChange={setSortKey}
          style={{ width: 180 }}
          options={[
            { label: '排序：创建时间', value: 'createdAt' },
            { label: '排序：截止日期', value: 'deadline' },
            { label: '排序：金额', value: 'totalAmount' },
          ]}
        />
      </Space>

      <Table<Project>
        rowKey="id"
        locale={{ emptyText: '暂无项目，试试新建一个吧' }}
        scroll={{ x: 1280 }}
        dataSource={filtered}
        columns={columns}
      />
    </div>
  )
}
