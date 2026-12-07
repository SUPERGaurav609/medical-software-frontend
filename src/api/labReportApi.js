import { apiRequest } from './client'

export function fetchLabReports() {
  return apiRequest('/lab-reports')
}

export function createLabReport(payload) {
  return apiRequest('/lab-reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateLabReport(id, payload) {
  return apiRequest(`/lab-reports/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteLabReport(id) {
  return apiRequest(`/lab-reports/${id}`, {
    method: 'DELETE',
  })
}
