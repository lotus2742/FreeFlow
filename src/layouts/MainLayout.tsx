import { Layout, Menu, Typography } from 'antd'
import {
  Briefcase,
  CalendarDays,
  CircleUserRound,
  Coins,
  KanbanSquare,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

const { Sider, Content } = Layout

const menuItems = [
  { key: '/', icon: <LayoutDashboard size={18} />, label: '仪表盘' },
  { key: '/projects', icon: <Briefcase size={18} />, label: '项目' },
  { key: '/clients', icon: <Users size={18} />, label: '客户' },
  { key: '/finance', icon: <Coins size={18} />, label: '财务' },
  { key: '/calendar', icon: <CalendarDays size={18} />, label: '排期' },
  { key: '/settings', icon: <Settings size={18} />, label: '设置' },
]

export default function MainLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const selected = (() => {
    const path = location.pathname
    if (path.startsWith('/projects')) return ['/projects']
    if (path.startsWith('/clients')) return ['/clients']
    if (path.startsWith('/finance')) return ['/finance']
    if (path.startsWith('/calendar')) return ['/calendar']
    if (path.startsWith('/settings')) return ['/settings']
    return ['/']
  })()

  return (
    <Layout className="min-h-full">
      <Sider
        width={220}
        theme="dark"
        className="relative min-h-screen border-r border-white/10 !bg-[#1E1B4B]"
        style={{ background: '#1E1B4B' }}
      >
        <div className="flex items-center gap-2 px-4 py-5">
          <KanbanSquare className="text-indigo-300" size={28} />
          <div>
            <Typography.Title level={5} className="!mb-0 !text-white">
              FreeFlow
            </Typography.Title>
            <Typography.Text className="text-xs text-indigo-200">自由职业项目管理</Typography.Text>
          </div>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selected}
          style={{ background: 'transparent', border: 'none' }}
          items={menuItems.map((i) => ({
            key: i.key,
            icon: i.icon,
            label: i.label,
            onClick: () => navigate(i.key),
          }))}
        />
        <div className="absolute bottom-4 left-4 flex items-center gap-2 text-indigo-200/80">
          <CircleUserRound size={16} />
          <span className="text-xs">最小宽度 1280px</span>
        </div>
      </Sider>
      <Layout className="bg-[#F9FAFB]">
        <Content className="min-h-screen overflow-auto p-6">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
