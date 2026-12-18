import { Request, Response, NextFunction } from 'express';
import {
  listProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../services/project.service';
import { uploadFileToB2 } from '../services/storage.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { ILiveUrl } from '../models/project.model';

function parseArrayField(value: unknown): string[] | undefined {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return [];
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
}

function parseJsonField<T>(value: unknown): T | undefined {
  if (typeof value !== 'string') return value as T | undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

async function uploadMediaFieldsToB2(req: Request) {
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;

  const logoFile = files?.logo?.[0];
  const imageFiles = files?.images || [];

  const [logoKey, imageKeys] = await Promise.all([
    logoFile
      ? uploadFileToB2(
          logoFile.buffer,
          logoFile.originalname,
          logoFile.mimetype,
          'projects/logos'
        )
      : Promise.resolve(undefined),
    imageFiles.length > 0
      ? Promise.all(
          imageFiles.map((file) =>
            uploadFileToB2(
              file.buffer,
              file.originalname,
              file.mimetype,
              'projects/images'
            )
          )
        )
      : Promise.resolve(undefined),
  ]);

  return {
    ...(logoKey && { logo: logoKey }),
    ...(imageKeys && { images: imageKeys }),
  };
}

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { featured, category, projectType, all } = req.query as Record<
      string,
      string | undefined
    >;

    const projects = await listProjects({
      featured: featured === 'true' ? true : undefined,
      category,
      projectType,
      includeInactive: all === 'true',
    });

    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await getProjectById(String(req.params.id));
    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const createProjectHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin?.id) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const media = await uploadMediaFieldsToB2(req);

    const payload = {
      ...body,
      technologies: parseArrayField(body.technologies),
      liveUrls: parseJsonField<ILiveUrl[]>(body.liveUrls),
      ...media,
    };

    const project = await createProject(req.admin.id, payload);
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const updateProjectHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const body = req.body as Record<string, unknown>;
    const media = await uploadMediaFieldsToB2(req);

    const payload = {
      ...body,
      ...(body.technologies !== undefined && {
        technologies: parseArrayField(body.technologies),
      }),
      ...(body.liveUrls !== undefined && {
        liveUrls: parseJsonField<ILiveUrl[]>(body.liveUrls),
      }),
      ...media,
    };

    const project = await updateProject(String(req.params.id), payload);
    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const deleteProjectHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await deleteProject(String(req.params.id));
    res.status(200).json({ success: true, message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};
