import { NavIcon } from '../common/DashboardIcons'

const CHART_W = 560
const CHART_H = 190
const PAD_L = 36
const PAD_R = 16
const PAD_T = 16
const PAD_B = 28

function computeNiceMax(rawMax) {
  if (rawMax <= 6) return 6
  if (rawMax <= 12) return 12
  if (rawMax <= 30) return 30
  if (rawMax <= 60) return 60
  if (rawMax <= 150) return 150
  if (rawMax <= 300) return 300
  if (rawMax <= 600) return 600
  const mag = Math.pow(10, Math.floor(Math.log10(rawMax)))
  return Math.ceil(rawMax / (mag * 3)) * (mag * 3)
}

function formatTickLabel(val) {
  if (val >= 1000) return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
  return String(val)
}

function toPoints(values, maxVal) {
  const plotW = CHART_W - PAD_L - PAD_R
  const plotH = CHART_H - PAD_T - PAD_B
  const denom = Math.max(values.length - 1, 1)
  return values.map((val, idx) => ({
    x: PAD_L + (idx / denom) * plotW,
    y: PAD_T + plotH - (val / maxVal) * plotH,
  }))
}

function buildSmoothPath(points) {
  if (points.length === 0) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const cx = (p0.x + p1.x) / 2
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

function buildAreaPath(points) {
  if (points.length === 0) return ''
  const line = buildSmoothPath(points)
  const baseY = CHART_H - PAD_B
  return `${line} L ${points[points.length - 1].x} ${baseY} L ${points[0].x} ${baseY} Z`
}

function WeeklyOverviewCard({
  data = [],
  range = '7d',
  onRangeChange,
  loading = false,
}) {
  const rawMax = data.reduce(
    (m, d) => Math.max(m, d.appointments || 0, d.patients || 0),
    0
  )
  const maxVal = computeNiceMax(rawMax)
  const apptPoints = toPoints(
    data.map((d) => d.appointments || 0),
    maxVal
  )
  const patientPoints = toPoints(
    data.map((d) => d.patients || 0),
    maxVal
  )

  const yTicks = [maxVal, Math.round((maxVal * 2) / 3), Math.round(maxVal / 3), 0].map(
    (val) => ({
      label: formatTickLabel(val),
      val,
    })
  )

  return (
    <div className="h-full rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f7f1] text-[#0f766e]">
            <NavIcon name="bar-chart" className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-bold text-[#0b1315]">
            {range === '30d' ? '30-Day Overview' : 'Weekly Overview'}
          </h2>
        </div>

        <div className="relative">
          <select
            value={range}
            onChange={(e) => onRangeChange?.(e.target.value)}
            aria-label="Select date range"
            className="appearance-none rounded-lg border border-[#dfece8] bg-[#f8fcfa] py-1.5 pl-3 pr-8 text-[12px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:outline-none cursor-pointer"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <NavIcon
            name="chevron-down"
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5c6d70]"
          />
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-5 mb-2 text-[12px] font-medium text-[#374151]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0d9488]" />
          Appointments
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" />
          Patients
        </span>
      </div>

      {/* SVG Chart */}
      <div className="w-full overflow-hidden">
        {loading && data.length === 0 ? (
          <div className="flex h-[190px] items-center justify-center text-[13px] text-[#6b7c80]">
            Loading overview chart...
          </div>
        ) : (
          <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="w-full h-auto">
            <defs>
              <linearGradient id="apptGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d9488" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="patientGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines & Y-Axis Labels */}
            {yTicks.map((tick) => {
              const plotH = CHART_H - PAD_T - PAD_B
              const y = PAD_T + plotH - (tick.val / maxVal) * plotH
              return (
                <g key={`${tick.val}-${tick.label}`}>
                  <line
                    x1={PAD_L}
                    y1={y}
                    x2={CHART_W - PAD_R}
                    y2={y}
                    stroke="#e7f0ed"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_L - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#6b7c80] text-[10.5px]"
                  >
                    {tick.label}
                  </text>
                </g>
              )
            })}

            {/* Area Fills */}
            <path d={buildAreaPath(apptPoints)} fill="url(#apptGrad)" />
            <path d={buildAreaPath(patientPoints)} fill="url(#patientGrad)" />

            {/* Smooth Lines */}
            <path
              d={buildSmoothPath(apptPoints)}
              fill="none"
              stroke="#0d9488"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d={buildSmoothPath(patientPoints)}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Data Points & X-Axis Labels */}
            {data.map((item, idx) => (
              <g key={`${item.day}-${idx}`}>
                <circle
                  cx={apptPoints[idx].x}
                  cy={apptPoints[idx].y}
                  r="3.5"
                  fill="#0d9488"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                >
                  <title>{`${item.day}: ${item.appointments} appointments`}</title>
                </circle>
                <circle
                  cx={patientPoints[idx].x}
                  cy={patientPoints[idx].y}
                  r="3.5"
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                >
                  <title>{`${item.day}: ${item.patients} patients`}</title>
                </circle>
                <text
                  x={apptPoints[idx].x}
                  y={CHART_H - 6}
                  textAnchor="middle"
                  className="fill-[#4b5563] text-[11px] font-medium"
                >
                  {item.day}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </div>
  )
}

export default WeeklyOverviewCard
