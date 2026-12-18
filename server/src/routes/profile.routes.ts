import { Router } from 'express';
import {
  getProfileHandler,
  updateProfileHandler,
  uploadResumeHandler,
  uploadAvatarHandler,
} from '../controllers/profile.controller';
import { protectAdmin } from '../middleware/auth.middleware';
import {
  uploadResumePdf,
  uploadAvatarImage,
} from '../middleware/upload.middleware';

const router = Router();

router.get('/', getProfileHandler);
router.put('/', protectAdmin, updateProfileHandler);
router.post('/resume', protectAdmin, uploadResumePdf, uploadResumeHandler);
router.post('/avatar', protectAdmin, uploadAvatarImage, uploadAvatarHandler);

export default router;
