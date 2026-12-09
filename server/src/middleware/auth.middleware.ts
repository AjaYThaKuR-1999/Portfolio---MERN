import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Admin } from '../models/admin.model';
import { env } from '../config/env';

export interface AuthenticatedRequest extends Request {
  admin?: {
    id: string;
    name: string;
    email: string;
  };
}

interface TokenPayload {
  id: string;
  email: string;
}

export async function protectAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Not authorized: missing token',
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      res.status(401).json({
        success: false,
        message: 'Not authorized: admin account no longer exists',
      });
      return;
    }

    req.admin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: 'Not authorized: invalid or expired token',
    });
  }
}
