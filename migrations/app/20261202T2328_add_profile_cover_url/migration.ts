#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/58bf2c47e593ecd953bb5a732f403b96e43f69b9adad1de537f90dd8a395d308/contract';
import endContract from '../../snapshots/58bf2c47e593ecd953bb5a732f403b96e43f69b9adad1de537f90dd8a395d308/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cd9568cc2cfb2263ba2de4bc537a41b781c6b93c73d74d093f8b263aef74df26/contract';
import startContract from '../../snapshots/cd9568cc2cfb2263ba2de4bc537a41b781c6b93c73d74d093f8b263aef74df26/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('foto_capa_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
