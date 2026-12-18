import { Router } from 'express';
import {
  submitInquiryHandler,
  getInquiriesHandler,
  updateInquiryStatusHandler,
  deleteInquiryHandler,
} from '../controllers/inquiry.controller';
import { protectAdmin } from '../middleware/auth.middleware';

const router = Router();

router.post('/', submitInquiryHandler);
router.get('/', protectAdmin, getInquiriesHandler);
router.patch('/:id', protectAdmin, updateInquiryStatusHandler);
router.delete('/:id', protectAdmin, deleteInquiryHandler);

export default router;
