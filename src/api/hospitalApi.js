import { apiRequest } from './client'

export function fetchHospitals() {
  return apiRequest('/hospitals')
}

export function createHospital(payload) {
  return apiRequest('/hospitals', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateHospital(id, payload) {
  return apiRequest(`/hospitals/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteHospital(id) {
  return apiRequest(`/hospitals/${id}`, {
    method: 'DELETE',
  })
}
