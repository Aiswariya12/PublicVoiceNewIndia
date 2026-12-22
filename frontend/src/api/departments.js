import { request } from './client';

export async function getDepartmentsApi(locationId) {
  const qs = locationId ? `?locationId=${locationId}` : '';
  return request(`/departments${qs}`, { method: 'GET' });
}
