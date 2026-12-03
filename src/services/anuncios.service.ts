import { db } from '../prisma/db.js';
import { HttpError } from '../lib/http-error.js';

export const CONDICOES = ['novo', 'seminovo', 'usado'] as const;
export const STATUS = ['ativo', 'pausado', 'vendido', 'removido'] as const;

export type Condicao = (typeof CONDICOES)[number];
export type StatusAnuncio = (typeof STATUS)[number];

export interface CreateAnunciosInput {
  usuarioId: bigint;
  titulo: string;
  descricao?: string | null;
  preco: string;
  esporteId?: number | null;
  condicao: Condicao;
  latitude?: string | null;
  longitude?: string | null;
  cidade?: string | null;
}

export type UpdateAnunciosInput = Partial<Omit<CreateAnunciosInput, 'usuarioId'>> & {
  status?: StatusAnuncio;
};

export interface FiltrosAnuncios {
  esporteId?: number;
  cidade?: string;
  limit?: number;
  offset?: number;
}

type AnunciosRow = Awaited<ReturnType<typeof db.orm.public.Anuncios.create>>;
type AnunciosComUsuario = AnunciosRow & {
  usuario?: {
    id: bigint;
    nome: string;
    sobrenome: string;
    username: string;
    fotoPerfilUrl: string | null;
  } | null;
};

export const toPublicAnuncios = (anuncios: AnunciosComUsuario) => ({
  id: anuncios.id.toString(),
  usuarioId: anuncios.usuarioId.toString(),
  titulo: anuncios.titulo,
  descricao: anuncios.descricao,
  preco: String(anuncios.preco),
  esporteId: anuncios.esporteId,
  condicao: anuncios.condicao,
  status: anuncios.status,
  latitude: anuncios.latitude === null ? null : String(anuncios.latitude),
  longitude: anuncios.longitude === null ? null : String(anuncios.longitude),
  cidade: anuncios.cidade,
  createdAt: anuncios.createdAt,
  usuario: anuncios.usuario
    ? {
        id: anuncios.usuario.id.toString(),
        nome: `${anuncios.usuario.nome} ${anuncios.usuario.sobrenome}`.trim(),
        username: anuncios.usuario.username,
        fotoPerfilUrl: anuncios.usuario.fotoPerfilUrl
      }
    : null
});

const comUsuario = () =>
  db.orm.public.Anuncios.include('usuario', (usuario) =>
    usuario.select('id', 'nome', 'sobrenome', 'username', 'fotoPerfilUrl')
  );

const timestamp = (valor: unknown) => Date.parse(String(valor));
const porMaisRecente = (a: AnunciosRow, b: AnunciosRow) => timestamp(b.createdAt) - timestamp(a.createdAt);

async function garantirEsporte(esporteId: number) {
  const esporte = await db.orm.public.Esportes.first({ id: esporteId });
  if (!esporte) throw new HttpError(404, 'Esporte não encontrado.');
}

export async function createAnuncios(data: CreateAnunciosInput) {
  const usuario = await db.orm.public.Usuarios.first({ id: data.usuarioId });
  if (!usuario) throw new HttpError(404, 'Usuário não encontrado.');

  if (data.esporteId != null) await garantirEsporte(data.esporteId);

  return db.orm.public.Anuncios.create({
    usuarioId: data.usuarioId,
    titulo: data.titulo,
    descricao: data.descricao ?? null,
    preco: data.preco,
    esporteId: data.esporteId ?? null,
    condicao: data.condicao,
    status: 'ativo',
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    cidade: data.cidade ?? null
  } as never);
}

// Listagem pública: somente anúncios ativos, do mais recente para o mais antigo.
export async function getAllAnuncios(filtros: FiltrosAnuncios = {}) {
  const take = Math.min(Math.max(filtros.limit ?? 20, 1), 100);
  const skip = Math.max(filtros.offset ?? 0, 0);

  let lista = await comUsuario().all();
  lista = lista.filter((a) => String(a.status) === 'ativo');
  if (filtros.esporteId !== undefined) lista = lista.filter((a) => a.esporteId === filtros.esporteId);
  if (filtros.cidade !== undefined) lista = lista.filter((a) => a.cidade === filtros.cidade);

  return lista.sort(porMaisRecente).slice(skip, skip + take);
}

// Anúncios do usuário logado: ativos, pausados e vendidos (nunca os removidos).
export async function getMeusAnuncios(usuarioId: bigint) {
  const lista = await comUsuario().all();
  return lista
    .filter((a) => a.usuarioId === usuarioId && String(a.status) !== 'removido')
    .sort(porMaisRecente);
}

export async function getAnunciosById(id: bigint) {
  const anuncios = await comUsuario().first({ id });
  if (!anuncios || String(anuncios.status) === 'removido') {
    throw new HttpError(404, 'Anúncio não encontrado.');
  }
  return anuncios;
}

async function garantirDono(id: bigint, usuarioId: bigint) {
  const anuncio = await getAnunciosById(id);
  if (anuncio.usuarioId !== usuarioId) {
    throw new HttpError(403, 'Você não tem permissão para alterar este anúncio.');
  }
  return anuncio;
}

export async function updateAnuncios(id: bigint, usuarioId: bigint, data: UpdateAnunciosInput) {
  const changes: UpdateAnunciosInput = {};
  if (data.titulo !== undefined) changes.titulo = data.titulo;
  if (data.descricao !== undefined) changes.descricao = data.descricao;
  if (data.preco !== undefined) changes.preco = data.preco;
  if (data.condicao !== undefined) changes.condicao = data.condicao;
  if (data.status !== undefined) changes.status = data.status;
  if (data.cidade !== undefined) changes.cidade = data.cidade;
  if (data.latitude !== undefined) changes.latitude = data.latitude;
  if (data.longitude !== undefined) changes.longitude = data.longitude;
  if (data.esporteId !== undefined) {
    if (data.esporteId !== null) await garantirEsporte(data.esporteId);
    changes.esporteId = data.esporteId;
  }

  if (Object.keys(changes).length === 0) throw new HttpError(400, 'Informe pelo menos um campo.');

  await garantirDono(id, usuarioId);

  const anuncios = await db.orm.public.Anuncios.where({ id }).update(changes as never);
  if (!anuncios) throw new HttpError(404, 'Anúncio não encontrado.');
  return anuncios;
}

// Exclusão lógica: preserva favoritos, mídias e avaliações.
export async function removerAnuncios(id: bigint, usuarioId: bigint) {
  await garantirDono(id, usuarioId);
  const anuncios = await db.orm.public.Anuncios.where({ id }).update({ status: 'removido' } as never);
  if (!anuncios) throw new HttpError(404, 'Anúncio não encontrado.');
}

// Exclusão física: use apenas em rotas administrativas.
export async function deleteAnuncios(id: bigint) {
  const anuncios = await db.orm.public.Anuncios.where({ id }).delete();
  if (!anuncios) throw new HttpError(404, 'Anúncio não encontrado.');
}