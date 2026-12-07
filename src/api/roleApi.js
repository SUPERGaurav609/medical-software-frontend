import { apiRequest } from './client'

export function fetchRoles() {
  return apiRequest('/roles')
}

export function createRole(payload) {
  return apiRequest('/roles', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateRole(id, payload) {
  return apiRequest(`/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function updateRolePermissions(id, permissions) {
  return apiRequest(`/roles/${id}/permissions`, {
    method: 'PUT',
    body: JSON.stringify({ permissions }),
  })
}

export function deleteRole(id) {
  return apiRequest(`/roles/${id}`, {
    method: 'DELETE',
  })
}
