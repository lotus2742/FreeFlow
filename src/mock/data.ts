import type { Client, Project } from '../types'
import { createId } from '../utils/id'

const now = () => new Date().toISOString()

/** 固定种子 ID，便于演示 */
export const MOCK_CLIENT_IDS = {
  inn: 'client-inn',
  friend: 'client-friend',
  fish: 'client-fish',
} as const

export const MOCK_PROJECT_IDS = {
  p1: 'proj-active-a',
  p2: 'proj-active-b',
  p3: 'proj-pending',
  p4: 'proj-done',
  p5: 'proj-paused',
} as const

export function createMockClients(): Client[] {
  const t = now()
  return [
    {
      id: MOCK_CLIENT_IDS.inn,
      name: '程序员客栈 · 某科技公司',
      contact: '王经理',
      phone: '13800138001',
      email: 'wang@example.com',
      source: '程序员客栈',
      sourceId: 'YK-88231',
      notes: '倾向固定里程碑验收，沟通响应快。',
      archived: false,
      createdAt: t,
    },
    {
      id: MOCK_CLIENT_IDS.friend,
      name: '朋友推荐 · 独立品牌',
      contact: '李小姐',
      phone: '13900139002',
      email: 'li@example.com',
      source: '朋友推荐',
      sourceId: '',
      notes: '重视视觉与交付节奏。',
      archived: false,
      createdAt: t,
    },
    {
      id: MOCK_CLIENT_IDS.fish,
      name: '闲鱼 · 小店运营',
      contact: '陈老板',
      phone: '13700137003',
      email: 'chen@example.com',
      source: '闲鱼',
      sourceId: 'XY-00921',
      notes: '预算敏感，分期付款。',
      archived: false,
      createdAt: t,
    },
  ]
}

