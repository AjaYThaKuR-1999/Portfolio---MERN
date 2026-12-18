import { Request, Response, NextFunction } from 'express';
import {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from '../services/inquiry.service';
import { InquiryStatus } from '../models/inquiry.model';

export const submitInquiryHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const inquiry = await createInquiry(req.body);
    res.status(201).json({ success: true, data: inquiry });
  } catch (error) {
    next(error);
  }
};

export const getInquiriesHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const inquiries = await listInquiries(status);
    res.status(200).json({ success: true, data: inquiries });
  } catch (error) {
    next(error);
  }
};

export const updateInquiryStatusHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status } = req.body as { status: InquiryStatus };
    const inquiry = await updateInquiryStatus(String(req.params.id), status);
    res.status(200).json({ success: true, data: inquiry });
  } catch (error) {
    next(error);
  }
};

export const deleteInquiryHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await deleteInquiry(String(req.params.id));
    res.status(200).json({ success: true, message: 'Inquiry deleted' });
  } catch (error) {
    next(error);
  }
};
