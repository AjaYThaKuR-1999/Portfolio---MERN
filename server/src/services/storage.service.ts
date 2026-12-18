import path from 'path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env';

const s3Client = new S3Client({
  endpoint: env.b2.endpoint,
  region: env.b2.region,
  credentials: {
    accessKeyId: env.b2.keyId,
    secretAccessKey: env.b2.appKey,
  },
  forcePathStyle: true,
});

function ensureB2Configured(): void {
  if (!env.b2.keyId || !env.b2.appKey || !env.b2.bucketName) {
    throw Object.assign(
      new Error('Backblaze B2 credentials are missing in .env'),
      { statusCode: 500 }
    );
  }
}

export async function uploadFileToB2(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
  folder = 'projects'
): Promise<string> {
  try {
    ensureB2Configured();

    const ext = path.extname(originalName).toLowerCase();
    const key = `${folder}/${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.b2.bucketName,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      })
    );

    return key;
  } catch (error) {
    throw error;
  }
}

export async function getFileUrl(key: string, expiresInSeconds = 3600): Promise<string> {
  try {
    if (!key) return '';

    // Keep already-resolved external URLs or legacy local paths untouched
    if (key.startsWith('http://') || key.startsWith('https://') || key.startsWith('/')) {
      return key;
    }

    if (!env.b2.keyId || !env.b2.appKey) {
      return key;
    }

    if (env.b2.isPublic) {
      return `${env.b2.endpoint}/${env.b2.bucketName}/${key}`;
    }

    const command = new GetObjectCommand({
      Bucket: env.b2.bucketName,
      Key: key,
    });

    return await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
  } catch (error) {
    throw error;
  }
}

export async function deleteFileFromB2(key: string): Promise<void> {
  try {
    if (!key || key.startsWith('http://') || key.startsWith('https://') || key.startsWith('/')) {
      return;
    }
    ensureB2Configured();

    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: env.b2.bucketName,
        Key: key,
      })
    );
  } catch (error) {
    throw error;
  }
}