export function createMockProjects(): Project[] {
  const t = now()
  const mkMs = (
    projectId: string,
    items: Array<{
      name: string
      amount: number
      expectedDate: string
      status: Project['milestones'][0]['status']
      completedDate: string | null
      paidAt: string | null
      description?: string
    }>,
  ) =>
    items.map((m) => ({
      id: createId(),
      projectId,
      name: m.name,
      amount: m.amount,
      expectedDate: m.expectedDate,
      completedDate: m.completedDate,
      paidAt: m.paidAt,
      status: m.status,
      description: m.description ?? '',
    }))

  const logs = (projectId: string, rows: Array<[string, number, string]>) =>
    rows.map(([date, hours, description]) => ({
      id: createId(),
      projectId,
      date,
      hours,
      description,
    }))

  return [
    {
      id: MOCK_PROJECT_IDS.p1,
      name: '企业官网改版',
      description: '品牌官网重构，含 CMS 与多语言。',
      clientId: MOCK_CLIENT_IDS.inn,
      techStack: ['React', 'TypeScript', 'Node.js'],
      totalAmount: 48000,
      paymentType: 'milestone',
      status: 'active',
      startDate: '2026-03-01',
      deadline: '2026-06-30',
      estimatedHours: 120,
      color: '#4F46E5',
      milestones: mkMs(MOCK_PROJECT_IDS.p1, [
        {
          name: '定金',
          amount: 14400,
          expectedDate: '2026-03-05',
          status: 'completed',
          completedDate: '2026-03-04',
          paidAt: '2026-03-04',
          description: '需求确认与原型',
        },
        {
          name: '中期款',
          amount: 19200,
          expectedDate: '2026-05-15',
          status: 'active',
          completedDate: null,
          paidAt: null,
          description: '核心页面与组件库',
        },
        {
          name: '尾款',
          amount: 14400,
          expectedDate: '2026-06-25',
          status: 'pending',
          completedDate: null,
          paidAt: null,
          description: '验收与上线',
        },
      ]),
      timeLogs: logs(MOCK_PROJECT_IDS.p1, [
        ['2026-05-01', 6, '首页重构'],
        ['2026-05-03', 4, 'CMS 接口联调'],
        ['2026-05-06', 5, '多语言路由'],
      ]),
      notes: '## 备忘\n- 交付前压缩图片资源\n',
      archived: false,
      createdAt: t,
      updatedAt: t,
    },
    {
      id: MOCK_PROJECT_IDS.p2,
      name: '小程序商城 MVP',
      description: '电商小程序首批功能上线。',
      clientId: MOCK_CLIENT_IDS.friend,
      techStack: ['Vue', 'uni-app'],
      totalAmount: 32000,
      paymentType: 'milestone',
      status: 'active',
      startDate: '2026-04-10',
      deadline: '2026-07-20',
      estimatedHours: 96,
      color: '#10B981',
      milestones: mkMs(MOCK_PROJECT_IDS.p2, [
        {
          name: '定金',
          amount: 9600,
          expectedDate: '2026-04-12',
          status: 'completed',
          completedDate: '2026-04-11',
          paidAt: '2026-04-11',
          description: '',
        },
        {
          name: '中期款',
          amount: 12800,
          expectedDate: '2026-06-01',
          status: 'review',
          completedDate: null,
          paidAt: null,
          description: '待客户验收清单',
        },
        {
          name: '尾款',
          amount: 9600,
          expectedDate: '2026-07-15',
          status: 'pending',
          completedDate: null,
          paidAt: null,
          description: '',
        },
      ]),
      timeLogs: logs(MOCK_PROJECT_IDS.p2, [
        ['2026-05-02', 7, '商品列表'],
        ['2026-05-05', 6, '购物车'],
      ]),
      notes: '',
      archived: false,
      createdAt: t,
      updatedAt: t,
    },
    {
      id: MOCK_PROJECT_IDS.p3,
      name: '运营后台原型',
      description: '低保真原型 + 交互说明。',
      clientId: MOCK_CLIENT_IDS.fish,
      techStack: ['Figma'],
      totalAmount: 8000,
      paymentType: 'full',
      status: 'pending',
      startDate: '2026-05-20',
      deadline: '2026-06-10',
      estimatedHours: 40,
      color: '#F59E0B',
      milestones: mkMs(MOCK_PROJECT_IDS.p3, [
        {
          name: '全款',
          amount: 8000,
          expectedDate: '2026-06-08',
          status: 'pending',
          completedDate: null,
          paidAt: null,
          description: '验收后一次性收款',
        },
      ]),
      timeLogs: [],
      notes: '',
      archived: false,
      createdAt: t,
      updatedAt: t,
    },
    {
      id: MOCK_PROJECT_IDS.p4,
      name: '数据分析看板',
      description: '已完成交付。',
      clientId: MOCK_CLIENT_IDS.inn,
      techStack: ['React', 'ECharts'],
      totalAmount: 28000,
      paymentType: 'milestone',
      status: 'completed',
      startDate: '2025-11-01',
      deadline: '2026-02-28',
      estimatedHours: 80,
      color: '#6366F1',
      milestones: mkMs(MOCK_PROJECT_IDS.p4, [
        {
          name: '定金',
          amount: 8400,
          expectedDate: '2025-11-05',
          status: 'completed',
          completedDate: '2025-11-04',
          paidAt: '2025-11-04',
          description: '',
        },
        {
          name: '中期款',
          amount: 11200,
          expectedDate: '2026-01-15',
          status: 'completed',
          completedDate: '2026-01-14',
          paidAt: '2026-01-15',
          description: '',
        },
        {
          name: '尾款',
          amount: 8400,
          expectedDate: '2026-02-25',
          status: 'completed',
          completedDate: '2026-02-26',
          paidAt: '2026-02-26',
          description: '',
        },
      ]),
      timeLogs: logs(MOCK_PROJECT_IDS.p4, [
        ['2026-01-02', 5, '图表组件'],
        ['2026-02-10', 8, '权限与导出'],
      ]),
      notes: '已结项。',
      archived: false,
      createdAt: t,
      updatedAt: t,
    },
    {
      id: MOCK_PROJECT_IDS.p5,
      name: '旧站维护（暂停）',
      description: '客户预算冻结，暂停跟进。',
      clientId: MOCK_CLIENT_IDS.fish,
      techStack: ['PHP'],
      totalAmount: 12000,
      paymentType: 'milestone',
      status: 'paused',
      startDate: '2026-01-05',
      deadline: '2026-08-01',
      estimatedHours: 48,
      color: '#94A3B8',
      milestones: mkMs(MOCK_PROJECT_IDS.p5, [
        {
          name: '定金',
          amount: 3600,
          expectedDate: '2026-01-08',
          status: 'completed',
          completedDate: '2026-01-07',
          paidAt: '2026-01-07',
          description: '',
        },
        {
          name: '二期',
          amount: 8400,
          expectedDate: '2026-07-01',
          status: 'pending',
          completedDate: null,
          paidAt: null,
          description: '',
        },
      ]),
      timeLogs: logs(MOCK_PROJECT_IDS.p5, [['2026-01-10', 3, '紧急修复 XSS']]),
      notes: '',
      archived: false,
      createdAt: t,
      updatedAt: t,
    },
  ]
}
