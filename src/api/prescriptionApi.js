import { apiRequest } from './client'

export function fetchPrescriptions() {
  return apiRequest('/prescriptions')
}

export function createPrescription(payload) {
  return apiRequest('/prescriptions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updatePrescription(id, payload) {
  return apiRequest(`/prescriptions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deletePrescription(id) {
  return apiRequest(`/prescriptions/${id}`, {
    method: 'DELETE',
  })
}
