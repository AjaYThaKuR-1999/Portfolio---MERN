import { Request, Response, NextFunction } from 'express';
import {
  recordVisit,
  recordEvent,
  getAnalyticsOverview,
  VisitPayload,
  EventPayload,
} from '../services/analytics.service';

export const trackVisit = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const visit = await recordVisit(req, req.body as VisitPayload);
    res.status(201).json({
      success: true,
      data: { id: visit._id, isBot: visit.isBot },
    });
  } catch (error) {
    next(error);
  }
};

export const trackEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const event = await recordEvent(req, req.body as EventPayload);
    res.status(201).json({
      success: true,
      data: { id: event._id },
    });
  } catch (error) {
    next(error);
  }
};

export const getOverview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawDays = Number(req.query.days);
    const days = Number.isFinite(rawDays) && rawDays > 0 ? Math.min(rawDays, 365) : 30;

    const overview = await getAnalyticsOverview(days);
    res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    next(error);
  }
};
