import { apiRequest } from './client'

function buildUserRequestBody(payload) {
  if (!payload?.avatarFile && !payload?.removeAvatar) {
    return JSON.stringify(payload)
  }

  const formData = new FormData()
  if (payload.name !== undefined) formData.append('name', payload.name)
  if (payload.email !== undefined) formData.append('email', payload.email)
  if (payload.phone !== undefined) formData.append('phone', payload.phone)
  if (payload.role !== undefined) formData.append('role', payload.role)
  if (payload.department !== undefined) {
    formData.append('department', payload.department)
  }
  if (payload.hospitalId) formData.append('hospitalId', payload.hospitalId)
  if (payload.status !== undefined) formData.append('status', payload.status)
  if (payload.password) formData.append('password', payload.password)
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
  if (payload.permissions) {
    formData.append('permissions', JSON.stringify(payload.permissions))
  }
  if (payload.avatarFile) {
    formData.append('avatar', payload.avatarFile)
  }
  if (payload.removeAvatar) {
    formData.append('removeAvatar', 'true')
  }
  return formData
}

export function fetchUsers() {
  return apiRequest('/users')
}

export function createUser(payload) {
  return apiRequest('/users', {
    method: 'POST',
    body: buildUserRequestBody(payload),
  })
}

export function updateUser(id, payload) {
  return apiRequest(`/users/${id}`, {
    method: 'PUT',
    body: buildUserRequestBody(payload),
  })
}

export function toggleUserStatus(id) {
  return apiRequest(`/users/${id}/status`, {
    method: 'PATCH',
  })
}

export function deleteUser(id) {
  return apiRequest(`/users/${id}`, {
    method: 'DELETE',
  })
}
