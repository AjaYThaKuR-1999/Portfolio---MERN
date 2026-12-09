import { Project, IProject } from '../models/project.model';

interface ProjectFilter {
  featured?: boolean;
  category?: string;
  projectType?: string;
  includeInactive?: boolean;
}

export async function listProjects(filter: ProjectFilter = {}): Promise<IProject[]> {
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

    return await Project.find(query).sort({ order: 1, createdAt: -1 });
  } catch (error) {
    throw error;
  }
}

export async function getProjectById(id: string): Promise<IProject> {
  try {
    const project = await Project.findById(id);
    if (!project) {
      throw Object.assign(new Error('Project not found'), { statusCode: 404 });
    }
    return project;
  } catch (error) {
    throw error;
  }
}

export async function createProject(
  ownerId: string,
  payload: Partial<IProject>
): Promise<IProject> {
  try {
    return await Project.create({ ...payload, ownerId });
  } catch (error) {
    throw error;
  }
}

export async function updateProject(
  id: string,
  payload: Partial<IProject>
): Promise<IProject> {
  try {
    const updated = await Project.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw Object.assign(new Error('Project not found'), { statusCode: 404 });
    }
    return updated;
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
  } catch (error) {
    throw error;
  }
}
