import { apiRequest } from './client'

export function fetchAppointments() {
  return apiRequest('/appointments')
}

export function createAppointment(payload) {
  return apiRequest('/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateAppointment(id, payload) {
  return apiRequest(`/appointments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function approveAppointmentQueue(id, payload = {}) {
  return apiRequest(`/appointments/${id}/approve-queue`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteAppointment(id) {
  return apiRequest(`/appointments/${id}`, {
    method: 'DELETE',
  })
}
