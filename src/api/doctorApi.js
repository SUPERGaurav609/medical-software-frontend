import { apiRequest } from './client'

export function fetchDoctors() {
  return apiRequest('/doctors')
}

export function createDoctor(payload) {
  return apiRequest('/doctors', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateDoctor(id, payload) {
  return apiRequest(`/doctors/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function toggleDoctorStatus(id) {
  return apiRequest(`/doctors/${id}/status`, {
    method: 'PATCH',
  })
}

export function deleteDoctor(id) {
  return apiRequest(`/doctors/${id}`, {
    method: 'DELETE',
  })
}
