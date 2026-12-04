import { describe, expect, it } from 'vitest';
import { createComunidadeSchema, updateComunidadeSchema } from '../src/schemas/comunidades.schema.js';

describe('community sport validation', () => {
  it('keeps esporteNome when creating a community', () => {
    const result = createComunidadeSchema.safeParse({
      body: { nome: 'Comunidade teste', esporteNome: 'Futebol' },
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.body.esporteNome).toBe('Futebol');
  });

  it('keeps esporteNome when updating a community', () => {
    const result = updateComunidadeSchema.safeParse({
      params: { id: '1' },
      body: { esporteNome: 'Futebol' },
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.body.esporteNome).toBe('Futebol');
  });
});
