import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ajay_portfolio',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev_local_portfolio_jwt_secret_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminSeed: {
    name: process.env.ADMIN_NAME || 'Ajay Kumar',
    email: process.env.ADMIN_EMAIL || 'ajayrajput3355@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'ChangeMe@123',
  },
} as const;
