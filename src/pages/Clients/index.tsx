import { App, Button, Form, Input, Modal, Popconfirm, Select, Space, Table, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { Pencil, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CLIENT_SOURCES } from '../../constants'
import { useClientStore } from '../../stores/clientStore'
import { useProjectStore } from '../../stores/projectStore'
import type { Client } from '../../types'
import { formatCurrency, formatDateCN } from '../../utils/format'

export default function ClientsPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const clients = useClientStore((s) => s.clients)
  const projects = useProjectStore((s) => s.projects)
  const addClient = useClientStore((s) => s.addClient)
  const updateClient = useClientStore((s) => s.updateClient)
  const archiveClient = useClientStore((s) => s.archiveClient)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [form] = Form.useForm()

  const stats = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number; last?: string }>()
    for (const c of clients) {
      map.set(c.id, { count: 0, revenue: 0, last: undefined })
    }
    for (const p of projects) {
      const cur = map.get(p.clientId) ?? { count: 0, revenue: 0 }
      cur.count += 1
      const paid = p.milestones.filter((m) => m.paidAt).reduce((s, m) => s + m.amount, 0)
      cur.revenue += paid
      const last = p.updatedAt
      if (!cur.last || last > cur.last) cur.last = last
      map.set(p.clientId, cur)
    }
    return map
  }, [clients, projects])

  const columns: ColumnsType<Client> = [
    {
      title: '客户名称',
      dataIndex: 'name',
      render: (v, r) => (
        <Button type="link" className="!px-0" onClick={() => navigate(`/clients/${r.id}`)}>
          {v}
        </Button>
      ),
    },
    { title: '联系人', dataIndex: 'contact' },
    { title: '来源', dataIndex: 'source' },
    {
      title: '合作项目',
      key: 'pc',
      render: (_, r) => stats.get(r.id)?.count ?? 0,
    },
    {
      title: '累计收款',
      key: 'rev',
      render: (_, r) => formatCurrency(stats.get(r.id)?.revenue ?? 0),
    },
    {
      title: '最近合作',
      key: 'last',
      render: (_, r) => {
        const d = stats.get(r.id)?.last
        return d ? formatDateCN(d.slice(0, 10)) : '-'
      },
    },
    {
      title: '操作',
      key: 'act',
      render: (_, r) => (
        <Space>
          <Button
            size="small"
            icon={<Pencil size={14} />}
            onClick={() => {
              setEditing(r)
              form.setFieldsValue(r)
              setOpen(true)
            }}
          >
            编辑
          </Button>
          <Popconfirm title="归档该客户？" onConfirm={() => archiveClient(r.id, true)}>
            <Button size="small">归档</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const rows = clients.filter((c) => !c.archived)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Typography.Title level={3} className="!mb-0">
          客户列表
        </Typography.Title>
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => {
            setEditing(null)
            form.resetFields()
            setOpen(true)
          }}
        >
          新建客户
        </Button>
      </div>

      <Table<Client> rowKey="id" locale={{ emptyText: '暂无客户' }} dataSource={rows} columns={columns} />

      <Modal
        title={editing ? '编辑客户' : '新建客户'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => {
          form.validateFields().then((vals) => {
            if (editing) {
              updateClient(editing.id, vals)
              message.success('客户已更新')
            } else {
              addClient(vals)
              message.success('客户已创建')
            }
            setOpen(false)
          })
        }}
      >
        <Form form={form} layout="vertical">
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
