import { apiRequest } from './client'

export function fetchLabTests() {
  return apiRequest('/lab-tests')
}

export function createLabTest(payload) {
  return apiRequest('/lab-tests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateLabTest(id, payload) {
  return apiRequest(`/lab-tests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function toggleLabTestStatus(id) {
  return apiRequest(`/lab-tests/${id}/status`, {
    method: 'PATCH',
  })
}

export function deleteLabTest(id) {
  return apiRequest(`/lab-tests/${id}`, {
    method: 'DELETE',
  })
}
