import { apiRequest } from './client'

export function fetchDepartments() {
  return apiRequest('/departments')
}

export function createDepartment(payload) {
  return apiRequest('/departments', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateDepartment(id, payload) {
  return apiRequest(`/departments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function toggleDepartmentStatus(id) {
  return apiRequest(`/departments/${id}/status`, {
    method: 'PATCH',
  })
}

export function deleteDepartment(id) {
  return apiRequest(`/departments/${id}`, {
    method: 'DELETE',
  })
}
