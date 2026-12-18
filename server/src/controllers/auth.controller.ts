import { Request, Response, NextFunction } from 'express';
import { loginAdmin, getAdminById } from '../services/auth.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    console.log(email, password, '1234567890')
    const result = await loginAdmin(email || '', password || '');

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin?.id) {
      res.status(401).json({
        success: false,
        message: 'Not authorized',
      });
      return;
    }

    const admin = await getAdminById(req.admin.id);
    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (error) {
    next(error);
  }
};
