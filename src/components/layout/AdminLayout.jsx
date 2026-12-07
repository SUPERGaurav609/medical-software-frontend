import { useEffect, useRef, useState } from 'react'
import ConfirmModal from '../common/ConfirmModal'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

function AdminLayout({
  activeTab,
  currentUser,
  onSelectTab,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const mainRef = useRef(null)

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [activeTab])

  return (
    <div className="h-full w-full overflow-hidden bg-[#f0f7f5] flex font-sans antialiased text-[#111827]">
      <Sidebar
        activeTab={activeTab}
        currentUser={currentUser}
        onSelectTab={onSelectTab}
        onLogout={() => {
          setSidebarOpen(false)
          setShowLogoutConfirm(true)
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Topbar
          currentUser={currentUser}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onOpenProfile={() => onSelectTab('profile')}
        />

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar p-4 sm:p-5 lg:p-6"
        >
          {children}
        </main>
      </div>

      {showLogoutConfirm && (
        <ConfirmModal
          title="Confirm Logout"
          message="Are you sure you want to logout from the BHUJ ENTERPRISES Admin Panel? You will need to sign in again to continue."
          icon="logout"
          cancelLabel="Stay Logged In"
          confirmLabel="Yes, Logout"
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false)
            onLogout()
          }}
        />
      )}
    </div>
  )
}

export default AdminLayout
