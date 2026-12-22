import { request } from './client';

export async function getCommunityGroupsApi(locationId) {
  const qs = locationId ? `?locationId=${locationId}` : '';
  return request(`/community/groups${qs}`, { method: 'GET' });
}

export async function createCommunityGroupApi(data) {
  return request('/community/groups', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getCommunityProjectsApi() {
  return request('/community/projects', { method: 'GET' });
}

export async function adoptIssueApi(issueId, payload) {
  return request(`/community/adopt/${issueId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCommunityProgressApi(projectId, payload) {
  return request(`/community/projects/${projectId}/progress`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function completeCommunityProjectApi(projectId, payload) {
  return request(`/community/projects/${projectId}/complete`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
