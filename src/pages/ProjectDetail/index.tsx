import {
  App,
  Button,
  Card,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Progress,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Timeline,
  Typography,
} from 'antd'
import dayjs from 'dayjs'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useNavigate, useParams } from 'react-router-dom'
import { MilestoneCollapseList } from '../../components/MilestoneList'
import { PaymentProgress } from '../../components/PaymentProgress'
import { ProjectStatusTag } from '../../components/StatusTag'
import { useProjects } from '../../hooks/useProjects'
import { useProjectStore } from '../../stores/projectStore'
import type { Milestone, MilestoneStatus } from '../../types'
import { formatCurrency, formatDateCN, hoursThisWeek } from '../../utils/format'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { projects, clientMap } = useProjects()
  const addMilestone = useProjectStore((s) => s.addMilestone)
  const deleteMilestone = useProjectStore((s) => s.deleteMilestone)
  const completeMilestone = useProjectStore((s) => s.completeMilestone)
  const addTimeLog = useProjectStore((s) => s.addTimeLog)
  const deleteTimeLog = useProjectStore((s) => s.deleteTimeLog)
  const updateNotes = useProjectStore((s) => s.updateNotes)

  const project = useMemo(() => projects.find((p) => p.id === id), [projects, id])

  const [completeOpen, setCompleteOpen] = useState<{ milestoneId: string } | null>(null)
  const [completeDate, setCompleteDate] = useState(dayjs())
  const [msModalOpen, setMsModalOpen] = useState(false)
  const [msForm] = Form.useForm()
  const [logModalOpen, setLogModalOpen] = useState(false)
  const [logForm] = Form.useForm()

  const notesSaveTimer = useRef<number | undefined>(undefined)
  const [notesDraft, setNotesDraft] = useState('')

  useEffect(() => {
    if (project) setNotesDraft(project.notes)
  }, [project?.id, project?.notes])

  if (!project) {
    return (
      <Card>
        <Typography.Text type="danger">未找到项目</Typography.Text>
        <Button className="ml-3" onClick={() => navigate('/projects')}>
          返回列表
        </Button>
      </Card>
    )
  }

  const paid = project.milestones.filter((m) => m.paidAt).reduce((s, m) => s + m.amount, 0)
  const milePct = project.milestones.length
    ? Math.round((project.milestones.filter((m) => m.status === 'completed').length / project.milestones.length) * 100)
    : 0

  const totalLogged = project.timeLogs.reduce((s, l) => s + l.hours, 0)
  const days = Math.max(1, dayjs(project.deadline).diff(dayjs(project.startDate), 'day'))
  const avgDaily = totalLogged / days

  const onNotesChange = (v: string) => {
    setNotesDraft(v)
    window.clearTimeout(notesSaveTimer.current)
    notesSaveTimer.current = window.setTimeout(() => {
      updateNotes(project.id, v)
      message.success('备注已自动保存', 1)
    }, 600)
  }

  return (
    <div className="space-y-4">
      <Space wrap>
        <Button onClick={() => navigate('/projects')}>返回列表</Button>
        <Button type="primary" icon={<Pencil size={16} />} onClick={() => navigate(`/projects/${project.id}/edit`)}>
          编辑项目
        </Button>
      </Space>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Typography.Title level={3} className="!mb-2">
              {project.name}
            </Typography.Title>
            <Space wrap>
              <ProjectStatusTag status={project.status} />
              <Tag>客户：{clientMap[project.clientId]?.name ?? '-'}</Tag>
              <Tag>周期：{formatDateCN(project.startDate)} — {formatDateCN(project.deadline)}</Tag>
            </Space>
          </div>
          <div className="min-w-[240px] flex-1">
            <Typography.Text type="secondary">收款进度</Typography.Text>
            <PaymentProgress project={project} />
            <Typography.Text type="secondary" className="mt-2 block">
              里程碑完成 {milePct}%
            </Typography.Text>
            <Progress percent={milePct} />
            <Typography.Text type="secondary" className="mt-2 block text-xs">
              总金额 {formatCurrency(project.totalAmount)} · 已到账 {formatCurrency(paid)}
            </Typography.Text>
          </div>
        </div>
      </Card>

      <Tabs
        items={[
          {
            key: 'overview',
            label: '概览',
            children: (
              <Card>
                <Typography.Title level={5}>项目描述</Typography.Title>
                <Typography.Paragraph>{project.description || '暂无描述'}</Typography.Paragraph>
                <Divider />
                <Typography.Title level={5}>技术栈</Typography.Title>
                <Space wrap>
                  {project.techStack.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </Space>
                <Divider />
                <Typography.Title level={5}>时间线</Typography.Title>
                <Timeline
                  items={[
                    { children: `开始 ${formatDateCN(project.startDate)}` },
                    {
                      color: 'blue',
                      children: `今天 ${formatDateCN(dayjs().format('YYYY-MM-DD'))}`,
                    },
                    { children: `截止 ${formatDateCN(project.deadline)}` },
                  ]}
                />
                <Divider />
                <Typography.Title level={5}>收款与里程碑</Typography.Title>
                <MilestoneCollapseList milestones={project.milestones} />
              </Card>
            ),
          },
          {
            key: 'milestones',
            label: '里程碑',
            children: (
              <Card>
                <Space className="mb-4">
                  <Button type="primary" icon={<Plus size={16} />} onClick={() => setMsModalOpen(true)}>
                    添加里程碑
                  </Button>
                </Space>
                <Table
                  rowKey="id"
                  locale={{ emptyText: '暂无里程碑' }}
                  dataSource={project.milestones}
                  columns={[
                    { title: '名称', dataIndex: 'name' },
                    {
                      title: '金额',
                      dataIndex: 'amount',
                      render: (n: number) => formatCurrency(n),
                    },
                    {
                      title: '预计日期',
                      dataIndex: 'expectedDate',
                      render: (d: string) => formatDateCN(d),
                    },
                    {
                      title: '状态',
                      dataIndex: 'status',
                      render: (s: MilestoneStatus) => {
                        const map: Record<MilestoneStatus, string> = {
                          pending: '待开始',
                          active: '进行中',
                          review: '待验收',
                          completed: '已完成',
                        }
                        return map[s]
                      },
                    },
                    {
                      title: '到账',
                      dataIndex: 'paidAt',
                      render: (d: string | null) => (d ? formatDateCN(d) : '未到账'),
                    },
                    {
                      title: '操作',
                      key: 'actions',
                      render: (_: unknown, m: Milestone) => (
                        <Space>
                          <Button
                            size="small"
                            disabled={m.status === 'completed'}
                            onClick={() => {
                              setCompleteOpen({ milestoneId: m.id })
                              setCompleteDate(dayjs())
                            }}
                          >
                            标记完成
                          </Button>
                          <Popconfirm title="确认删除？" onConfirm={() => deleteMilestone(project.id, m.id)}>
                            <Button size="small" danger icon={<Trash2 size={14} />}>
                              删除
                            </Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                />
              </Card>
            ),
          },
          {
            key: 'time',
            label: '工时',
            children: (
              <Card>
                <Space className="mb-4" wrap>
                  <Button type="primary" icon={<Plus size={16} />} onClick={() => setLogModalOpen(true)}>
                    添加工时
                  </Button>
                  <Typography.Text type="secondary">
                    总工时 {totalLogged} h · 日均约 {avgDaily.toFixed(2)} h · 本周已记 {hoursThisWeek(project.timeLogs)} h
                  </Typography.Text>
                </Space>
                <Table
                  rowKey="id"
                  locale={{ emptyText: '暂无工时记录' }}
                  dataSource={[...project.timeLogs].sort((a, b) => b.date.localeCompare(a.date))}
                  columns={[
                    { title: '日期', dataIndex: 'date', render: (d: string) => formatDateCN(d) },
                    { title: '时长', dataIndex: 'hours', render: (h: number) => `${h} h` },
                    { title: '说明', dataIndex: 'description' },
                    {
                      title: '操作',
                      key: 'act',
                      render: (_, row) => (
                        <Popconfirm title="删除该记录？" onConfirm={() => deleteTimeLog(project.id, row.id)}>
                          <Button size="small" danger>
                            删除
                          </Button>
                        </Popconfirm>
                      ),
                    },
                  ]}
                />
              </Card>
            ),
          },
          {
            key: 'notes',
            label: '备注',
            children: (
              <Card>
                <Typography.Text type="secondary">支持 Markdown，停止输入约 0.6s 后自动保存</Typography.Text>
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  <Input.TextArea rows={16} value={notesDraft} onChange={(e) => onNotesChange(e.target.value)} />
                  <div className="max-w-none rounded border border-gray-100 bg-white p-4 text-sm leading-relaxed">
                    <ReactMarkdown>{notesDraft || '*暂无内容*'}</ReactMarkdown>
                  </div>
                </div>
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title="标记里程碑完成"
        open={Boolean(completeOpen)}
        onCancel={() => setCompleteOpen(null)}
        onOk={() => {
          if (!completeOpen) return
          completeMilestone(project.id, completeOpen.milestoneId, completeDate.format('YYYY-MM-DD'))
          message.success('已更新里程碑状态')
          setCompleteOpen(null)
        }}
      >
        <Typography.Paragraph>请填写实际完成日期</Typography.Paragraph>
        <DatePicker className="w-full" value={completeDate} onChange={(d) => d && setCompleteDate(d)} />
      </Modal>

      <Modal
        title="添加里程碑"
        open={msModalOpen}
        onCancel={() => setMsModalOpen(false)}
        onOk={() => {
          msForm.validateFields().then((vals) => {
            addMilestone(project.id, {
              name: vals.name,
              amount: Number(vals.amount),
              expectedDate: vals.expectedDate.format('YYYY-MM-DD'),
              completedDate: null,
              paidAt: null,
              status: vals.status,
              description: vals.description ?? '',
            })
            message.success('里程碑已添加')
            setMsModalOpen(false)
            msForm.resetFields()
          })
        }}
      >
        <Form form={msForm} layout="vertical" initialValues={{ status: 'pending' }}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="amount" label="金额" rules={[{ required: true }]}>
            <InputNumber min={0} className="w-full" />
          </Form.Item>
          <Form.Item name="expectedDate" label="预计完成" rules={[{ required: true }]}>
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select
              options={[
                { label: '待开始', value: 'pending' },
                { label: '进行中', value: 'active' },
                { label: '待验收', value: 'review' },
                { label: '已完成', value: 'completed' },
              ]}
            />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="添加工时"
        open={logModalOpen}
        onCancel={() => setLogModalOpen(false)}
        onOk={() => {
          logForm.validateFields().then((vals) => {
            addTimeLog(project.id, {
              date: vals.date.format('YYYY-MM-DD'),
              hours: Number(vals.hours),
              description: vals.description ?? '',
            })
            message.success('已记录工时')
            setLogModalOpen(false)
            logForm.resetFields()
          })
        }}
      >
        <Form form={logForm} layout="vertical">
          <Form.Item name="date" label="日期" rules={[{ required: true }]} initialValue={dayjs()}>
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item name="hours" label="时长（小时）" rules={[{ required: true }]}>
            <InputNumber min={0} step={0.5} className="w-full" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
