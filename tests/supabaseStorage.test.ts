import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/env.js', () => ({
  env: { SUPABASE_URL: 'https://sportmap-test.supabase.co' },
}));

import {
  BUCKET_AVATARS,
  BUCKET_POSTS,
  getImageBucket,
  validatePublicImageUrl,
} from '../src/services/supabaseStorage.service.js';
import { presignUploadSchema } from '../src/schemas/uploads.schema.js';

describe('Supabase Storage image validation', () => {
  it('uses the exact configured bucket for each upload type', () => {
    expect(getImageBucket('post')).toBe(BUCKET_POSTS);
    expect(getImageBucket('avatar')).toBe(BUCKET_AVATARS);
    expect(getImageBucket('capa')).toBe(BUCKET_AVATARS);
  });

  it('accepts a public image URL inside the authenticated user folder', () => {
    expect(
      validatePublicImageUrl(
        'https://sportmap-test.supabase.co/storage/v1/object/public/posts/42/post.webp',
        BUCKET_POSTS,
        '42',
      ),
    ).toBe('post.webp');
  });

  it('rejects URLs for another user, another bucket, or a nested path', () => {
    expect(() =>
      validatePublicImageUrl(
        'https://sportmap-test.supabase.co/storage/v1/object/public/posts/43/post.webp',
        BUCKET_POSTS,
        '42',
      ),
    ).toThrow('A imagem não pertence ao usuário autenticado.');

    expect(() =>
      validatePublicImageUrl(
        'https://sportmap-test.supabase.co/storage/v1/object/public/avatars/42/avatar.webp',
        BUCKET_POSTS,
        '42',
      ),
    ).toThrow('A imagem não pertence ao usuário autenticado.');

    expect(() =>
      validatePublicImageUrl(
        'https://sportmap-test.supabase.co/storage/v1/object/public/posts/42/nested/post.webp',
        BUCKET_POSTS,
        '42',
      ),
    ).toThrow('A URL da imagem é inválida.');
  });

  it('rejects unsupported upload MIME types', () => {
    expect(
      presignUploadSchema.safeParse({
        body: { tipo: 'post', contentType: 'application/pdf' },
      }).success,
    ).toBe(false);
  });
});
