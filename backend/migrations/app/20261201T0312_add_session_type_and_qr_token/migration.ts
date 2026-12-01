#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5206f5700fda0069dc66fc90777e514d4d9be7756d688d196c0742db4ce1a262/contract';
import endContract from '../../snapshots/5206f5700fda0069dc66fc90777e514d4d9be7756d688d196c0742db4ce1a262/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/bee0c72e6f7521e9a7de3300a453e0be6d4694ea97bfcc2165cef8e04664547a/contract';
import startContract from '../../snapshots/bee0c72e6f7521e9a7de3300a453e0be6d4694ea97bfcc2165cef8e04664547a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'AttendanceSession',
        column: col('qrToken', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'AttendanceSession',
        column: col('sessionType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'AttendanceSession',
        constraint: 'AttendanceSession_sessionType_check_b6536eeb',
        expression: sql`"sessionType" IN ('FIRST_SESSION', 'SECOND_SESSION')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'AttendanceSession',
        constraint: 'AttendanceSession_qrToken_key',
        columns: ['qrToken'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
