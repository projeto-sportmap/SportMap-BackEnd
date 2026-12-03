import { z } from 'zod';

const tipoImagem = z.enum(['post', 'avatar', 'capa']);

export const presignUploadSchema = z.object({
  body: z.object({
    tipo: tipoImagem,
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  }),
});

export const deleteUploadSchema = z.object({
  body: z.object({
    tipo: tipoImagem,
    path: z.string().trim().min(1).max(500),
  }),
});
