import { request } from './client';

export async function getAllIssuesApi(filters = {}) {
  const params = new URLSearchParams();
  if (filters.locationId) params.set('locationId', filters.locationId);
  if (filters.status && filters.status !== 'ALL') params.set('status', filters.status);
  if (filters.category && filters.category !== 'ALL' && filters.category !== 'RESOLVED') {
    params.set('category', filters.category);
  }
  if (filters.source && filters.source !== 'ALL') params.set('source', filters.source);
  const qs = params.toString();
  return request(`/issues${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function getIssueDetailApi(id) {
  return request(`/issues/${id}`, { method: 'GET' });
}

export async function trackIssueByCodeApi(code) {
  return request(`/issues/track/${encodeURIComponent(code.trim())}`, { method: 'GET' });
}

export async function createIssueApi(data) {
  return request('/issues', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateIssueStatusApi(id, payload) {
  const body = typeof payload === 'string' ? { status: payload } : payload;
  return request(`/issues/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export async function verifyIssueApi(id, payload) {
  return request(`/issues/${id}/verify`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function resolveIssueApi(id, payload) {
  return request(`/issues/${id}/resolve`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function toggleSupportApi(id) {
  return request(`/issues/${id}/support`, { method: 'POST' });
}

export async function addCommentApi(id, content) {
  return request(`/issues/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export async function uploadIssueMediaApi(issueId, file, mediaType = 'BEFORE_PHOTO') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('mediaType', mediaType);
  return request(`/media/issues/${issueId}`, {
    method: 'POST',
    body: formData,
  });
}

export async function analyzeIssueDraftApi(data) {
  return request('/ai/analyze', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
