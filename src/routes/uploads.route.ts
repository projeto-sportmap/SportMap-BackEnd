import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middlewares.js';
import { logger } from '../config/logger.js';
import { HttpError } from '../lib/http-error.js';
import {
  createSignedImageUpload,
  getImageBucket,
  removeImage,
  type ImageUploadType,
} from '../services/supabaseStorage.service.js';
import { deleteUploadSchema, presignUploadSchema } from '../schemas/uploads.schema.js';

const router = Router();

const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const pathForUpload = (tipo: ImageUploadType, userId: string, extension: string) => {
  const prefix = tipo === 'avatar' ? 'avatar-' : tipo === 'capa' ? 'capa-' : '';
  return `${userId}/${prefix}${randomUUID()}.${extension}`;
};

function validateOwnedPath(tipo: ImageUploadType, userId: string, path: string) {
  const prefix = `${userId}/`;
  const filename = path.startsWith(prefix) ? path.slice(prefix.length) : '';
  const namePrefix = tipo === 'avatar' ? 'avatar-' : tipo === 'capa' ? 'capa-' : '';
  const uuid = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';

  if (
    !filename ||
    filename.includes('/') ||
    !new RegExp(`^${namePrefix}${uuid}\\.(jpg|png|webp)$`, 'i').test(filename)
  ) {
    throw new HttpError(400, 'O caminho da imagem é inválido.');
  }
}

router.post(
  '/uploads/presign',
  authMiddleware,
  validate(presignUploadSchema),
  async (req, res) => {
    const tipo = req.body.tipo as ImageUploadType;
    const userId = String(res.locals.userId);
    const bucket = getImageBucket(tipo);
    const path = pathForUpload(tipo, userId, extensions[req.body.contentType]);

    try {
      const { token, publicUrl } = await createSignedImageUpload(bucket, path);
      res.json({ path, token, publicUrl });
    } catch (error) {
      logger.error('Falha ao gerar autorização de upload no Supabase Storage.', {
        message: error instanceof Error ? error.message : 'Erro desconhecido.',
      });
      if (error instanceof HttpError) throw error;
      throw new HttpError(502, 'Não foi possível iniciar o envio da imagem.');
    }
  },
);

router.delete(
  '/uploads',
  authMiddleware,
  validate(deleteUploadSchema),
  async (req, res) => {
    const tipo = req.body.tipo as ImageUploadType;
    const userId = String(res.locals.userId);
    const bucket = getImageBucket(tipo);
    const path = req.body.path as string;
    validateOwnedPath(tipo, userId, path);

    try {
      await removeImage(bucket, path);
      res.status(204).send();
    } catch (error) {
      logger.error('Falha ao remover imagem do Supabase Storage.', {
        message: error instanceof Error ? error.message : 'Erro desconhecido.',
      });
      throw new HttpError(502, 'Não foi possível remover a imagem do armazenamento.');
    }
  },
);

export default router;
