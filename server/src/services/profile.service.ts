import { Profile, IProfile } from '../models/profile.model';
import { uploadFileToB2, getFileUrl, deleteFileFromB2 } from './storage.service';

async function resolveProfileMedia(profile: IProfile) {
  const obj = profile.toObject();
  const [resumeUrl, avatarUrl] = await Promise.all([
    obj.resumeUrl ? getFileUrl(obj.resumeUrl) : Promise.resolve(''),
    obj.avatarUrl ? getFileUrl(obj.avatarUrl) : Promise.resolve(''),
  ]);
  return { ...obj, resumeUrl, avatarUrl };
}

async function getOrCreateProfile(): Promise<IProfile> {
  const existing = await Profile.findOne({ key: 'main' });
  if (existing) return existing;
  return await Profile.create({ key: 'main' });
}

async function updateProfileAsset(
  field: 'resumeUrl' | 'avatarUrl',
  folder: string,
  buffer: Buffer,
  originalName: string,
  mimeType: string
) {
  try {
    const profile = await getOrCreateProfile();
    const previousKey = profile[field];

    const newKey = await uploadFileToB2(buffer, originalName, mimeType, folder);
    profile[field] = newKey;
    await profile.save();

    if (previousKey && previousKey !== newKey) {
      await Promise.allSettled([deleteFileFromB2(previousKey)]);
    }

    return await resolveProfileMedia(profile);
  } catch (error) {
    throw error;
  }
}

export async function getProfile() {
  try {
    const profile = await getOrCreateProfile();
    return await resolveProfileMedia(profile);
  } catch (error) {
    throw error;
  }
}

export async function updateProfile(payload: Partial<IProfile>) {
  try {
    const allowedFields: Partial<IProfile> = {};
    if (payload.name !== undefined) allowedFields.name = payload.name;
    if (payload.title !== undefined) allowedFields.title = payload.title;
    if (payload.email !== undefined) allowedFields.email = payload.email;
    if (payload.location !== undefined) allowedFields.location = payload.location;
    if (payload.bio !== undefined) allowedFields.bio = payload.bio;
    if (payload.socialLinks !== undefined) allowedFields.socialLinks = payload.socialLinks;

    const updated = await Profile.findOneAndUpdate(
      { key: 'main' },
      { $set: allowedFields },
      { new: true, upsert: true, runValidators: true }
    );
    return await resolveProfileMedia(updated);
  } catch (error) {
    throw error;
  }
}

export async function updateResume(
  buffer: Buffer,
  originalName: string,
  mimeType: string
) {
  return await updateProfileAsset(
    'resumeUrl',
    'profile/resumes',
    buffer,
    originalName,
    mimeType
  );
}

export async function updateAvatar(
  buffer: Buffer,
  originalName: string,
  mimeType: string
) {
  return await updateProfileAsset(
    'avatarUrl',
    'profile/avatars',
    buffer,
    originalName,
    mimeType
  );
}
