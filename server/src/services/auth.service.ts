import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Admin } from '../models/admin.model';
import { env } from '../config/env';

export interface AuthAdminPayload {
  id: string;
  name: string;
  email: string;
  lastLoginAt?: Date;
}

function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  return Object.assign(new Error(message), { statusCode });
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; admin: AuthAdminPayload }> {
  try {
    if (!email || !password) {
      throw httpError(400, 'Email and password are required');
    }

    const admin = await Admin.findOne({ email: email }).select(
      '+password'
    );
    console.log(admin, '1234567890')
    if (!admin) {
      throw httpError(401, 'Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      throw httpError(401, 'Invalid email or password');
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id.toString(), email: admin.email },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn } as SignOptions
    );

    return {
      token,
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        lastLoginAt: admin.lastLoginAt,
      },
    };
  } catch (error) {
    throw error;
  }
}

export async function getAdminById(adminId: string): Promise<AuthAdminPayload> {
  try {
    const admin = await Admin.findById(adminId);
    if (!admin) {
      throw httpError(404, 'Admin account not found');
    }

    return {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      lastLoginAt: admin.lastLoginAt,
    };
  } catch (error) {
    throw error;
  }
}
