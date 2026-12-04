import type { Request, Response } from 'express';
import * as ComunidadesService from '../services/comunidades.service.js';
import { HttpError } from '../lib/http-error.js';
import { logger } from '../config/logger.js';
import {
  BUCKET_AVATARS,
  removePublicImageIfOwned,
  validatePublicImageUrl,
} from '../services/supabaseStorage.service.js';

const readId = (req: Request) => {
  const value = String(req.params.id);
  const id = Number(value);

  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    throw new HttpError(400, 'ID deve ser um inteiro positivo válido.');
  }

  return id;
};

export const createComunidade = async (req: Request, res: Response) => {
  const usuarioId = Number(res.locals.userId);
  const comunidade = await ComunidadesService.createComunidade(usuarioId, req.body);

  res.status(201).json(
    await ComunidadesService.getComunidadeDetalhe(Number(comunidade.id), usuarioId),
  );
};

export const getAllComunidades = async (_req: Request, res: Response) => {
  const comunidades = await ComunidadesService.getAllComunidades();

  res.json(comunidades.map(ComunidadesService.toPublicComunidade));
};

export const getComunidadeById = async (req: Request, res: Response) => {
  const comunidade = await ComunidadesService.getComunidadeDetalhe(
    readId(req),
    Number(res.locals.userId),
  );

  res.json(comunidade);
};

export const getPublicacoesDaComunidade = async (req: Request, res: Response) => {
  const publicacoes = await ComunidadesService.getPublicacoesDaComunidade(readId(req));

  res.json(publicacoes);
};

export const getMembrosComunidade = async (req: Request, res: Response) => {
  const membros = await ComunidadesService.getMembrosComunidade(readId(req));
  res.json(membros);
};

export const updateComunidade = async (req: Request, res: Response) => {
  const id = readId(req);
  const usuarioId = String(res.locals.userId);
  const anterior = await ComunidadesService.getComunidadeById(id);
  const { fotoUrl, fotoCapaUrl } = req.body as {
    fotoUrl?: string | null;
    fotoCapaUrl?: string | null;
  };
  if (fotoUrl != null) validatePublicImageUrl(fotoUrl, BUCKET_AVATARS, usuarioId);
  if (fotoCapaUrl != null) validatePublicImageUrl(fotoCapaUrl, BUCKET_AVATARS, usuarioId);

  await ComunidadesService.updateComunidade(id, Number(usuarioId), req.body);

  if (fotoUrl !== undefined && fotoUrl !== anterior.fotoUrl) {
    await limparImagemComunidade(anterior.fotoUrl, usuarioId, 'Falha ao remover foto anterior da comunidade.');
  }
  if (fotoCapaUrl !== undefined && fotoCapaUrl !== anterior.fotoCapaUrl) {
    await limparImagemComunidade(anterior.fotoCapaUrl, usuarioId, 'Falha ao remover capa anterior da comunidade.');
  }

  res.json(await ComunidadesService.getComunidadeDetalhe(id, Number(usuarioId)));
};

export const deleteComunidade = async (req: Request, res: Response) => {
  await ComunidadesService.deleteComunidade(readId(req), Number(res.locals.userId));

  res.status(204).send();
};

export const participarComunidade = async (req: Request, res: Response) => {
  await ComunidadesService.participarComunidade(readId(req), Number(res.locals.userId));

  res.status(201).json({ message: 'Você agora participa da comunidade.' });
};

export const sairComunidade = async (req: Request, res: Response) => {
  await ComunidadesService.sairComunidade(readId(req), Number(res.locals.userId));

  res.status(204).send();
};

async function limparImagemComunidade(
  url: string | null,
  usuarioId: string,
  mensagem: string,
) {
  try {
    await removePublicImageIfOwned(BUCKET_AVATARS, url, usuarioId);
  } catch (error) {
    logger.error(mensagem, {
      message: error instanceof Error ? error.message : 'Erro desconhecido.',
    });
  }
}