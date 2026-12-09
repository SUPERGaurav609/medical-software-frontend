import { apiRequest } from './client'

function buildDoctorRequestBody(payload) {
  if (!payload?.avatarFile && !payload?.removeAvatar) {
    return JSON.stringify(payload)
  }

  const formData = new FormData()
  if (payload.name !== undefined) formData.append('name', payload.name)
  if (payload.email !== undefined) formData.append('email', payload.email)
  if (payload.phone !== undefined) formData.append('phone', payload.phone)
  if (payload.password) formData.append('password', payload.password)
  if (payload.department !== undefined) {
    formData.append('department', payload.department)
  }
  if (payload.hospitalId) formData.append('hospitalId', payload.hospitalId)
  if (payload.specialization !== undefined) {
    formData.append('specialization', payload.specialization)
  }
  if (payload.qualifications !== undefined) {
    formData.append('qualifications', payload.qualifications)
  }
  if (payload.fee !== undefined) formData.append('fee', String(payload.fee))
  if (payload.room !== undefined) formData.append('room', payload.room)
  if (payload.schedule !== undefined) {
    formData.append('schedule', payload.schedule)
  }
  if (payload.status !== undefined) formData.append('status', payload.status)
  if (payload.avatarFile) formData.append('avatar', payload.avatarFile)
  if (payload.removeAvatar) formData.append('removeAvatar', 'true')
  return formData
}

export function fetchDoctors() {
  return apiRequest('/doctors')
}

export function createDoctor(payload) {
  return apiRequest('/doctors', {
    method: 'POST',
    body: buildDoctorRequestBody(payload),
  })
}

export function updateDoctor(id, payload) {
  return apiRequest(`/doctors/${id}`, {
    method: 'PUT',
    body: buildDoctorRequestBody(payload),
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
