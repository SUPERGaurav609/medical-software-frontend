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

export function registerPatientWeb(payload) {
  return apiRequest('/auth/patient/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchMyAccount() {
  return apiRequest('/auth/me')
}

export function updateMyAccount(formData) {
  return apiRequest('/auth/me', {
    method: 'PUT',
    body: formData,
  })
}

export function changeMyPassword(payload) {
  return apiRequest('/auth/change-password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}
