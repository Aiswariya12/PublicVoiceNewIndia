// Environment-aware backend URL resolver for both local Vite proxy and split cloud deployments
const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const API_ORIGIN = rawBase;
export const API_BASE = `${rawBase}/api`;

export function resolveMediaUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path) || path.startsWith('blob:') || path.startsWith('data:')) {
    return path;
  }
  return `${rawBase}${path.startsWith('/') ? path : `/${path}`}`;
}
