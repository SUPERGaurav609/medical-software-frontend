import { apiRequest } from './client'

export function fetchAuditLogs() {
  return apiRequest('/audit-logs')
}

export function deleteAuditLog(id) {
  return apiRequest(`/audit-logs/${id}`, {
    method: 'DELETE',
  })
}
