import { request } from './client';
import { API_BASE } from '../config/env';

export async function getRecentLiveEventsApi() {
  return request('/live/recent', { method: 'GET' });
}

export function subscribeLiveStream(onEvent, onConnectionChange) {
  let es = null;
  let closed = false;
  let retryTimer = null;

  const connect = () => {
    if (closed) return;
    try {
      es = new EventSource(`${API_BASE}/live/stream`);
      es.addEventListener('connected', () => {
        onConnectionChange?.(true);
      });
      es.addEventListener('issue-event', (e) => {
        try {
          const parsed = JSON.parse(e.data);
          onEvent?.(parsed);
        } catch {
          // ignore malformed event
        }
      });
      es.onerror = () => {
        onConnectionChange?.(false);
        es?.close();
        if (!closed) {
          retryTimer = setTimeout(connect, 5000);
        }
      };
    } catch {
      onConnectionChange?.(false);
      if (!closed) {
        retryTimer = setTimeout(connect, 5000);
      }
    }
  };

  connect();

  return () => {
    closed = true;
    if (retryTimer) clearTimeout(retryTimer);
    es?.close();
  };
}
