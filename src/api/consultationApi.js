import { apiRequest } from './client'

export function fetchConsultations() {
  return apiRequest('/consultations')
}

export function createConsultation(payload) {
  return apiRequest('/consultations', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateConsultation(id, payload) {
  return apiRequest(`/consultations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteConsultation(id) {
  return apiRequest(`/consultations/${id}`, {
    method: 'DELETE',
  })
}
