import dayjs from 'dayjs'
import { Tooltip } from 'antd'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Project } from '../types'

/** 轻量甘特：按全局时间轴比例横向展示项目区间与里程碑 */
export function GanttChart({ projects }: { projects: Project[] }) {
  const navigate = useNavigate()

  const { minT, maxT, active } = useMemo(() => {
    const list = projects.filter((p) => !p.archived)
    let min = dayjs().subtract(1, 'month')
    let max = dayjs().add(2, 'month')
    for (const p of list) {
      const s = dayjs(p.startDate)
      const e = dayjs(p.deadline)
      if (s.isBefore(min)) min = s
      if (e.isAfter(max)) max = e
      for (const m of p.milestones) {
        const md = dayjs(m.expectedDate)
        if (md.isBefore(min)) min = md
        if (md.isAfter(max)) max = md
      }
    }
    return { minT: min, maxT: max, active: list }
  }, [projects])

  const pct = (d: dayjs.Dayjs) => ((d.diff(minT, 'day') + 0) / Math.max(1, maxT.diff(minT, 'day'))) * 100

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-2 flex justify-between text-xs text-gray-500">
        <span>{minT.format('YYYY年M月D日')}</span>
        <span>{maxT.format('YYYY年M月D日')}</span>
      </div>
      <div className="space-y-3">
        {active.map((p) => (
          <div key={p.id} className="grid grid-cols-[160px_1fr] items-center gap-2">
            <button
              type="button"
              className="truncate text-left text-sm text-indigo-600 hover:underline"
              onClick={() => navigate(`/projects/${p.id}`)}
            >
              {p.name}
            </button>
            <div className="relative h-8 rounded bg-gray-100">
              <Tooltip title={`${p.startDate} ~ ${p.deadline}`}>
                <div
                  role="presentation"
                  className="absolute top-2 h-4 cursor-pointer rounded opacity-90"
                  style={{
                    left: `${pct(dayjs(p.startDate))}%`,
                    width: `${Math.max(
                      2,
                      ((dayjs(p.deadline).diff(dayjs(p.startDate), 'day') + 1) / Math.max(1, maxT.diff(minT, 'day'))) *
                        100,
                    )}%`,
                    backgroundColor: p.color,
                  }}
                  onClick={() => navigate(`/projects/${p.id}`)}
                />
              </Tooltip>
              {p.milestones.map((m) => {
                const left = pct(dayjs(m.expectedDate))
                return (
                  <Tooltip key={m.id} title={`${m.name} · ${m.expectedDate}`}>
                    <div
                      role="presentation"
                      className="absolute top-0 size-3 rotate-45 cursor-pointer border border-white bg-amber-400 shadow"
                      style={{ left: `calc(${left}% - 6px)` }}
                      onClick={() => navigate(`/projects/${p.id}`)}
                    />
                  </Tooltip>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {active.length === 0 ? <p className="py-8 text-center text-gray-400">暂无项目</p> : null}
    </div>
  )
}
