import { App, Button, Card, Form, Input, InputNumber, Modal, Space, Typography } from 'antd'
import { createMockClients, createMockProjects } from '../../mock/data'
import { useClientStore } from '../../stores/clientStore'
import { useProjectStore } from '../../stores/projectStore'
import type { Settings } from '../../types'
import { defaultSettings, useSettingsStore } from '../../stores/settingsStore'

export default function SettingsPage() {
  const { message } = App.useApp()

  const userName = useSettingsStore((s) => s.userName)
  const techStack = useSettingsStore((s) => s.techStack)
  const dailyRate = useSettingsStore((s) => s.dailyRate)
  const hourlyRate = useSettingsStore((s) => s.hourlyRate)
  const defaultMilestones = useSettingsStore((s) => s.defaultMilestones)
  const patch = useSettingsStore((s) => s.patch)
  const replaceSettings = useSettingsStore((s) => s.replace)

  const replaceClients = useClientStore((s) => s.replaceAll)
  const replaceProjects = useProjectStore((s) => s.replaceAll)

  const [tplForm] = Form.useForm()

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Typography.Title level={3}>设置</Typography.Title>

      <Card title="个人信息与报价">
        <Form
          layout="vertical"
          key={`profile-${userName}-${dailyRate}`}
          initialValues={{
            userName,
            techStack: techStack.join(', '),
            dailyRate,
            hourlyRate,
          }}
          onFinish={(v) => {
            patch({
              userName: v.userName,
              techStack: String(v.techStack)
                .split(/[,，]/)
                .map((s: string) => s.trim())
                .filter(Boolean),
              dailyRate: Number(v.dailyRate),
              hourlyRate: Number(v.hourlyRate),
            })
            message.success('已保存')
          }}
        >
          <Form.Item name="userName" label="姓名 / 昵称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="techStack" label="技术栈（逗号分隔）" rules={[{ required: true }]}>
            <Input placeholder="React, TypeScript, Node.js" />
          </Form.Item>
          <Space wrap>
            <Form.Item name="dailyRate" label="日薪（元）" rules={[{ required: true }]}>
              <InputNumber min={0} className="!w-48" />
            </Form.Item>
            <Form.Item name="hourlyRate" label="时薪（元）" rules={[{ required: true }]}>
              <InputNumber min={0} className="!w-48" />
            </Form.Item>
          </Space>
          <Button type="primary" htmlType="submit">
            保存
          </Button>
        </Form>
      </Card>

      <Card title="默认里程碑模板（新建项目时可套用）">
        <Form
          form={tplForm}
          layout="vertical"
          key={`tpl-${defaultMilestones.map((m) => m.name).join('-')}`}
          initialValues={{
            ms: defaultMilestones.map((m) => ({ name: m.name, percentage: m.percentage })),
          }}
          onFinish={(v) => {
            const ms = (v.ms as { name: string; percentage: number }[]).map((x) => ({
              name: x.name,
              percentage: Number(x.percentage),
            }))
            const sum = ms.reduce((s, x) => s + x.percentage, 0)
            if (sum !== 100) {
              message.error('分期比例合计需为 100%')
              return
            }
            patch({ defaultMilestones: ms })
            message.success('模板已更新')
          }}
        >
          <Form.List name="ms">
            {(fields, { add, remove }) => (
              <div className="space-y-2">
                {fields.map((field, idx) => (
                  <Space key={field.key} align="baseline">
                    <Form.Item name={[field.name, 'name']} label={idx === 0 ? '名称' : ''} rules={[{ required: true }]}>
                      <Input placeholder="定金" />
                    </Form.Item>
                    <Form.Item name={[field.name, 'percentage']} label={idx === 0 ? '比例 %' : ''} rules={[{ required: true }]}>
                      <InputNumber min={0} max={100} />
                    </Form.Item>
                    <Button danger type="link" onClick={() => remove(field.name)}>
                      删除
                    </Button>
                  </Space>
                ))}
                <Button type="dashed" block onClick={() => add({ name: '', percentage: 0 })}>
                  添加阶段
                </Button>
              </div>
            )}
          </Form.List>
          <Button className="mt-4" type="primary" htmlType="submit">
            保存模板
          </Button>
        </Form>
      </Card>

      <Card title="数据导入 / 导出">
        <Space wrap>
          <Button
            onClick={() => {
              const payload = {
                version: 1,
                exportedAt: new Date().toISOString(),
                projects: useProjectStore.getState().projects,
                clients: useClientStore.getState().clients,
                settings: {
                  userName: useSettingsStore.getState().userName,
                  techStack: useSettingsStore.getState().techStack,
                  dailyRate: useSettingsStore.getState().dailyRate,
                  hourlyRate: useSettingsStore.getState().hourlyRate,
                  defaultMilestones: useSettingsStore.getState().defaultMilestones,
                },
              }
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `freeflow-backup-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
              URL.revokeObjectURL(url)
              message.success('已开始下载 JSON')
            }}
          >
            导出 JSON
          </Button>
          <Button
            onClick={() => {
              const input = document.createElement('input')
              input.type = 'file'
              input.accept = 'application/json'
              input.onchange = async () => {
                const file = input.files?.[0]
                if (!file) return
                try {
                  const text = await file.text()
                  const data = JSON.parse(text) as {
                    projects?: unknown
                    clients?: unknown
                    settings?: unknown
                  }
                  if (!Array.isArray(data.projects) || !Array.isArray(data.clients)) {
                    message.error('文件格式不正确')
                    return
                  }
                  replaceProjects(data.projects as never)
                  replaceClients(data.clients as never)
                  if (data.settings && typeof data.settings === 'object' && data.settings !== null) {
                    replaceSettings({ ...defaultSettings, ...(data.settings as Partial<Settings>) })
                  }
                  message.success('导入成功')
                } catch {
                  message.error('解析失败')
                }
              }
              input.click()
            }}
          >
            导入 JSON
          </Button>
        </Space>
        <Typography.Paragraph type="secondary" className="mt-3">
          导入将覆盖当前项目与客户数据；设置字段在存在时一并覆盖。
        </Typography.Paragraph>
      </Card>

      <Card title="危险操作">
        <Button
          danger
          onClick={() => {
            Modal.confirm({
              title: '确认清除所有本地数据？',
              content: '不可撤销，建议先导出备份。',
              okText: '清除',
              okButtonProps: { danger: true },
              onOk: () => {
                localStorage.removeItem('freeflow-projects')
                localStorage.removeItem('freeflow-clients')
                localStorage.removeItem('freeflow-settings')
                replaceClients([])
                replaceProjects([])
                replaceSettings(defaultSettings)
                replaceClients(createMockClients())
                replaceProjects(createMockProjects())
                message.success('已重置并重新载入演示数据')
              },
            })
          }}
        >
          清除数据（重置后载入演示数据）
        </Button>
      </Card>
    </div>
  )
}
