import { Calendar as AntCalendar, Card, Tabs, Typography } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GanttChart } from '../../components/GanttChart'
import { useProjects } from '../../hooks/useProjects'

export default function CalendarPage() {
  const [tab, setTab] = useState<'month' | 'gantt'>('month')
  const { projects } = useProjects()
  const navigate = useNavigate()
  const [calValue, setCalValue] = useState(() => dayjs())

  const renderDay = (current: Dayjs) => {
    const cur = current.format('YYYY-MM-DD')
    const list = projects.filter((p) => {
      if (p.archived) return false
      return cur >= p.startDate && cur <= p.deadline
    })
    const msNodes = projects.flatMap((p) =>
      p.milestones
        .filter((m) => m.expectedDate === cur)
        .map((m) => ({ p, m })),
    )
    const isToday = current.isSame(dayjs(), 'day')
    return (
      <div
        className={
          isToday
            ? 'min-h-[96px] rounded-md bg-indigo-50 px-1 pb-1 pt-1 outline outline-1 outline-indigo-200'
            : 'min-h-[96px] px-1 pb-1 pt-1'
        }
      >
        <div className="mb-1 text-right text-xs font-medium text-gray-700">{current.date()}</div>
        <div className="space-y-1">
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              className="block w-full truncate rounded px-1 py-0.5 text-left text-[11px] leading-tight text-white shadow-sm"
              style={{ background: p.color }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                navigate(`/projects/${p.id}`)
              }}
            >
              {p.name}
            </button>
          ))}
          {msNodes.map(({ p, m }) => (
            <div key={`${p.id}-${m.id}`} className="truncate text-[10px] font-medium text-amber-700">
              ◆ {m.name}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Typography.Title level={3}>排期日历</Typography.Title>
      <Tabs
        activeKey={tab}
        onChange={(k) => setTab(k as 'month' | 'gantt')}
        items={[
          {
            key: 'month',
            label: '月视图',
            children: (
              <Card>
                <AntCalendar
                  value={calValue}
                  onPanelChange={setCalValue}
                  fullCellRender={(date) => renderDay(date)}
                />
              </Card>
            ),
          },
          {
            key: 'gantt',
            label: '甘特图',
            children: <GanttChart projects={projects} />,
          },
        ]}
      />
    </div>
  )
}
