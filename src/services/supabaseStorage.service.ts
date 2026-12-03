import { createClient } from '@supabase/supabase-js';
import { HttpError } from '../lib/http-error.js';
import { env } from '../config/env.js';

export const BUCKET_POSTS = 'posts';
export const BUCKET_AVATARS = 'avatars';

export type ImageUploadType = 'post' | 'avatar' | 'capa';
export type ImageBucket = typeof BUCKET_POSTS | typeof BUCKET_AVATARS;

let adminClient: ReturnType<typeof createClient> | undefined;

function getAdminClient() {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new HttpError(503, 'O armazenamento de imagens não está configurado.');
  }

  adminClient ??= createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return adminClient;
}

export function getImageBucket(tipo: ImageUploadType): ImageBucket {
  return tipo === 'post' ? BUCKET_POSTS : BUCKET_AVATARS;
}

export function validatePublicImageUrl(
  value: unknown,
  bucket: ImageBucket,
  userId: string,
) {
  if (typeof value !== 'string' || !env.SUPABASE_URL) {
    throw new HttpError(400, 'A URL da imagem é inválida.');
  }

  const prefix = `${env.SUPABASE_URL.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${userId}/`;
  if (!value.startsWith(prefix)) {
    throw new HttpError(400, 'A imagem não pertence ao usuário autenticado.');
  }

  const path = value.slice(prefix.length);
  if (!path || path.includes('/') || value.includes('?') || value.includes('#')) {
    throw new HttpError(400, 'A URL da imagem é inválida.');
  }

  return path;
}

export async function createSignedImageUpload(bucket: ImageBucket, path: string) {
  const { data, error } = await getAdminClient()
    .storage
    .from(bucket)
    .createSignedUploadUrl(path);

  if (error || !data) {
    throw error ?? new Error('O Supabase não retornou uma autorização de envio.');
  }

  const { data: publicData } = getAdminClient().storage.from(bucket).getPublicUrl(path);
  return { token: data.token, publicUrl: publicData.publicUrl };
}

export async function removeImage(bucket: ImageBucket, path: string) {
  const { error } = await getAdminClient().storage.from(bucket).remove([path]);
  if (error) throw error;
}

export async function removePublicImageIfOwned(
  bucket: ImageBucket,
  value: string | null | undefined,
  userId: string,
) {
  if (!value) return;
  if (!env.SUPABASE_URL) {
    throw new HttpError(503, 'O armazenamento de imagens não está configurado.');
  }

  const prefix = `${env.SUPABASE_URL.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${userId}/`;
  if (!value.startsWith(prefix)) return;

  const path = value.slice(prefix.length);
  if (!path || path.includes('/') || value.includes('?') || value.includes('#')) return;
  await removeImage(bucket, path);
}
