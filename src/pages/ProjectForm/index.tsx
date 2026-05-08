import {
  App,
  Button,
  Card,
  ColorPicker,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Space,
  Typography,
} from 'antd'
import dayjs from 'dayjs'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CLIENT_SOURCES, TECH_STACK_OPTIONS } from '../../constants'
import { useClientStore } from '../../stores/clientStore'
import { useProjectStore } from '../../stores/projectStore'
import { useSettingsStore } from '../../stores/settingsStore'
import type { Milestone, MilestoneStatus, PaymentType, ProjectStatus } from '../../types'
import { createId } from '../../utils/id'

type MilestoneForm = {
  id?: string
  name: string
  amount: number | null
  expectedDate: dayjs.Dayjs | null
  status: MilestoneStatus
  completedDate: dayjs.Dayjs | null
  paidAt: dayjs.Dayjs | null
  description?: string
}

export default function ProjectFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const clients = useClientStore((s) => s.clients)
  const addClient = useClientStore((s) => s.addClient)
  const addProject = useProjectStore((s) => s.addProject)
  const updateProject = useProjectStore((s) => s.updateProject)
  const projects = useProjectStore((s) => s.projects)
  const defaultMilestonesTpl = useSettingsStore((s) => s.defaultMilestones)

  const [clientModalOpen, setClientModalOpen] = useState(false)
  const [clientForm] = Form.useForm()

  const editing = Boolean(id)
  const existing = useMemo(() => projects.find((p) => p.id === id), [projects, id])

  useEffect(() => {
    if (!editing) {
      form.setFieldsValue({
        paymentType: 'milestone',
        status: 'pending',
        techStack: [],
        milestones: defaultMilestoneRows(defaultMilestonesTpl, 48000),
        totalAmount: 48000,
        color: '#4F46E5',
        startDate: dayjs(),
        deadline: dayjs().add(30, 'day'),
        estimatedHours: 40,
      })
      return
    }
    if (!existing) return
    form.setFieldsValue({
      name: existing.name,
      description: existing.description,
      clientId: existing.clientId,
      techStack: existing.techStack,
      totalAmount: existing.totalAmount,
      paymentType: existing.paymentType,
      status: existing.status,
      startDate: dayjs(existing.startDate),
      deadline: dayjs(existing.deadline),
      estimatedHours: existing.estimatedHours,
      color: existing.color,
      milestones: existing.milestones.map((m) => ({
        id: m.id,
        name: m.name,
        amount: m.amount,
        expectedDate: dayjs(m.expectedDate),
        status: m.status,
        completedDate: m.completedDate ? dayjs(m.completedDate) : null,
        paidAt: m.paidAt ? dayjs(m.paidAt) : null,
        description: m.description,
      })),
    })
  }, [editing, existing, form, defaultMilestonesTpl])

  const paymentType: PaymentType | undefined = Form.useWatch('paymentType', form)
  const totalAmount: number | undefined = Form.useWatch('totalAmount', form)

  useEffect(() => {
    if (paymentType === 'full' && totalAmount != null && Number.isFinite(totalAmount)) {
      const ms: MilestoneForm[] = form.getFieldValue('milestones') ?? []
      if (ms.length !== 1) {
        form.setFieldValue('milestones', [
          {
            id: createId(),
            name: '全款',
            amount: totalAmount,
            expectedDate: form.getFieldValue('deadline') ?? dayjs().add(30, 'day'),
            status: 'pending',
            completedDate: null,
            paidAt: null,
            description: '',
          },
        ])
      } else {
        const next = [...ms]
        next[0] = { ...next[0], name: next[0].name || '全款', amount: totalAmount }
        form.setFieldValue('milestones', next)
      }
    }
  }, [paymentType, totalAmount, form])

  const applyTemplate = () => {
    const amt = Number(form.getFieldValue('totalAmount') ?? 0)
    form.setFieldValue('milestones', defaultMilestoneRows(defaultMilestonesTpl, amt))
    message.success('已套用默认里程碑模板')
  }

  const onFinish = (v: Record<string, unknown>) => {
    const pid = id ?? createId()
    const milestones: Milestone[] = (v.milestones as MilestoneForm[]).map((m) => ({
      id: m.id ?? createId(),
      projectId: pid,
      name: m.name,
      amount: Number(m.amount ?? 0),
      expectedDate: (m.expectedDate ?? dayjs()).format('YYYY-MM-DD'),
      completedDate: m.completedDate ? m.completedDate.format('YYYY-MM-DD') : null,
      paidAt: m.paidAt ? m.paidAt.format('YYYY-MM-DD') : null,
      status: m.status,
      description: m.description ?? '',
    }))

    const payload = {
      name: String(v.name),
      description: String(v.description ?? ''),
      clientId: String(v.clientId),
      techStack: (v.techStack as string[]) ?? [],
      totalAmount: Number(v.totalAmount ?? 0),
      paymentType: v.paymentType as PaymentType,
      status: v.status as ProjectStatus,
      startDate: (v.startDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      deadline: (v.deadline as dayjs.Dayjs).format('YYYY-MM-DD'),
      estimatedHours: Number(v.estimatedHours ?? 0),
      color: normalizeColor(v.color),
      milestones,
      timeLogs: existing?.timeLogs ?? [],
      notes: existing?.notes ?? '',
      archived: existing?.archived ?? false,
    }

    if (editing && existing) {
      updateProject(existing.id, payload)
      message.success('项目已更新')
      navigate(`/projects/${existing.id}`)
    } else {
      const p = addProject(payload)
      message.success('项目已创建')
      navigate(`/projects/${p.id}`)
    }
  }

  if (editing && !existing) {
    return (
      <Card>
        <Typography.Text type="danger">未找到项目</Typography.Text>
        <Button className="ml-3" onClick={() => navigate('/projects')}>
          返回列表
        </Button>
      </Card>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Space>
        <Button icon={<ArrowLeft size={16} />} onClick={() => navigate(-1)}>
          返回
        </Button>
        <Typography.Title level={3} className="!mb-0">
          {editing ? '编辑项目' : '新建项目'}
        </Typography.Title>
      </Space>

      <Card>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input maxLength={120} />
          </Form.Item>

          <Form.Item name="clientId" label="客户" rules={[{ required: true, message: '请选择客户' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={clients.filter((c) => !c.archived).map((c) => ({ label: c.name, value: c.id }))}
              dropdownRender={(menu) => (
                <div>
                  {menu}
                  <Button type="link" block onClick={() => setClientModalOpen(true)}>
                    + 快速新建客户
                  </Button>
                </div>
              )}
            />
          </Form.Item>

          <Form.Item name="description" label="项目描述">
            <Input.TextArea rows={4} maxLength={500} showCount />
          </Form.Item>

          <Form.Item name="techStack" label="技术栈" rules={[{ required: true, message: '请选择技术栈' }]}>
            <Select mode="multiple" options={TECH_STACK_OPTIONS.map((t) => ({ label: t, value: t }))} />
          </Form.Item>

          <Space wrap className="w-full">
            <Form.Item name="totalAmount" label="总金额（元）" rules={[{ required: true, message: '请输入总金额' }]}>
              <InputNumber min={0} className="!w-48" />
            </Form.Item>
            <Form.Item name="estimatedHours" label="预计工时（小时）">
              <InputNumber min={0} className="!w-48" />
            </Form.Item>
            <Form.Item name="color" label="标识颜色" getValueFromEvent={(c) => (typeof c === 'string' ? c : c?.toHexString?.() ?? '#4F46E5')}>
              <ColorPicker format="hex" />
            </Form.Item>
          </Space>

          <Form.Item name="paymentType" label="付款方式" rules={[{ required: true }]}>
            <Radio.Group>
              <Radio value="full">整包</Radio>
              <Radio value="milestone">分期</Radio>
            </Radio.Group>
          </Form.Item>

          <Space wrap className="w-full">
            <Form.Item name="status" label="状态" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: '待开始', value: 'pending' },
                  { label: '进行中', value: 'active' },
                  { label: '已暂停', value: 'paused' },
                  { label: '已完成', value: 'completed' },
                ]}
              />
            </Form.Item>
            <Form.Item name="startDate" label="开始日期" rules={[{ required: true }]}>
              <DatePicker className="!w-48" />
            </Form.Item>
            <Form.Item name="deadline" label="截止日期" rules={[{ required: true }]}>
              <DatePicker className="!w-48" />
            </Form.Item>
          </Space>

          {paymentType === 'milestone' ? (
            <Card size="small" title="里程碑" extra={<Button onClick={applyTemplate}>套用默认模板</Button>}>
              <Form.List name="milestones">
                {(fields, { add, remove }) => (
                  <div className="space-y-3">
                    {fields.map((field, index) => (
                      <Card key={field.key} size="small" type="inner" title={`里程碑 ${index + 1}`}>
                        <Space wrap className="w-full">
                          <Form.Item name={[field.name, 'name']} label="名称" rules={[{ required: true }]}>
                            <Input />
                          </Form.Item>
                          <Form.Item name={[field.name, 'amount']} label="金额" rules={[{ required: true }]}>
                            <InputNumber min={0} className="!w-36" />
                          </Form.Item>
                          <Form.Item name={[field.name, 'expectedDate']} label="预计完成" rules={[{ required: true }]}>
                            <DatePicker className="!w-40" />
                          </Form.Item>
                          <Form.Item name={[field.name, 'status']} label="状态" rules={[{ required: true }]}>
                            <Select
                              options={[
                                { label: '待开始', value: 'pending' },
                                { label: '进行中', value: 'active' },
                                { label: '待验收', value: 'review' },
                                { label: '已完成', value: 'completed' },
                              ]}
                            />
                          </Form.Item>
                        </Space>
                        <Form.Item name={[field.name, 'description']} label="任务描述">
                          <Input.TextArea rows={2} />
                        </Form.Item>
                        <Space wrap>
                          <Form.Item name={[field.name, 'completedDate']} label="实际完成日期">
                            <DatePicker className="!w-40" />
                          </Form.Item>
                          <Form.Item name={[field.name, 'paidAt']} label="到账日期">
                            <DatePicker className="!w-40" />
                          </Form.Item>
                        </Space>
                        <Button danger type="link" onClick={() => remove(field.name)}>
                          删除该里程碑
                        </Button>
                      </Card>
                    ))}
                    <Button type="dashed" block onClick={() => add(emptyMilestone())}>
                      添加里程碑
                    </Button>
                  </div>
                )}
              </Form.List>
            </Card>
          ) : null}

          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => navigate(-1)}>取消</Button>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
          </div>
        </Form>
      </Card>

      <Modal
        title="新建客户"
        open={clientModalOpen}
        onCancel={() => setClientModalOpen(false)}
        onOk={() => {
          clientForm.validateFields().then((vals) => {
            const c = addClient({
              name: vals.name,
              contact: vals.contact,
              phone: vals.phone,
              email: vals.email,
              source: vals.source,
              sourceId: vals.sourceId ?? '',
              notes: vals.notes ?? '',
            })
            form.setFieldValue('clientId', c.id)
            message.success('客户已创建')
            setClientModalOpen(false)
            clientForm.resetFields()
          })
        }}
      >
        <Form form={clientForm} layout="vertical">
          <Form.Item name="name" label="客户名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="contact" label="联系人" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="source" label="来源" rules={[{ required: true }]}>
            <Select options={CLIENT_SOURCES.map((s) => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="sourceId" label="平台 ID">
            <Input />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

function emptyMilestone(): MilestoneForm {
  return {
    id: createId(),
    name: '',
    amount: null,
    expectedDate: dayjs().add(7, 'day'),
    status: 'pending',
    completedDate: null,
    paidAt: null,
    description: '',
  }
}

function defaultMilestoneRows(tpl: { name: string; percentage: number }[], total: number): MilestoneForm[] {
  return tpl.map((t, i) => ({
    id: createId(),
    name: t.name,
    amount: Math.round((total * t.percentage) / 100),
    expectedDate: dayjs().add((i + 1) * 14, 'day'),
    status: 'pending',
    completedDate: null,
    paidAt: null,
    description: '',
  }))
}

function normalizeColor(v: unknown): string {
  if (typeof v === 'string' && v.startsWith('#')) return v
  if (v && typeof v === 'object' && 'toHexString' in v && typeof (v as { toHexString: () => string }).toHexString === 'function') {
    return (v as { toHexString: () => string }).toHexString()
  }
  return '#4F46E5'
}
