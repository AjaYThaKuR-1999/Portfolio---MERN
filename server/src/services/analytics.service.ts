import { Request } from 'express';
import { VisitorVisit } from '../models/visitorVisit.model';
import { VisitorEvent } from '../models/visitorEvent.model';
import { Inquiry } from '../models/inquiry.model';
import {
  extractClientIp,
  lookupGeo,
  parseUserAgent,
  normalizeReferrer,
} from '../utils/visitorParser';

export interface VisitPayload {
  sessionId?: string;
  referrer?: string;
  screenResolution?: string;
  timezone?: string;
  language?: string;
}

export interface EventPayload {
  sessionId?: string;
  eventType?: string;
  path?: string;
  metadata?: Record<string, unknown>;
}

function aggregateByField(field: string, match: Record<string, unknown>, limit = 6) {
  return VisitorVisit.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit },
    { $project: { _id: 0, name: { $ifNull: ['$_id', 'Unknown'] }, count: 1 } },
  ]);
}

export async function recordVisit(req: Request, payload: VisitPayload) {
  try {
    const ip = extractClientIp(req);
    const geo = lookupGeo(ip, payload.timezone || '');
    const ua = parseUserAgent(req.headers['user-agent'] || '');

    return await VisitorVisit.create({
      sessionId: payload.sessionId || `${Date.now()}-anon`,
      ip,
      country: geo.country,
      region: geo.region,
      city: geo.city,
      timezone: geo.timezone,
      browser: ua.browser,
      os: ua.os,
      deviceType: ua.deviceType,
      referrer: normalizeReferrer(payload.referrer || req.headers.referer || ''),
      screenResolution: payload.screenResolution || '',
      language: payload.language || '',
      isBot: ua.isBot,
    });
  } catch (error) {
    throw error;
  }
}

export async function recordEvent(_req: Request, payload: EventPayload) {
  try {
    if (!payload.eventType) {
      throw Object.assign(new Error('eventType is required'), { statusCode: 400 });
    }

    const sessionId = payload.sessionId || `${Date.now()}-anon`;
    const visit = await VisitorVisit.findOne({ sessionId })
      .sort({ createdAt: -1 })
      .select('_id');

    return await VisitorEvent.create({
      ...(visit && { visitorId: visit._id }),
      sessionId,
      eventType: payload.eventType,
      path: payload.path || '/',
      metadata: payload.metadata || {},
    });
  } catch (error) {
    throw error;
  }
}

export async function getAnalyticsOverview(days = 30) {
  try {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const humanFilter = { isBot: false };
    const recentFilter = { isBot: false, createdAt: { $gte: since } };

    const [
      totalVisits,
      uniqueVisitorResult,
      botVisits,
      resumeDownloads,
      projectClicks,
      totalInquiries,
      byCountry,
      byBrowser,
      byDevice,
      byReferrer,
      topProjects,
      dailyTrend,
      recentVisits,
    ] = await Promise.all([
      VisitorVisit.countDocuments(humanFilter),
      VisitorVisit.aggregate([
        { $match: humanFilter },
        {
          $group: {
            _id: {
              $cond: [
                { $and: [{ $ne: ['$ip', 'Unknown'] }, { $ne: ['$ip', ''] }] },
                '$ip',
                '$sessionId',
              ],
            },
          },
        },
        { $count: 'count' },
      ]),
      VisitorVisit.countDocuments({ isBot: true }),
      VisitorEvent.countDocuments({ eventType: 'resume_download' }),
      VisitorEvent.countDocuments({ eventType: 'project_click' }),
      Inquiry.countDocuments(),
      aggregateByField('country', humanFilter),
      aggregateByField('browser', humanFilter),
      aggregateByField('deviceType', humanFilter),
      aggregateByField('referrer', humanFilter),
      VisitorEvent.aggregate([
        { $match: { eventType: 'project_click' } },
        { $group: { _id: '$metadata.title', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, title: { $ifNull: ['$_id', 'Untitled'] }, count: 1 } },
      ]),
      VisitorVisit.aggregate([
        { $match: recentFilter },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            visits: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: '$_id', visits: 1 } },
      ]),
      VisitorVisit.find(humanFilter)
        .sort({ createdAt: -1 })
        .limit(50)
        .select(
          'sessionId ip country region city browser os deviceType referrer screenResolution createdAt'
        )
        .lean(),
    ]);

    // Attach chronological VisitorEvents to each visit (by visitorId or sessionId)
    const visitIds = recentVisits.map((v) => v._id);
    const sessionIds = recentVisits.map((v) => v.sessionId).filter(Boolean);

    const relatedEvents =
      visitIds.length > 0
        ? await VisitorEvent.find({
            $or: [
              { visitorId: { $in: visitIds } },
              { sessionId: { $in: sessionIds } },
            ],
          })
            .sort({ createdAt: 1 })
            .select('visitorId sessionId eventType path metadata createdAt')
            .lean()
        : [];

    const visitsWithEvents = recentVisits.map((visit) => {
      const vid = visit._id.toString();
      const events = relatedEvents.filter(
        (ev) =>
          (ev.visitorId && ev.visitorId.toString() === vid) ||
          ev.sessionId === visit.sessionId
      );
      return { ...visit, events };
    });

    const uniqueVisitors = uniqueVisitorResult[0]?.count || 0;

    return {
      summary: {
        totalVisits,
        uniqueVisitors,
        resumeDownloads,
        projectClicks,
        totalInquiries,
        botVisits,
      },
      byCountry,
      byBrowser,
      byDevice,
      byReferrer,
      topProjects,
      dailyTrend,
      recentVisits: visitsWithEvents,
    };
  } catch (error) {
    throw error;
  }
}
