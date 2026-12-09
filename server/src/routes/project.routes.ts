import { Router } from 'express';
import {
  getProjects,
  getProject,
  createProjectHandler,
  updateProjectHandler,
  deleteProjectHandler,
} from '../controllers/project.controller';
import { protectAdmin } from '../middleware/auth.middleware';
import { uploadProjectMedia } from '../middleware/upload.middleware';

const router = Router();

router.get('/', getProjects);
router.get('/:id', getProject);

router.post('/', protectAdmin, uploadProjectMedia, createProjectHandler);
router.put('/:id', protectAdmin, uploadProjectMedia, updateProjectHandler);
router.delete('/:id', protectAdmin, deleteProjectHandler);

export default router;
