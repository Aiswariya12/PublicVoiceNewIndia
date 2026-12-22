import { request } from './client';
import { API_BASE } from '../config/env';

export async function getAnalyticsSummaryApi(locationId) {
  const qs = locationId ? `?locationId=${locationId}` : '';
  return request(`/analytics/summary${qs}`, { method: 'GET' });
}

export async function getDashboardStatsApi(locationId) {
  const qs = locationId ? `?locationId=${locationId}` : '';
  return request(`/analytics/dashboard${qs}`, { method: 'GET' });
}

export async function getHistoricalStatsApi(locationId, years = 5) {
  const params = new URLSearchParams();
  if (locationId) params.set('locationId', locationId);
  params.set('years', String(years));
  return request(`/analytics/historical?${params.toString()}`, { method: 'GET' });
}

export function getCsvExportUrl(locationId, years = 5) {
  const params = new URLSearchParams();
  if (locationId) params.set('locationId', locationId);
  params.set('years', String(years));
  return `${API_BASE}/analytics/export/csv?${params.toString()}`;
}
