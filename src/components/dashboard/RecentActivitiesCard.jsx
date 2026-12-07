import { NavIcon } from '../common/DashboardIcons'

function RecentActivitiesCard({ activities = [], onViewAll }) {
  return (
    <div className="h-full rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)] flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f7f1] text-[#0f766e]">
            <NavIcon name="history" className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-bold text-[#0b1315]">
            Recent Activities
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

      {activities.length === 0 ? (
        <p className="py-8 text-center text-[13px] text-[#6b7c80]">
          No recent activities recorded yet.
        </p>
      ) : (
        <ul className="divide-y divide-[#f0f6f4]">
          {activities.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0 text-[13px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#10b981]" />
                <span className="truncate font-medium text-[#1f2937]">
                  {item.text}
                </span>
              </div>
              <span className="shrink-0 text-[11.5px] text-[#6b7c80]">
                {item.time}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default RecentActivitiesCard
