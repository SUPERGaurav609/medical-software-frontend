import { useEffect, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import { NavIcon } from '../common/DashboardIcons'

function formatDateTime(date) {
  const datePart = date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
  return { datePart, timePart }
}

function Topbar({ currentUser, onToggleSidebar, onOpenProfile }) {
  const [now, setNow] = useState(() => new Date())
  const avatarSrc = resolveMediaUrl(currentUser?.avatarUrl)
  const displayName = currentUser?.fullName || 'Admin'

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const { datePart, timePart } = formatDateTime(now)

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#e4efec] bg-white/90 backdrop-blur px-4 sm:px-6">
      {/* Left: Mobile Menu Button + Desktop Live Date & Time */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#2c3e3d] hover:bg-[#eff8f5] transition cursor-pointer"
        >
          <NavIcon name="menu" className="h-5 w-5" />
        </button>

        <div className="hidden lg:inline-flex items-center gap-2.5 rounded-full bg-[#f4f9f7] border border-[#e2eeeb] px-4 py-1.5">
          <span className="h-2 w-2 rounded-full bg-[#00a878] animate-pulse" />
          <span className="text-[13px] font-semibold text-[#0b1315] whitespace-nowrap">
            {datePart}
          </span>
          <span className="h-3.5 w-px bg-[#d6e5e0]" />
          <span className="font-mono text-[13px] font-semibold text-[#0f766e] whitespace-nowrap">
            {timePart}
          </span>
        </div>
      </div>

      {/* Right: Notification + Admin Profile */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#374151] hover:bg-[#eff8f5] transition cursor-pointer"
        >
          <NavIcon name="bell" className="h-5 w-5" />
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white">
            2
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-[#eff8f5] transition cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00a878] text-[13px] font-bold text-white overflow-hidden">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </span>
          <span className="hidden sm:inline text-[13.5px] font-medium text-[#111827]">
            {displayName}
          </span>
          <NavIcon name="chevron-down" className="h-4 w-4 text-[#6b7c80]" />
        </button>
      </div>
    </header>
  )
}

export default Topbar
