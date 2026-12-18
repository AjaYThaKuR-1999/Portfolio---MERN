import { Request, Response, NextFunction } from 'express';
import {
  getProfile,
  updateProfile,
  updateResume,
  updateAvatar,
} from '../services/profile.service';

export const getProfileHandler = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await getProfile();
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

export const updateProfileHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await updateProfile(req.body);
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

export const uploadResumeHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Please attach a PDF file under field "resume"',
      });
      return;
    }

    const profile = await updateResume(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatarHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Please attach an image file under field "avatar"',
      });
      return;
    }

    const profile = await updateAvatar(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};
