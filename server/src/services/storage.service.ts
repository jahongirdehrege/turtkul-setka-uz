import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryEnabled, isSupabaseStorageEnabled } from '../config/env.js';
import { ApiError } from '../utils/http.js';

if (isCloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const SUPABASE_URL = env.SUPABASE_URL.replace(/\/+$/, '');
const SUPABASE_BUCKET = env.SUPABASE_STORAGE_BUCKET;
const SUPABASE_PREFIX = 'supabase:';

function supabaseHeaders(contentType?: string): Record<string, string> {
  return {
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    ...(contentType ? { 'Content-Type': contentType } : {}),
  };
}

export const UPLOAD_ROOT = path.resolve(env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));

export type StoredImage = { url: string; publicId?: string; width?: number; height?: number };

/** Optimise any uploaded image to WebP and persist it (Cloudinary or local disk). */
export async function storeImage(file: Express.Multer.File): Promise<StoredImage> {
  if (!file.buffer?.length) throw ApiError.badRequest('Fayl bo‘sh');

  let pipeline: sharp.Sharp;
  try {
    pipeline = sharp(file.buffer, { failOn: 'error' }).rotate();
    const meta = await pipeline.metadata();
    if (!meta.width || !meta.height) throw new Error('no dimensions');
  } catch {
    throw ApiError.badRequest('Rasm fayli o‘qilmadi yoki buzilgan', 'INVALID_IMAGE');
  }

  const optimized = await pipeline
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  if (isCloudinaryEnabled) {
    const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: env.CLOUDINARY_FOLDER,
          resource_type: 'image',
          format: 'webp',
          overwrite: false,
        },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error('Cloudinary upload failed'));
          resolve({ secure_url: result.secure_url, public_id: result.public_id });
        },
      );
      stream.end(optimized.data);
    });
    return { url: uploaded.secure_url, publicId: uploaded.public_id, ...optimized.info };
  }

  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  if (isSupabaseStorageEnabled) {
    const objectPath = `${now.getFullYear()}/${month}/${crypto.randomUUID()}.webp`;
    const response = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${objectPath}`,
      {
        method: 'POST',
        headers: {
          ...supabaseHeaders('image/webp'),
          'x-upsert': 'false',
          'cache-control': 'public, max-age=31536000',
        },
        body: new Uint8Array(optimized.data),
      },
    );
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('Supabase Storage upload failed', response.status, detail.slice(0, 300));
      throw new ApiError(502, 'Rasmni saqlashda xatolik yuz berdi', 'STORAGE_ERROR');
    }
    return {
      url: `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${objectPath}`,
      publicId: `${SUPABASE_PREFIX}${objectPath}`,
      ...optimized.info,
    };
  }

  const folder = path.join(UPLOAD_ROOT, String(now.getFullYear()), month);
  await fs.mkdir(folder, { recursive: true });
  const filename = `${crypto.randomUUID()}.webp`;
  await fs.writeFile(path.join(folder, filename), optimized.data);
  return {
    url: `/uploads/${now.getFullYear()}/${month}/${filename}`,
    ...optimized.info,
  };
}

export async function deleteStoredImage(publicId?: string | null) {
  if (!publicId) return;
  try {
    if (publicId.startsWith(SUPABASE_PREFIX) && isSupabaseStorageEnabled) {
      const objectPath = publicId.slice(SUPABASE_PREFIX.length);
      const response = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${objectPath}`,
        { method: 'DELETE', headers: supabaseHeaders() },
      );
      if (!response.ok && response.status !== 404) {
        console.warn('Could not delete Supabase image', publicId, response.status);
      }
      return;
    }
    if (isCloudinaryEnabled) await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.warn('Could not delete stored image', publicId, error);
  }
}
