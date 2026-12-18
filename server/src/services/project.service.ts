import { Project, IProject } from '../models/project.model';
import { getFileUrl, deleteFileFromB2 } from './storage.service';

interface ProjectFilter {
  featured?: boolean;
  category?: string;
  projectType?: string;
  includeInactive?: boolean;
}

async function resolveProjectMedia(project: IProject) {
  const obj = project.toObject();
  const [logo, images] = await Promise.all([
    obj.logo ? getFileUrl(obj.logo) : Promise.resolve(''),
    Promise.all((obj.images || []).map((img: string) => getFileUrl(img))),
  ]);
  return { ...obj, logo, images };
}

export async function listProjects(filter: ProjectFilter = {}) {
  try {
    const query: Record<string, unknown> = {};

    if (!filter.includeInactive) {
      query.isActive = true;
    }
    if (filter.featured !== undefined) {
      query.featured = filter.featured;
    }
    if (filter.category) {
      query.category = filter.category;
    }
    if (filter.projectType) {
      query.projectType = filter.projectType;
    }

    const projects = await Project.find(query).sort({ order: 1, createdAt: -1 });
    return await Promise.all(projects.map(resolveProjectMedia));
  } catch (error) {
    throw error;
  }
}

export async function getProjectById(id: string) {
  try {
    const project = await Project.findById(id);
    if (!project) {
      throw Object.assign(new Error('Project not found'), { statusCode: 404 });
    }
    return await resolveProjectMedia(project);
  } catch (error) {
    throw error;
  }
}

export async function createProject(
  ownerId: string,
  payload: Partial<IProject>
) {
  try {
    const created = await Project.create({ ...payload, ownerId });
    return await resolveProjectMedia(created);
  } catch (error) {
    throw error;
  }
}

export async function updateProject(
  id: string,
  payload: Partial<IProject>
) {
  try {
    const updated = await Project.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw Object.assign(new Error('Project not found'), { statusCode: 404 });
    }
    return await resolveProjectMedia(updated);
  } catch (error) {
    throw error;
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) {
      throw Object.assign(new Error('Project not found'), { statusCode: 404 });
    }

    // Best-effort cleanup of B2 objects
    const keysToDelete = [deleted.logo, ...(deleted.images || [])].filter(Boolean);
    await Promise.allSettled(keysToDelete.map((key) => deleteFileFromB2(key)));
  } catch (error) {
    throw error;
  }
}
