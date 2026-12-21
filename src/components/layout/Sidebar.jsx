import { resolveMediaUrl } from '../../api/client'
import bhujLogo from '../../assets/images/bhuj-logo.png'
import {
  getSidebarSectionsForRole,
  normalizePortalRole,
} from '../../data/sidebarMenu'
import { NavIcon } from '../common/DashboardIcons'

const TAB_TO_PERMISSION_KEY = {
  'all-users': 'users',
  'staff-credentials': 'credentials',
  'reports-export': 'reports',
}

function canViewMenuItem(tabId, currentUser) {
  if (!currentUser) return true
  const portal = normalizePortalRole(currentUser.role)
  if (portal !== 'Admin' && portal !== 'Hospital Admin') {
    return true
  }
  if (
    currentUser.role === 'Admin' &&
    !currentUser.hospitalId &&
    !currentUser.permissions
  ) {
    return true
  }
  if (portal === 'Hospital Admin' && !currentUser.permissions) {
    return tabId !== 'sub-admins'
  }
  const permKey = TAB_TO_PERMISSION_KEY[tabId] || tabId
  if (
    tabId === 'hospital-admin' &&
    currentUser.permissions?.['hospital-admin'] === undefined
  ) {
    return Boolean(currentUser.permissions?.dashboard?.view ?? true)
  }
  if (
    tabId === 'doctors' &&
    currentUser.permissions?.doctors === undefined
  ) {
    return Boolean(
      currentUser.permissions?.['hospital-admin']?.view ??
        currentUser.permissions?.departments?.view ??
        currentUser.permissions?.appointments?.view,
    )
  }
  if (
    tabId === 'patient-billing' &&
    currentUser.permissions?.['patient-billing'] === undefined
  ) {
    return Boolean(
      currentUser.permissions?.['hospital-admin']?.view ??
        currentUser.permissions?.patients?.view,
    )
  }
  return Boolean(currentUser.permissions?.[permKey]?.view)
}

function Sidebar({
  activeTab,
  currentUser,
  onSelectTab,
  onLogout,
  isOpen,
  onClose,
}) {
  const avatarSrc = resolveMediaUrl(currentUser?.avatarUrl)
  const displayName = currentUser?.fullName || currentUser?.name || 'Admin'
  const portalRole = normalizePortalRole(currentUser?.role)
  const roleLabel =
    currentUser?.role === 'Admin' && !currentUser?.hospitalId
      ? 'Super Admin'
      : currentUser?.hospitalName
        ? `${portalRole} · ${currentUser.hospitalName}`
        : portalRole || 'Staff'

  const sections = getSidebarSectionsForRole(currentUser?.role)
  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        canViewMenuItem(item.id, currentUser),
      ),
    }))
    .filter((section) => section.items.length > 0)
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/25 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-full w-[250px] shrink-0 flex-col bg-white border-r border-[#e4efec] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="px-4 pt-4 pb-3">
          <img
            src={bhujLogo}
            alt="Bhuj Enterprises"
            className="h-11 w-auto object-contain select-none"
          />

          {/* Admin Profile Pill */}
          <button
            type="button"
            onClick={() => {
              onSelectTab(
                portalRole === 'Admin' || portalRole === 'Hospital Admin'
                  ? 'profile'
                  : 'portal-profile',
              )
              onClose()
            }}
            className={`mt-3.5 w-full text-left flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#eaf7f4] to-[#f4fbf9] border px-3 py-2.5 transition cursor-pointer ${
              activeTab === 'profile' || activeTab === 'portal-profile'
                ? 'border-[#00a878] ring-2 ring-[#00a878]/15'
                : 'border-[#d6ede7] hover:border-[#00a878]/50'
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0d9488]/15 text-[#0f766e] overflow-hidden">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <NavIcon name="user" className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-[#0b1315] leading-tight truncate">
                {displayName}
              </p>
              <p className="text-[11px] font-medium text-[#0f766e] flex items-center gap-1.5 mt-0.5 truncate">
                <span className="truncate">{roleLabel}</span>
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10b981]" />
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 pb-3 space-y-3">
          {visibleSections.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-1 text-[10px] font-bold tracking-wider text-[#809593] uppercase">
                {section.title}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = activeTab === item.id
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id)
                          onClose()
                        }}
                        className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-[#00b07e] to-[#009b70] text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)]'
                            : 'text-[#2c3e3d] hover:bg-[#eff8f5] hover:text-[#0d7468]'
                        }`}
                      >
                        <NavIcon
                          name={item.icon}
                          className={`h-[17px] w-[17px] shrink-0 ${
                            isActive ? 'text-white' : 'text-[#0f766e]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="border-t border-[#e8f1ee] px-3 py-3">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#e11d48] hover:bg-rose-50 transition cursor-pointer"
          >
            <NavIcon name="logout" className="h-[17px] w-[17px] shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
