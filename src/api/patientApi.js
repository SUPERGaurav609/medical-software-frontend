import { apiRequest } from './client'

function buildPatientRequestBody(payload) {
  if (!payload?.avatarFile && !payload?.removeAvatar) {
    return JSON.stringify(payload)
  }

  const formData = new FormData()
  if (payload.name !== undefined) formData.append('name', payload.name)
  if (payload.email !== undefined) formData.append('email', payload.email)
  if (payload.password) formData.append('password', payload.password)
  if (payload.age !== undefined) formData.append('age', String(payload.age))
  if (payload.gender !== undefined) formData.append('gender', payload.gender)
  if (payload.bloodGroup !== undefined) {
    formData.append('bloodGroup', payload.bloodGroup)
  }
  if (payload.phone !== undefined) formData.append('phone', payload.phone)
  if (payload.status !== undefined) formData.append('status', payload.status)
  if (payload.avatarFile) formData.append('avatar', payload.avatarFile)
  if (payload.removeAvatar) formData.append('removeAvatar', 'true')
  return formData
}

export function fetchPatients() {
  return apiRequest('/patients')
}

export function createPatient(payload) {
  return apiRequest('/patients', {
    method: 'POST',
    body: buildPatientRequestBody(payload),
  })
}

export function updatePatient(id, payload) {
  return apiRequest(`/patients/${id}`, {
    method: 'PUT',
    body: buildPatientRequestBody(payload),
  })
}

export function deletePatient(id) {
  return apiRequest(`/patients/${id}`, {
    method: 'DELETE',
  })
}
