import { db } from '../prisma/db.js';
import { HttpError } from '../lib/http-error.js';


export interface CreatePublicacaoInput {
  usuarioId: string; // vem como string (bigint)
  esporteId?: number | null;
  comunidadeId?: string | null; // <- novo (bigint como string)
  conteudo?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

// comunidadeId não pode ser alterado depois de criada a publicação
export type UpdatePublicacaoInput = Partial<
  Omit<CreatePublicacaoInput, 'usuarioId' | 'comunidadeId'>
>;
type PublicacaoRow = Awaited<ReturnType<typeof db.orm.public.Publicacoes.create>>;
type PublicacaoChanges = Partial<Omit<PublicacaoRow, 'id' | 'usuarioId' | 'createdAt'>>;
type PublicacaoWithUsuario = PublicacaoRow & {
  usuario?: {
    id: bigint;
    nome: string;
    sobrenome: string;
    username: string;
    fotoPerfilUrl: string | null;
  } | null;
};

const num = (valor: unknown) => (valor === null || valor === undefined ? null : Number(valor));
const timestamp = (valor: unknown) => Date.parse(String(valor));

// bigint não serializa em JSON, então ids vão como string
export const toPublicPublicacao = (p: PublicacaoWithUsuario) => ({
  id: String(p.id),
  usuarioId: String(p.usuarioId),
  esporteId: p.esporteId,
  comunidadeId: p.comunidadeId == null ? null : String(p.comunidadeId), // <- novo
  conteudo: p.conteudo,
  latitude: num(p.latitude),
  longitude: num(p.longitude),
  createdAt: p.createdAt,
  usuario: p.usuario
    ? {
        id: String(p.usuario.id),
        nome: `${p.usuario.nome} ${p.usuario.sobrenome}`.trim(),
        username: p.usuario.username,
        fotoPerfilUrl: p.usuario.fotoPerfilUrl,
      }
    : null,
});

async function garantirUsuario(usuarioId: bigint) {
  const usuario = await db.orm.public.Usuarios.first({ id: usuarioId });
  if (!usuario) throw new HttpError(404, 'Usuário não encontrado.');
}

async function garantirEsporte(esporteId: number) {
  const esporte = await db.orm.public.Esportes.first({ id: esporteId });
  if (!esporte) throw new HttpError(404, 'Esporte não encontrado.');
}

// a comunidade precisa existir e o usuário precisa participar dela
async function garantirParticipanteDaComunidade(comunidadeId: bigint, usuarioId: bigint) {
  const comunidade = await db.orm.public.Comunidades.first({ id: comunidadeId });
  if (!comunidade) throw new HttpError(404, 'Comunidade não encontrada.');

  const participante = await db.orm.public.ComunidadeParticipantes.first({
    comunidadeId,
    usuarioId,
  });
  if (!participante) throw new HttpError(403, 'Você não participa desta comunidade.');
}

export async function createPublicacao(data: CreatePublicacaoInput) {
  const usuarioId = BigInt(data.usuarioId);
  await garantirUsuario(usuarioId);
  if (data.esporteId != null) await garantirEsporte(data.esporteId);

  const comunidadeId = data.comunidadeId != null ? BigInt(data.comunidadeId) : null;
  if (comunidadeId != null) await garantirParticipanteDaComunidade(comunidadeId, usuarioId);

  return db.orm.public.Publicacoes.create({
    usuarioId,
    esporteId: data.esporteId ?? null,
    comunidadeId, // <- era o que faltava gravar
    conteudo: data.conteudo ?? null,
    latitude: (data.latitude ?? null) as unknown as PublicacaoRow['latitude'],
    longitude: (data.longitude ?? null) as unknown as PublicacaoRow['longitude'],
  });
}

// Filtros opcionais; mais recentes primeiro
export async function getAllPublicacoes(
  filtros: { usuarioId?: string; esporteId?: string; comunidadeId?: string } = {},
) {
  let lista = await db.orm.public.Publicacoes
    .include('usuario', (usuario) =>
      usuario.select('id', 'nome', 'sobrenome', 'username', 'fotoPerfilUrl'),
    )
    .all();
  if (filtros.usuarioId) lista = lista.filter((p) => String(p.usuarioId) === filtros.usuarioId);
  if (filtros.esporteId) lista = lista.filter((p) => String(p.esporteId) === filtros.esporteId);
  if (filtros.comunidadeId) {
    lista = lista.filter((p) => String(p.comunidadeId) === filtros.comunidadeId);
  }
  return lista.sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt));
}

export async function getPublicacaoById(id: number) {
  const publicacao = await db.orm.public.Publicacoes
    .include('usuario', (usuario) =>
      usuario.select('id', 'nome', 'sobrenome', 'username', 'fotoPerfilUrl'),
    )
    .first({ id: BigInt(id) });
  if (!publicacao) throw new HttpError(404, 'Publicação não encontrada.');
  return publicacao;
}

export async function updatePublicacao(id: number, data: UpdatePublicacaoInput) {
  const changes: PublicacaoChanges = {};
  if (data.esporteId !== undefined) {
    if (data.esporteId !== null) await garantirEsporte(data.esporteId);
    changes.esporteId = data.esporteId;
  }
  if (data.conteudo !== undefined) changes.conteudo = data.conteudo;
  if (data.latitude !== undefined) changes.latitude = data.latitude as unknown as PublicacaoRow['latitude'];
  if (data.longitude !== undefined) changes.longitude = data.longitude as unknown as PublicacaoRow['longitude'];

  if (Object.keys(changes).length === 0) throw new HttpError(400, 'Informe pelo menos um campo.');
  const publicacao = await db.orm.public.Publicacoes.where({ id: BigInt(id) }).update(changes);
  if (!publicacao) throw new HttpError(404, 'Publicação não encontrada.');
  return publicacao;
}

export async function deletePublicacao(id: number) {
  const publicacao = await db.orm.public.Publicacoes.where({ id: BigInt(id) }).delete();
  if (!publicacao) throw new HttpError(404, 'Publicação não encontrada.');
}