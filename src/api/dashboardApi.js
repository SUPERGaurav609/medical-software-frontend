import { apiRequest } from './client'

export function fetchDashboardSummary(range = '7d') {
  return apiRequest(`/dashboard?range=${encodeURIComponent(range)}`)
}
