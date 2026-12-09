import { useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';

function getOrCreateVisitorSessionId() {
  let sid = sessionStorage.getItem('visitor_session_id');
  if (!sid) {
    sid = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    sessionStorage.setItem('visitor_session_id', sid);
  }
  return sid;
}

export function useAnalytics(enabled = true) {
  const location = useLocation();

  useEffect(() => {
    // Do not track admin dashboard routes as public visitor traffic
    if (!enabled || location.pathname.startsWith('/admin')) return;

    const sessionId = getOrCreateVisitorSessionId();
    const visitKey = `visited_${location.pathname}`;
    if (sessionStorage.getItem(visitKey)) return;

    const params = new URLSearchParams(location.search);
    const utmSource = params.get('utm_source');
    const referrer = utmSource || document.referrer || 'Direct';

    const payload = {
      sessionId,
      path: location.pathname,
      referrer,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      language: navigator.language || '',
    };

    api
      .post('/analytics/visit', payload)
      .then(() => {
        sessionStorage.setItem(visitKey, '1');
      })
      .catch(() => {
        // Silently ignore telemetry errors so visitor UX is never impacted
      });
  }, [enabled, location.pathname, location.search]);

  const trackEvent = useCallback(async (eventType, metadata = {}) => {
    try {
      await api.post('/analytics/event', {
        sessionId: getOrCreateVisitorSessionId(),
        eventType,
        path: window.location.pathname,
        metadata,
      });
    } catch {
      // Silently ignore
    }
  }, []);

  return { trackEvent };
}
