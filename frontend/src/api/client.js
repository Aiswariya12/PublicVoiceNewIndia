// Live Spring Boot API Client — connects directly to PostgreSQL-backed REST API
import { API_BASE } from '../config/env';

const BASE_URL = API_BASE;

export const BACKEND_STATE = {
  isLive: false,
  checked: false,
  lastPing: null,
  latency: null,
};

export async function pingBackend() {
  const startTime = performance.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${BASE_URL}/auth/ping`, {
      method: 'GET',
      signal: controller.signal,
    }).catch(() => null);
    clearTimeout(timeoutId);

    if (res && res.ok) {
      BACKEND_STATE.isLive = true;
      BACKEND_STATE.latency = Math.round(performance.now() - startTime);
      BACKEND_STATE.checked = true;
      BACKEND_STATE.lastPing = new Date().toLocaleTimeString();
      return true;
    }
  } catch {
    // offline
  }
  BACKEND_STATE.isLive = false;
  BACKEND_STATE.latency = null;
  BACKEND_STATE.checked = true;
  BACKEND_STATE.lastPing = new Date().toLocaleTimeString();
  return false;
}

export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('pvi_token');
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    BACKEND_STATE.isLive = false;
    const isLocal = !BASE_URL || BASE_URL.includes('localhost') || BASE_URL.includes('127.0.0.1');
    const err = new Error(
      isLocal
        ? 'Cannot reach the API server. Please make sure the backend is running.'
        : 'Server is restarting or temporarily unreachable. Please retry in a few seconds.'
    );
    err.isNetworkError = true;
    throw err;
  }

  BACKEND_STATE.isLive = true;

  if (res.ok) {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return await res.json();
    }
    return await res.text();
  }

  const errorBody = await res.json().catch(() => null);
  const errorMsg =
    errorBody?.error ||
    errorBody?.message ||
    (res.status === 401 || res.status === 403
      ? 'Please sign in to perform this action.'
      : `Request failed with status ${res.status}`);

  const err = new Error(errorMsg);
  err.status = res.status;
  err.body = errorBody;
  throw err;
}
