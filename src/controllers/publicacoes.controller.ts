import type { Request, Response } from 'express';
import * as PublicacoesService from '../services/publicacoes.service.js';
import * as MidiasService from '../services/publimidia.service.js';
import { HttpError } from '../lib/http-error.js';
import { logger } from '../config/logger.js';
import {
  BUCKET_POSTS,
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

export const createPublicacao = async (req: Request, res: Response) => {
  const usuarioId = String(res.locals.userId);
  const { imagemUrl, ...dados } = req.body;
  if (imagemUrl !== undefined && imagemUrl !== null) {
    validatePublicImageUrl(imagemUrl, BUCKET_POSTS, usuarioId);
  }

  const publicacao = await PublicacoesService.createPublicacao({ ...dados, usuarioId });
  if (typeof imagemUrl === 'string') {
    try {
      await MidiasService.createPublicacaoMidia({
        publicacaoId: String(publicacao.id),
        tipo: 'imagem',
        url: imagemUrl,
      }, BigInt(usuarioId));
    } catch (error) {
      try {
        await PublicacoesService.deletePublicacao(Number(publicacao.id));
      } catch (rollbackError) {
        logger.error('Falha ao reverter publicação sem mídia.', {
          message: rollbackError instanceof Error ? rollbackError.message : 'Erro desconhecido.',
        });
      }
      await limparImagemPost(imagemUrl, usuarioId, 'Falha ao salvar mídia da publicação.');
      throw error;
    }
  }

  res.status(201).json({
    ...PublicacoesService.toPublicPublicacao(publicacao),
    imagemUrl: typeof imagemUrl === 'string' ? imagemUrl : null,
  });
};

export const getAllPublicacoes = async (req: Request, res: Response) => {
  const { usuarioId, esporteId, comunidadeId } = req.query as {
    usuarioId?: string;
    esporteId?: string;
    comunidadeId?: string;
  };
  const lista = await PublicacoesService.getAllPublicacoes({ usuarioId, esporteId, comunidadeId });
  res.json(lista.map(PublicacoesService.toPublicPublicacao));
};

export const getPublicacaoById = async (req: Request, res: Response) => {
  res.json(PublicacoesService.toPublicPublicacao(await PublicacoesService.getPublicacaoById(readId(req))));
};

export const updatePublicacao = async (req: Request, res: Response) => {
  const id = readId(req);
  const usuarioId = String(res.locals.userId);
  const atual = await PublicacoesService.getPublicacaoById(id);
  if (String(atual.usuarioId) !== usuarioId) {
    throw new HttpError(403, 'Você só pode alterar a própria publicação.');
  }

  const { imagemUrl, ...dados } = req.body;
  const alteraImagem = Object.prototype.hasOwnProperty.call(req.body, 'imagemUrl');
  if (alteraImagem && typeof imagemUrl === 'string') {
    validatePublicImageUrl(imagemUrl, BUCKET_POSTS, usuarioId);
  }

  const publicacao = Object.keys(dados).length > 0
    ? await PublicacoesService.updatePublicacao(id, dados)
    : atual;

  if (alteraImagem) {
    const midias = await MidiasService.getAllPublicacaoMidias({ publicacaoId: String(id) });
    const imagens = midias.filter((midia) => midia.tipo === 'imagem');
    const anterior = imagens[0]?.url;

    if (typeof imagemUrl === 'string') {
      if (imagens[0]) {
        await MidiasService.updatePublicacaoMidia(Number(imagens[0].id), { url: imagemUrl });
        for (const extra of imagens.slice(1)) {
          await MidiasService.deletePublicacaoMidia(Number(extra.id));
        }
      } else {
        await MidiasService.createPublicacaoMidia({
          publicacaoId: String(id),
          tipo: 'imagem',
          url: imagemUrl,
        }, BigInt(usuarioId));
      }
    } else {
      for (const imagem of imagens) {
        await MidiasService.deletePublicacaoMidia(Number(imagem.id));
      }
    }

    if (anterior && anterior !== imagemUrl) {
      await limparImagemPost(anterior, usuarioId, 'Falha ao remover imagem substituída da publicação.');
    }
  }

  res.json({
    ...PublicacoesService.toPublicPublicacao(publicacao),
    ...(alteraImagem ? { imagemUrl: imagemUrl ?? null } : {}),
  });
};

export const deletePublicacao = async (req: Request, res: Response) => {
  const id = readId(req);
  const usuarioId = String(res.locals.userId);
  const atual = await PublicacoesService.getPublicacaoById(id);
  if (String(atual.usuarioId) !== usuarioId) {
    throw new HttpError(403, 'Você só pode excluir a própria publicação.');
  }

  const midias = await MidiasService.getAllPublicacaoMidias({ publicacaoId: String(id) });
  await PublicacoesService.deletePublicacao(id);
  for (const midia of midias) {
    if (midia.tipo === 'imagem') {
      await limparImagemPost(midia.url, usuarioId, 'Falha ao remover imagem da publicação excluída.');
    }
  }
  res.status(204).send();
};

async function limparImagemPost(url: string, userId: string, mensagem: string) {
  try {
    await removePublicImageIfOwned(BUCKET_POSTS, url, userId);
  } catch (error) {
    logger.error(mensagem, {
      message: error instanceof Error ? error.message : 'Erro desconhecido.',
    });
  }
}