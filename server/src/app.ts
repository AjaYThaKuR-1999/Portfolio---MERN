import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { notFoundHandler, errorHandler } from './middleware/error.middleware';
import authRoutes from './routes/auth.routes';
import projectRoutes from './routes/project.routes';
import analyticsRoutes from './routes/analytics.routes';
import profileRoutes from './routes/profile.routes';
import inquiryRoutes from './routes/inquiry.routes';

const app = express();

// Trust reverse proxy headers (Nginx / AWS ALB) for accurate visitor IPs
app.set('trust proxy', true);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'portfolio-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/inquiries', inquiryRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
