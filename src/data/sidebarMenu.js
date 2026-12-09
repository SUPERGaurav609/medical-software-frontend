export const SIDEBAR_SECTIONS = [
  {
    title: 'MAIN',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    ],
  },
  {
    title: 'HOSPITAL SETUP',
    items: [
      { id: 'hospitals', label: 'Hospitals & Branches', icon: 'building' },
      { id: 'departments', label: 'Departments', icon: 'building' },
      { id: 'doctors', label: 'Doctors Directory', icon: 'user' },
      { id: 'lab-catalog', label: 'Lab Test Catalog', icon: 'flask' },
    ],
  },
  {
    title: 'USER & ACCESS MANAGEMENT',
    items: [
      { id: 'all-users', label: 'All Users (App Roles)', icon: 'users' },
      { id: 'sub-admins', label: 'Sub-Admins', icon: 'shield' },
      { id: 'staff-credentials', label: 'Staff Credentials', icon: 'key' },
    ],
  },
  {
    title: 'HOSPITAL OPERATIONS',
    items: [
      { id: 'appointments', label: 'Appointments', icon: 'calendar' },
      { id: 'patients', label: 'Patient Directory', icon: 'user-card' },
      { id: 'consultations', label: 'Consultation Records', icon: 'clipboard' },
      { id: 'prescriptions', label: 'Prescriptions', icon: 'file-text' },
      { id: 'test-orders', label: 'Test Orders', icon: 'list-checks' },
      { id: 'lab-reports', label: 'Lab Reports', icon: 'microscope' },
    ],
  },
  {
    title: 'REPORTS & SECURITY',
    items: [
      { id: 'reports-export', label: 'Reports & Export', icon: 'bar-chart' },
      { id: 'audit-logs', label: 'Audit Trail Logs', icon: 'history' },
    ],
  },
]
