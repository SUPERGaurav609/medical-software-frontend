import { apiRequest } from './client'

export function fetchStaffCredentials() {
  return apiRequest('/credentials')
}

export function resetStaffPassword(id, payload) {
  return apiRequest(`/credentials/${id}/reset-password`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function toggleStaff2FA(id) {
  return apiRequest(`/credentials/${id}/two-factor`, {
    method: 'PATCH',
  })
}

export function toggleStaffLock(id) {
  return apiRequest(`/credentials/${id}/lock`, {
    method: 'PATCH',
  })
}
