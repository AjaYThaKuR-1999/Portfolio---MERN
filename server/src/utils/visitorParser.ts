import { Request } from 'express';
import geoip from 'geoip-lite';
import { UAParser } from 'ua-parser-js';
import { DeviceCategory } from '../models/visitorVisit.model';

const BOT_REGEX =
  /bot|crawl|spider|slurp|bingpreview|lighthouse|headless|facebookexternalhit|whatsapp|telegrambot|curl|wget/i;

export function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0]
      : req.ip || req.socket.remoteAddress || '';

  const cleaned = raw.trim().replace(/^::ffff:/, '');
  return cleaned === '::1' ? '127.0.0.1' : cleaned || 'Unknown';
}

export function lookupGeo(ip: string, fallbackTimezone = '') {
  if (
    ip === '127.0.0.1' ||
    ip === 'Unknown' ||
    ip.startsWith('192.168.') ||
    ip.startsWith('10.')
  ) {
    return {
      country: 'Local',
      region: '',
      city: 'Dev',
      timezone: fallbackTimezone,
    };
  }

  const geo = geoip.lookup(ip);
  if (!geo) {
    return {
      country: 'Unknown',
      region: '',
      city: 'Unknown',
      timezone: fallbackTimezone,
    };
  }

  return {
    country: geo.country || 'Unknown',
    region: geo.region || '',
    city: geo.city || 'Unknown',
    timezone: geo.timezone || fallbackTimezone,
  };
}

export function parseUserAgent(uaString = ''): {
  browser: string;
  os: string;
  deviceType: DeviceCategory;
  isBot: boolean;
} {
  const isBot = BOT_REGEX.test(uaString);
  const parser = new UAParser(uaString);
  const result = parser.getResult();

  let deviceType: DeviceCategory = 'Desktop';
  if (isBot) {
    deviceType = 'Bot';
  } else if (result.device.type === 'mobile') {
    deviceType = 'Mobile';
  } else if (result.device.type === 'tablet') {
    deviceType = 'Tablet';
  }

  return {
    browser: result.browser.name || 'Unknown',
    os: result.os.name || 'Unknown',
    deviceType,
    isBot,
  };
}

export function normalizeReferrer(rawReferrer = ''): string {
  const trimmed = rawReferrer.trim();
  if (!trimmed || trimmed.toLowerCase() === 'direct') return 'Direct';

  try {
    const url = new URL(trimmed);
    return url.hostname.replace(/^www\./, '') || 'Direct';
  } catch {
    return trimmed.slice(0, 80);
  }
}
