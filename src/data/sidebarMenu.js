export const SIDEBAR_SECTIONS = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home' },
      { id: 'hospital-admin', label: 'Hospital Finance', icon: 'wallet' },
    ],
  },
  {
    title: 'HOSPITAL & STAFF',
    items: [
      { id: 'hospitals', label: 'Hospitals & Branches', icon: 'building' },
      { id: 'departments', label: 'Departments', icon: 'building' },
      { id: 'doctors', label: 'Doctors Directory', icon: 'user' },
      { id: 'lab-catalog', label: 'Lab Test Catalog', icon: 'flask' },
    ],
  },
  {
    title: 'USERS & ACCESS',
    items: [
      { id: 'sub-admins', label: 'Hospital Admins', icon: 'shield' },
      { id: 'all-users', label: 'All Users (App Roles)', icon: 'users' },
      { id: 'staff-credentials', label: 'Staff Credentials', icon: 'key' },
    ],
  },
  {
    title: 'PATIENT & CLINICAL',
    items: [
      { id: 'patients', label: 'Patient Directory', icon: 'user-card' },
      { id: 'appointments', label: 'Appointments', icon: 'calendar' },
      { id: 'consultations', label: 'Consultation Records', icon: 'clipboard' },
      { id: 'prescriptions', label: 'Prescriptions', icon: 'file-text' },
    ],
  },
  {
    title: 'BILLING & LAB',
    items: [
      { id: 'patient-billing', label: 'Patient Billing', icon: 'wallet' },
      { id: 'test-orders', label: 'Test Orders', icon: 'list-checks' },
      { id: 'lab-reports', label: 'Lab Reports', icon: 'microscope' },
    ],
  },
  {
    title: 'REPORTS & AUDIT',
    items: [
      { id: 'reports-export', label: 'Reports & Export', icon: 'bar-chart' },
      { id: 'audit-logs', label: 'Audit Trail Logs', icon: 'history' },
    ],
  },
]

export function normalizePortalRole(role) {
  const r = String(role || '').trim().toLowerCase()
  if (r === 'patient') return 'Patient'
  if (r === 'doctor') return 'Doctor'
  if (r === 'reception' || r === 'receptionist') return 'Reception'
  if (r === 'lab' || r === 'lab technician') return 'Lab'
  if (r === 'hospital admin' || r === 'sub-admin' || r === 'sub admin') {
    return 'Hospital Admin'
  }
  return 'Admin'
}

export function getDefaultRouteForRole(role) {
  const portal = normalizePortalRole(role)
  if (portal === 'Patient') return 'patient-dashboard'
  if (portal === 'Doctor') return 'doctor-dashboard'
  if (portal === 'Reception') return 'reception-dashboard'
  if (portal === 'Lab') return 'lab-dashboard'
  if (portal === 'Hospital Admin') return 'hospital-admin'
  return 'dashboard'
}

export function getSidebarSectionsForRole(role) {
  const portal = normalizePortalRole(role)
  if (portal === 'Patient') {
    return [
      {
        title: 'PATIENT PORTAL',
        items: [
          { id: 'patient-dashboard', label: 'Dashboard', icon: 'home' },
          { id: 'patient-doctors', label: 'Our Doctors & Book', icon: 'user' },
          { id: 'patient-appointments', label: 'My Appointments', icon: 'calendar' },
          { id: 'patient-consultations', label: 'Consultation Records', icon: 'clipboard' },
          { id: 'patient-prescriptions', label: 'Prescriptions', icon: 'file-text' },
          { id: 'patient-lab-reports', label: 'Lab Reports & Orders', icon: 'microscope' },
        ],
      },
      {
        title: 'ACCOUNT',
        items: [{ id: 'portal-profile', label: 'My Profile', icon: 'user-card' }],
      },
    ]
  }
  if (portal === 'Doctor') {
    return [
      {
        title: 'HOSPITAL · DOCTOR',
        items: [
          { id: 'doctor-dashboard', label: 'Doctor Dashboard', icon: 'home' },
          { id: 'doctor-appointments', label: 'Appointments & Queue', icon: 'calendar' },
          { id: 'consultations', label: 'Consultation Records', icon: 'clipboard' },
          { id: 'prescriptions', label: 'Prescriptions', icon: 'file-text' },
          { id: 'doctor-lab-reports', label: 'Lab Orders & Reports', icon: 'microscope' },
          { id: 'lab-catalog', label: 'Lab Test Catalog', icon: 'flask' },
        ],
      },
      {
        title: 'ACCOUNT',
        items: [{ id: 'portal-profile', label: 'My Profile', icon: 'user-card' }],
      },
    ]
  }
  if (portal === 'Reception') {
    return [
      {
        title: 'HOSPITAL · RECEPTION',
        items: [
          { id: 'reception-dashboard', label: 'Reception Desk', icon: 'home' },
          { id: 'patients', label: 'Patient Directory', icon: 'user-card' },
          { id: 'patient-billing', label: 'Patient Billing', icon: 'wallet' },
          { id: 'appointments', label: 'Appointments & OPD', icon: 'calendar' },
          { id: 'doctors', label: 'Doctors Availability', icon: 'user' },
          { id: 'test-orders', label: 'Lab Test Booking', icon: 'list-checks' },
          { id: 'lab-catalog', label: 'Lab Test Catalog', icon: 'flask' },
        ],
      },
      {
        title: 'ACCOUNT',
        items: [{ id: 'portal-profile', label: 'My Profile', icon: 'user-card' }],
      },
    ]
  }
  if (portal === 'Lab') {
    return [
      {
        title: 'LABORATORY PANEL',
        items: [
          { id: 'lab-dashboard', label: 'Lab Dashboard', icon: 'home' },
          { id: 'lab-orders', label: 'Test Orders & Pipeline', icon: 'list-checks' },
          { id: 'lab-results', label: 'Result Entry & Publish', icon: 'clipboard' },
          { id: 'lab-reports', label: 'Lab Reports History', icon: 'microscope' },
          { id: 'lab-catalog', label: 'Lab Test Catalog', icon: 'flask' },
        ],
      },
      {
        title: 'ACCOUNT',
        items: [{ id: 'portal-profile', label: 'My Profile', icon: 'user-card' }],
      },
    ]
  }
  return SIDEBAR_SECTIONS
}
