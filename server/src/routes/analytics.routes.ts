import { Router } from 'express';
import {
  trackVisit,
  trackEvent,
  getOverview,
} from '../controllers/analytics.controller';
import { protectAdmin } from '../middleware/auth.middleware';

const router = Router();

router.post('/visit', trackVisit);
router.post('/event', trackEvent);
router.get('/overview', protectAdmin, getOverview);

export default router;
