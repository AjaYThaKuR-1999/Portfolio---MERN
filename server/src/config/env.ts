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
    name: process.env.ADMIN_NAME || 'Ajay Thakur',
    email: process.env.ADMIN_EMAIL || 'ajayrajput3355@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'Ajay@123',
  },
  b2: {
    endpoint: process.env.B2_ENDPOINT || 'https://s3.us-east-005.backblazeb2.com',
    region: process.env.B2_REGION || 'us-east-005',
    bucketName: process.env.B2_BUCKET_NAME || 'my-project-storage',
    keyId: process.env.B2_KEY_ID || '',
    appKey: process.env.B2_APP_KEY || '',
    isPublic: process.env.B2_BUCKET_PUBLIC === 'true',
  },
} as const;
