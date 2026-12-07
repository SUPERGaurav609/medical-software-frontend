import { apiRequest } from './client'

export function fetchTestOrders() {
  return apiRequest('/test-orders')
}

export function createTestOrder(payload) {
  return apiRequest('/test-orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateTestOrder(id, payload) {
  return apiRequest(`/test-orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteTestOrder(id) {
  return apiRequest(`/test-orders/${id}`, {
    method: 'DELETE',
  })
}
