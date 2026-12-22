import { request } from './client';

export async function getAllLocationsApi() {
  return request('/locations', { method: 'GET' });
}

export async function searchLocationsApi(query) {
  return request(`/locations/search?q=${encodeURIComponent(query || '')}`, {
    method: 'GET',
  });
}

export async function findNearbyLocationsApi(lat, lng, radiusKm = 150) {
  return request(`/locations/nearby?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`, {
    method: 'GET',
  });
}
