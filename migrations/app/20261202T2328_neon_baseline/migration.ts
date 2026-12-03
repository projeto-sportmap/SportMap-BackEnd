#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/cd9568cc2cfb2263ba2de4bc537a41b781c6b93c73d74d093f8b263aef74df26/contract';
import endContract from '../../snapshots/cd9568cc2cfb2263ba2de4bc537a41b781c6b93c73d74d093f8b263aef74df26/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'anuncio_favoritos',
        columns: [
          col('anuncio_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'anuncio_favoritos_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'anuncio_midias',
        columns: [
          col('anuncio_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('ordem', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'anuncio_midias_pkey' }),
          checkExpression('ck_anuncio_midias_ordem', '(ordem >= 0)'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'anuncios',
        columns: [
          col('cidade', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('condicao', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('descricao', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('esporte_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('latitude', 'numeric(9,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('longitude', 'numeric(9,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('preco', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('ativo'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('titulo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'anuncios_pkey' }),
          checkExpression(
            'ck_anuncios_condicao',
            "(condicao = ANY (ARRAY[('novo'::character varying)::text, ('seminovo'::character varying)::text, ('usado'::character varying)::text]))",
          ),
          checkExpression('ck_anuncios_coord', '((latitude IS NULL) = (longitude IS NULL))'),
          checkExpression(
            'ck_anuncios_lat',
            "((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))",
          ),
          checkExpression(
            'ck_anuncios_lng',
            "((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric))",
          ),
          checkExpression('ck_anuncios_preco', '(preco >= (0)::numeric)'),
          checkExpression(
            'ck_anuncios_status',
            "(status = ANY (ARRAY[('ativo'::character varying)::text, ('pausado'::character varying)::text, ('vendido'::character varying)::text, ('removido'::character varying)::text]))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'atividades',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('descricao', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('esporte_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('expira_em', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('latitude', 'numeric(9,6)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('longitude', 'numeric(9,6)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('aberta'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'atividades_pkey' }),
          checkExpression(
            'ck_eventos_status',
            "(status = ANY (ARRAY['aberta'::text, 'em_andamento'::text, 'concluida'::text, 'cancelada'::text, 'expirada'::text]))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'avaliacoes',
        columns: [
          col('anuncio_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('avaliador_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('comentario', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nota', 'int2', { notNull: true, codecRef: { codecId: 'pg/int2@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'avaliacoes_pkey' }),
          checkExpression('ck_avaliacoes_nota', '((nota >= 1) AND (nota <= 5))'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'comentarios',
        columns: [
          col('conteudo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('publicacao_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'comentarios_pkey' }),
          checkExpression('ck_comentarios_conteudo', '(length(btrim(conteudo)) > 0)'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'compartilhamentos',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('publicacao_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'compartilhamentos_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'comunidade_participantes',
        columns: [
          col('comunidade_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('papel', 'character varying', {
            notNull: true,
            default: lit('membro'),
            codecRef: { codecId: 'sql/varchar@1' },
          }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'comunidade_participantes_pkey' }),
          checkExpression(
            'ck_comunidade_participantes_papel',
            "((papel)::text = ANY ((ARRAY['admin'::character varying, 'membro'::character varying])::text[]))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'comunidades',
        columns: [
          col('bio', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('criador_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('esporte_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('foto_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nome', 'character varying', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1' },
          }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'comunidades_pkey' }),
          checkExpression('ck_comunidades_nome', '(length(btrim((nome)::text)) > 0)'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'conversa_participantes',
        columns: [
          col('conversa_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'conversa_participantes_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'conversas',
        columns: [
          col('created_at', 'timestamp', {
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamp-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('tipo', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'conversas_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'curtidas',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('publicacao_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'curtidas_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'esportes',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'esportes_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'eventos',
        columns: [
          col('cidade', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('data_fim', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('descricao', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('esporte_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('expira_em', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('latitude', 'numeric(9,6)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('local_nome', 'character varying(150)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('longitude', 'numeric(9,6)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('max_participantes', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('nivel', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('aberta'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'eventos_pkey' }),
          checkExpression('ck_eventos_data_fim', '((data_fim IS NULL) OR (data_fim > created_at))'),
          checkExpression('ck_eventos_expira', '(expira_em > created_at)'),
          checkExpression(
            'ck_eventos_lat',
            "((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))",
          ),
          checkExpression(
            'ck_eventos_lng',
            "((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric))",
          ),
          checkExpression(
            'ck_eventos_max_participantes',
            '((max_participantes IS NULL) OR (max_participantes > 0))',
          ),
          checkExpression(
            'ck_eventos_nivel',
            "((nivel)::text = ANY ((ARRAY['iniciante'::character varying, 'intermediario'::character varying, 'avancado'::character varying, 'profissional'::character varying])::text[]))",
          ),
          checkExpression(
            'ck_eventos_status',
            "(status = ANY (ARRAY[('aberta'::character varying)::text, ('em_andamento'::character varying)::text, ('concluida'::character varying)::text, ('cancelada'::character varying)::text, ('expirada'::character varying)::text]))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'mensagens',
        columns: [
          col('conteudo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('conversa_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('created_at', 'timestamp', {
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamp-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('lida', 'bool', { default: lit(false), codecRef: { codecId: 'pg/bool@1' } }),
          col('remetente_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'mensagens_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'publicacao_midias',
        columns: [
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('ordem', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('publicacao_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('tipo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'publicacao_midias_pkey' }),
          checkExpression('ck_publicacao_midias_ordem', '(ordem >= 0)'),
          checkExpression(
            'ck_publicacao_midias_tipo',
            "(tipo = ANY (ARRAY[('imagem'::character varying)::text, ('video'::character varying)::text]))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'publicacoes',
        columns: [
          col('comunidade_id', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('conteudo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('esporte_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('latitude', 'numeric(9,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('longitude', 'numeric(9,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'publicacoes_pkey' }),
          checkExpression('ck_publicacoes_coord', '((latitude IS NULL) = (longitude IS NULL))'),
          checkExpression(
            'ck_publicacoes_lat',
            "((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))",
          ),
          checkExpression(
            'ck_publicacoes_lng',
            "((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'seguidores',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('seguido_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('seguidor_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'seguidores_pkey' }),
          checkExpression('ck_seguidores_diferentes', '(seguidor_id <> seguido_id)'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'tipo_usuario',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'tipo_usuario_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'usuario_esportes',
        columns: [
          col('esporte_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nivel', 'text', {
            notNull: true,
            default: lit('iniciante'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('usuario_id', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'usuario_esportes_pkey' }),
          checkExpression(
            'ck_usuario_esportes_nivel',
            "(nivel = ANY (ARRAY[('iniciante'::character varying)::text, ('intermediario'::character varying)::text, ('avancado'::character varying)::text, ('profissional'::character varying)::text]))",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'usuarios',
        columns: [
          col('bio', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('cidade', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('foto_capa_data', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('foto_perfil_data', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('foto_perfil_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('latitude', 'numeric(9,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('longitude', 'numeric(9,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 9, scale: 6 } },
          }),
          col('nome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('USER'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('senha_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sobrenome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tipo_usuario_id', 'int4', { default: lit(1), codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('username', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id'], { name: 'usuarios_pkey' }),
          checkExpression('ck_usuarios_coord', '((latitude IS NULL) = (longitude IS NULL))'),
          checkExpression(
            'ck_usuarios_lat',
            "((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))",
          ),
          checkExpression(
            'ck_usuarios_lng',
            "((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric))",
          ),
          checkExpression(
            'ck_usuarios_role',
            "(role = ANY (ARRAY[('USER'::character varying)::text, ('MODERATOR'::character varying)::text, ('ADMIN'::character varying)::text]))",
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'anuncio_favoritos',
        constraint: 'uq_anuncio_favoritos',
        columns: ['usuario_id', 'anuncio_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'anuncio_midias',
        constraint: 'uq_anuncio_midias_ord',
        columns: ['anuncio_id', 'ordem'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'avaliacoes',
        constraint: 'uq_avaliacoes',
        columns: ['avaliador_id', 'anuncio_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'comunidade_participantes',
        constraint: 'uq_comunidade_participantes',
        columns: ['comunidade_id', 'usuario_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'comunidades',
        constraint: 'uq_comunidades_criador_nome',
        columns: ['criador_id', 'nome'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'curtidas',
        constraint: 'uq_curtidas',
        columns: ['publicacao_id', 'usuario_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'esportes',
        constraint: 'esportes_nome_key',
        columns: ['nome'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'publicacao_midias',
        constraint: 'uq_publicacao_midias_ord',
        columns: ['publicacao_id', 'ordem'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'seguidores',
        constraint: 'uq_seguidores',
        columns: ['seguidor_id', 'seguido_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'tipo_usuario',
        constraint: 'tipo_usuario_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usuario_esportes',
        constraint: 'uq_usuario_esportes',
        columns: ['usuario_id', 'esporte_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usuarios',
        constraint: 'usuarios_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usuarios',
        constraint: 'usuarios_username_key',
        columns: ['username'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'anuncio_favoritos',
        index: 'ix_anuncio_favoritos_anuncio',
        columns: ['anuncio_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'anuncios',
        index: 'ix_anuncios_busca',
        columns: ['status', 'esporte_id', 'cidade'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'anuncios',
        index: 'ix_anuncios_coord',
        columns: ['latitude', 'longitude'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'anuncios',
        index: 'ix_anuncios_usuario',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'atividades',
        index: 'atividades_esporte_id_idx_7759dc20',
        columns: ['esporte_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'atividades',
        index: 'atividades_usuario_id_idx_65b6616a',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'avaliacoes',
        index: 'ix_avaliacoes_anuncio',
        columns: ['anuncio_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comentarios',
        index: 'ix_comentarios_publicacao',
        columns: ['publicacao_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comentarios',
        index: 'ix_comentarios_usuario',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'compartilhamentos',
        index: 'ix_compartilhamentos_publicacao',
        columns: ['publicacao_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'compartilhamentos',
        index: 'ix_compartilhamentos_usuario',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comunidade_participantes',
        index: 'ix_comunidade_participantes_usuario',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comunidades',
        index: 'ix_comunidades_criador',
        columns: ['criador_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comunidades',
        index: 'ix_comunidades_esporte',
        columns: ['esporte_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'curtidas',
        index: 'ix_curtidas_usuario',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'eventos',
        index: 'ix_eventos_busca',
        columns: ['status', 'cidade', 'esporte_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'eventos',
        index: 'ix_eventos_esporte',
        columns: ['esporte_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'eventos',
        index: 'ix_eventos_mapa',
        columns: ['status', 'expira_em', 'latitude', 'longitude'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'eventos',
        index: 'ix_eventos_usuario',
        columns: ['usuario_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'publicacoes',
        index: 'ix_publicacoes_comunidade',
        columns: ['comunidade_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'publicacoes',
        index: 'ix_publicacoes_esporte',
        columns: ['esporte_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'publicacoes',
        index: 'ix_publicacoes_feed',
        columns: ['usuario_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'seguidores',
        index: 'ix_seguidores_seguido',
        columns: ['seguido_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usuario_esportes',
        index: 'ix_usuario_esportes_esporte',
        columns: ['esporte_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usuarios',
        index: 'idx_usuarios_role',
        columns: ['role'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usuarios',
        index: 'ix_usuarios_coord',
        columns: ['latitude', 'longitude'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usuarios',
        index: 'usuarios_tipo_usuario_id_idx_c55ae311',
        columns: ['tipo_usuario_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'anuncio_favoritos',
        foreignKey: {
          name: 'fk_anuncio_favoritos_anuncio',
          columns: ['anuncio_id'],
          references: { schema: 'public', table: 'anuncios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'anuncio_favoritos',
        foreignKey: {
          name: 'fk_anuncio_favoritos_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'anuncio_midias',
        foreignKey: {
          name: 'fk_anuncio_midias_anuncio',
          columns: ['anuncio_id'],
          references: { schema: 'public', table: 'anuncios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'anuncios',
        foreignKey: {
          name: 'fk_anuncios_esporte',
          columns: ['esporte_id'],
          references: { schema: 'public', table: 'esportes', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'anuncios',
        foreignKey: {
          name: 'fk_anuncios_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'atividades',
        foreignKey: {
          name: 'fk_eventos_esporte',
          columns: ['esporte_id'],
          references: { schema: 'public', table: 'esportes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'atividades',
        foreignKey: {
          name: 'fk_eventos_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'avaliacoes',
        foreignKey: {
          name: 'fk_avaliacoes_anuncio',
          columns: ['anuncio_id'],
          references: { schema: 'public', table: 'anuncios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'avaliacoes',
        foreignKey: {
          name: 'fk_avaliacoes_avaliador',
          columns: ['avaliador_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comentarios',
        foreignKey: {
          name: 'fk_comentarios_publicacao',
          columns: ['publicacao_id'],
          references: { schema: 'public', table: 'publicacoes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comentarios',
        foreignKey: {
          name: 'fk_comentarios_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'compartilhamentos',
        foreignKey: {
          name: 'fk_compartilhamentos_publicacao',
          columns: ['publicacao_id'],
          references: { schema: 'public', table: 'publicacoes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'compartilhamentos',
        foreignKey: {
          name: 'fk_compartilhamentos_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comunidade_participantes',
        foreignKey: {
          name: 'fk_comunidade_participantes_comunidade',
          columns: ['comunidade_id'],
          references: { schema: 'public', table: 'comunidades', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comunidade_participantes',
        foreignKey: {
          name: 'fk_comunidade_participantes_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comunidades',
        foreignKey: {
          name: 'fk_comunidades_criador',
          columns: ['criador_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comunidades',
        foreignKey: {
          name: 'fk_comunidades_esporte',
          columns: ['esporte_id'],
          references: { schema: 'public', table: 'esportes', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'conversa_participantes',
        foreignKey: {
          name: 'fk_cp_conversa',
          columns: ['conversa_id'],
          references: { schema: 'public', table: 'conversas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'conversa_participantes',
        foreignKey: {
          name: 'fk_cp_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'curtidas',
        foreignKey: {
          name: 'fk_curtidas_publicacao',
          columns: ['publicacao_id'],
          references: { schema: 'public', table: 'publicacoes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'curtidas',
        foreignKey: {
          name: 'fk_curtidas_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'eventos',
        foreignKey: {
          name: 'fk_eventos_esporte',
          columns: ['esporte_id'],
          references: { schema: 'public', table: 'esportes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'eventos',
        foreignKey: {
          name: 'fk_eventos_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'mensagens',
        foreignKey: {
          name: 'fk_msg_conversa',
          columns: ['conversa_id'],
          references: { schema: 'public', table: 'conversas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'mensagens',
        foreignKey: {
          name: 'fk_msg_remetente',
          columns: ['remetente_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'publicacao_midias',
        foreignKey: {
          name: 'fk_publicacao_midias_publicacao',
          columns: ['publicacao_id'],
          references: { schema: 'public', table: 'publicacoes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'publicacoes',
        foreignKey: {
          name: 'fk_publicacoes_comunidade',
          columns: ['comunidade_id'],
          references: { schema: 'public', table: 'comunidades', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'publicacoes',
        foreignKey: {
          name: 'fk_publicacoes_esporte',
          columns: ['esporte_id'],
          references: { schema: 'public', table: 'esportes', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'publicacoes',
        foreignKey: {
          name: 'fk_publicacoes_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'seguidores',
        foreignKey: {
          name: 'fk_seguidores_seguido',
          columns: ['seguido_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'seguidores',
        foreignKey: {
          name: 'fk_seguidores_seguidor',
          columns: ['seguidor_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'usuario_esportes',
        foreignKey: {
          name: 'fk_usuario_esportes_esporte',
          columns: ['esporte_id'],
          references: { schema: 'public', table: 'esportes', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'usuario_esportes',
        foreignKey: {
          name: 'fk_usuario_esportes_usuario',
          columns: ['usuario_id'],
          references: { schema: 'public', table: 'usuarios', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'usuarios',
        foreignKey: {
          name: 'usuarios_tipo_usuario_id_fkey',
          columns: ['tipo_usuario_id'],
          references: { schema: 'public', table: 'tipo_usuario', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
