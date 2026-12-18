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
    const visitRecorded = sessionStorage.getItem('visit_recorded');
    const pageKey = `viewed_${location.pathname}`;

    const record = async () => {
      if (!visitRecorded) {
        const params = new URLSearchParams(location.search);
        const utmSource = params.get('utm_source');
        const referrer = utmSource || document.referrer || 'Direct';

        try {
          await api.post('/analytics/visit', {
            sessionId,
            referrer,
            screenResolution: `${window.screen.width}x${window.screen.height}`,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
            language: navigator.language || '',
          });
          sessionStorage.setItem('visit_recorded', '1');
        } catch {
          return;
        }
      }

      if (!sessionStorage.getItem(pageKey)) {
        try {
          await api.post('/analytics/event', {
            sessionId,
            eventType: 'page_view',
            path: location.pathname,
            metadata: { title: document.title },
          });
          sessionStorage.setItem(pageKey, '1');
        } catch {
          // Silently ignore telemetry errors
        }
      }
    };

    record();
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
