import { apiRequest } from './client'

export function fetchReportExports() {
  return apiRequest('/reports-export')
}

export function generateReportExport(payload) {
  return apiRequest('/reports-export', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchReportExportById(id) {
  return apiRequest(`/reports-export/${id}`)
}

export function deleteReportExport(id) {
  return apiRequest(`/reports-export/${id}`, {
    method: 'DELETE',
  })
}
