import { NavIcon } from '../common/DashboardIcons'

function computeMaxCount(data) {
  const raw = data.reduce((m, d) => Math.max(m, d.count || 0), 0)
  if (raw <= 6) return 6
  if (raw <= 12) return 12
  if (raw <= 30) return 30
  return Math.ceil(raw / 15) * 15
}

function LoginActivityCard({ data = [], onViewAll }) {
  const maxCount = computeMaxCount(data)
  const yTicks = [
    maxCount,
    Math.round((maxCount * 2) / 3),
    Math.round(maxCount / 3),
    0,
  ]

  return (
    <div className="h-full rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)] flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f7f1] text-[#0f766e]">
            <NavIcon name="shield" className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-bold text-[#0b1315]">
            Login Activity
          </h2>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-3 py-1 text-[11.5px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
        >
          View All →
        </button>
      </div>

      {/* Bar Chart */}
      <div className="flex items-stretch gap-3 h-36">
        {/* Y-Axis Labels */}
        <div className="flex flex-col justify-between pb-5 text-[10.5px] text-[#6b7c80] text-right w-5 shrink-0">
          {yTicks.map((t, i) => (
            <span key={`${t}-${i}`}>{t}</span>
          ))}
        </div>

        {/* Bars + Grid */}
        <div className="relative flex-1 flex items-end justify-between gap-2 pb-5 border-b border-[#e7f0ed]">
          {data.map((item, idx) => {
            const heightPct =
              item.count > 0
                ? Math.max(8, Math.round((item.count / maxCount) * 100))
                : 0
            return (
              <div
                key={`${item.day}-${idx}`}
                className="relative flex-1 h-full flex flex-col items-center justify-end group"
              >
                <div
                  style={{ height: `${heightPct}%` }}
                  title={`${item.day}: ${item.count} logins`}
                  className="w-5 sm:w-6 rounded-t-md bg-gradient-to-t from-[#009b70] to-[#10b981] transition-opacity group-hover:opacity-85"
                />
                <span className="absolute -bottom-5 text-[11px] font-medium text-[#4b5563]">
                  {item.day}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default LoginActivityCard
