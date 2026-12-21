import { apiRequest } from './client'

export function fetchHospitalAdminOverview({ hospitalId = 'all', range = '30d' } = {}) {
  const params = new URLSearchParams()
  if (hospitalId) params.set('hospitalId', hospitalId)
  if (range) params.set('range', range)
  return apiRequest(`/hospital-admin/overview?${params.toString()}`)
}

export function createHospitalTransaction(payload) {
  return apiRequest('/hospital-admin/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateHospitalTransaction(id, payload) {
  return apiRequest(`/hospital-admin/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteHospitalTransaction(id) {
  return apiRequest(`/hospital-admin/transactions/${id}`, {
    method: 'DELETE',
  })
}

export function collectFeePayment(payload) {
  return apiRequest('/hospital-admin/collect', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function fetchPatientBill({ patientName = '', patientId = '', hospitalId = 'all' } = {}) {
  const params = new URLSearchParams()
  if (patientName) params.set('patientName', patientName)
  if (patientId) params.set('patientId', patientId)
  if (hospitalId) params.set('hospitalId', hospitalId)
  return apiRequest(`/hospital-admin/patient-bill?${params.toString()}`)
}

export function fetchAllPatientBills({ hospitalId = 'all' } = {}) {
  const params = new URLSearchParams()
  if (hospitalId) params.set('hospitalId', hospitalId)
  return apiRequest(`/hospital-admin/patient-bills?${params.toString()}`)
}
