import { useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './api/client'
import AdminLayout from './components/layout/AdminLayout'
import { getDefaultRouteForRole } from './data/sidebarMenu'
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import DepartmentsPage from './pages/departments/DepartmentsPage'
import DoctorsPage from './pages/doctors/DoctorsPage'
import HospitalAdminPage from './pages/hospitals/HospitalAdminPage'
import HospitalsPage from './pages/hospitals/HospitalsPage'
import LabTestCatalogPage from './pages/lab/LabTestCatalogPage'
import AppointmentsPage from './pages/operations/AppointmentsPage'
import ConsultationRecordsPage from './pages/operations/ConsultationRecordsPage'
import LabReportsPage from './pages/operations/LabReportsPage'
import PatientBillingPage from './pages/operations/PatientBillingPage'
import PatientDirectoryPage from './pages/operations/PatientDirectoryPage'
import PrescriptionsPage from './pages/operations/PrescriptionsPage'
import TestOrdersPage from './pages/operations/TestOrdersPage'
import {
  DoctorAppointmentsPage,
  DoctorDashboardPage,
  DoctorLabReportsPage,
} from './pages/portals/DoctorPortalPages'
import {
  LabDashboardPage,
  LabOrdersPipelinePage,
  LabResultEntryPage,
} from './pages/portals/LabPortalPages'
import {
  PatientAppointmentsPage,
  PatientDashboardPage,
  PatientDoctorsPage,
  PatientRecordsPortalPage,
} from './pages/portals/PatientPortalPages'
import PortalProfilePage from './pages/portals/PortalProfilePage'
import { ReceptionDashboardPage } from './pages/portals/ReceptionPortalPage'
import SuperAdminProfilePage from './pages/profile/SuperAdminProfilePage'
import AuditTrailLogsPage from './pages/reports/AuditTrailLogsPage'
import ReportsExportPage from './pages/reports/ReportsExportPage'
import AllUsersPage from './pages/users/AllUsersPage'
import StaffCredentialsPage from './pages/users/StaffCredentialsPage'
import SubAdminsPage from './pages/users/SubAdminsPage'

const PROTECTED_ROUTES = [
  { path: 'dashboard', Component: DashboardPage },
  { path: 'hospital-admin', Component: HospitalAdminPage },
  { path: 'hospitals', Component: HospitalsPage },
  { path: 'departments', Component: DepartmentsPage },
  { path: 'doctors', Component: DoctorsPage },
  { path: 'lab-catalog', Component: LabTestCatalogPage },
  { path: 'all-users', Component: AllUsersPage },
  { path: 'sub-admins', Component: SubAdminsPage },
  { path: 'staff-credentials', Component: StaffCredentialsPage },
  { path: 'appointments', Component: AppointmentsPage },
  { path: 'patients', Component: PatientDirectoryPage },
  { path: 'patient-billing', Component: PatientBillingPage },
  { path: 'consultations', Component: ConsultationRecordsPage },
  { path: 'prescriptions', Component: PrescriptionsPage },
  { path: 'test-orders', Component: TestOrdersPage },
  { path: 'lab-reports', Component: LabReportsPage },
  { path: 'reports-export', Component: ReportsExportPage },
  { path: 'audit-logs', Component: AuditTrailLogsPage },
  { path: 'profile', Component: SuperAdminProfilePage },

  // Role-based Web Portals
  { path: 'patient-dashboard', Component: PatientDashboardPage },
  { path: 'patient-doctors', Component: PatientDoctorsPage },
  { path: 'patient-appointments', Component: PatientAppointmentsPage },
  {
    path: 'patient-consultations',
    Component: (props) => <PatientRecordsPortalPage {...props} initialTab="consultations" />,
  },
  {
    path: 'patient-prescriptions',
    Component: (props) => <PatientRecordsPortalPage {...props} initialTab="prescriptions" />,
  },
  {
    path: 'patient-lab-reports',
    Component: (props) => <PatientRecordsPortalPage {...props} initialTab="lab" />,
  },
  { path: 'doctor-dashboard', Component: DoctorDashboardPage },
  { path: 'doctor-appointments', Component: DoctorAppointmentsPage },
  { path: 'doctor-lab-reports', Component: DoctorLabReportsPage },
  { path: 'reception-dashboard', Component: ReceptionDashboardPage },
  { path: 'lab-dashboard', Component: LabDashboardPage },
  { path: 'lab-orders', Component: LabOrdersPipelinePage },
  { path: 'lab-results', Component: LabResultEntryPage },
  { path: 'portal-profile', Component: PortalProfilePage },
]

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  )
  const [currentUser, setCurrentUser] = useState(loadStoredUser)
  const navigate = useNavigate()
  const location = useLocation()

  const defaultRoute = getDefaultRouteForRole(currentUser?.role)
  const activeTab = location.pathname.replace(/^\/+/, '') || defaultRoute

  const handleLoginSuccess = ({ token, user }) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    setCurrentUser(user)
    setIsAuthenticated(true)
    navigate(`/${getDefaultRouteForRole(user?.role)}`, { replace: true })
  }

  const handleUserUpdated = (updatedUser) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser))
    setCurrentUser(updatedUser)
  }

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
    setCurrentUser(null)
    setIsAuthenticated(false)
    navigate('/login', { replace: true })
  }

  const handleNavigate = (tabId) => {
    navigate(`/${tabId}`)
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={`/${defaultRoute}`} replace />
          ) : (
            <LoginPage onLoginSuccess={handleLoginSuccess} />
          )
        }
      />

      {PROTECTED_ROUTES.map(({ path, Component }) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            isAuthenticated ? (
              <AdminLayout
                activeTab={activeTab}
                currentUser={currentUser}
                onSelectTab={handleNavigate}
                onLogout={handleLogout}
              >
                <Component
                  onNavigate={handleNavigate}
                  currentUser={currentUser}
                  onUserUpdated={handleUserUpdated}
                />
              </AdminLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      ))}

      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? `/${defaultRoute}` : '/login'}
            replace
          />
        }
      />
    </Routes>
  )
}

export default App
