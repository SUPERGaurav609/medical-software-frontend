import { NavIcon } from '../common/DashboardIcons'

function StatCard({ title, value, growth, icon }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#e4efec] bg-white p-4 shadow-[0_4px_18px_rgba(12,107,92,0.04)] transition hover:shadow-[0_8px_24px_rgba(12,107,92,0.08)]">
      {/* Subtle Watermark Icon on Bottom Right */}
      <div className="pointer-events-none absolute -bottom-2 -right-2 text-[#e6f3ef]">
        <NavIcon name={icon} className="h-16 w-16" />
      </div>

      <div className="relative z-10 flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e4f7f1] text-[#00a878]">
          <NavIcon name={icon} className="h-5 w-5" />
        </div>

        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-[#5c6d70] truncate">
            {title}
          </p>
          <p className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0b1315] leading-tight">
            {value}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[#00a878]">
            <span>↑</span>
            <span>{growth}</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default StatCard
