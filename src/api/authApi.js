import { apiRequest } from './client'

export function loginAdmin(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function registerAdmin(payload) {
  return apiRequest('/auth/admin/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchAdminProfile() {
  return apiRequest('/admin/profile')
}

export function updateAdminProfile(formData) {
  return apiRequest('/admin/profile', {
    method: 'PUT',
    body: formData,
  })
}

export function changeAdminPassword(payload) {
  return apiRequest('/admin/change-password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}
