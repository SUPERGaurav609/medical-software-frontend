import { NavIcon } from '../common/DashboardIcons'

const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function DepartmentDonutCard({ distribution = { total: 0, items: [] } }) {
  const items = distribution?.items || []
  const total = distribution?.total || 0

  const segments = items.reduce((acc, item) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0
    const dashLength = (item.percent / 100) * CIRCUMFERENCE
    acc.push({
      ...item,
      dashLength,
      offset: prevOffset,
      nextOffset: prevOffset + dashLength,
    })
    return acc
  }, [])

  return (
    <div className="h-full rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f7f1] text-[#0f766e]">
          <NavIcon name="building" className="h-4 w-4" />
        </span>
        <h2 className="text-[15px] font-bold text-[#0b1315]">
          Department Distribution
        </h2>
      </div>

      {/* Donut + Legend */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-5 my-auto">
        <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={RADIUS}
              fill="none"
              stroke="#eef6f4"
              strokeWidth="22"
            />
            {segments.map((seg) => (
              <circle
                key={seg.name}
                cx="70"
                cy="70"
                r={RADIUS}
                fill="none"
                stroke={seg.color}
                strokeWidth="22"
                strokeDasharray={`${seg.dashLength} ${CIRCUMFERENCE - seg.dashLength}`}
                strokeDashoffset={-seg.offset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-[#6b7c80]">
              Total
            </span>
            <span className="text-[18px] font-bold tracking-tight text-[#0b1315]">
              {total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Legend List */}
        {items.length === 0 ? (
          <p className="w-full text-center text-[12.5px] text-[#6b7c80]">
            No department records yet.
          </p>
        ) : (
          <ul className="w-full space-y-2.5">
            {items.map((dept) => (
              <li
                key={dept.name}
                className="flex items-center justify-between gap-3 text-[13px]"
              >
                <span className="flex items-center gap-2 font-medium text-[#374151] truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: dept.color }}
                  />
                  <span className="truncate">{dept.name}</span>
                </span>
                <span className="font-semibold text-[#0b1315] shrink-0">
                  {dept.percent}%
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default DepartmentDonutCard
