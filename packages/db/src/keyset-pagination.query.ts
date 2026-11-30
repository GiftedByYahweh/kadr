import { and, asc, sql, type SQL } from 'drizzle-orm';
import type { PgColumn, PgSelect } from 'drizzle-orm/pg-core';

export interface PositionCursor {
  position: number;
  id: string;
}

export interface ByPositionOptions {
  where: SQL | undefined;
  position: PgColumn;
  id: PgColumn;
  cursor: PositionCursor | null;
  limit: number;
}

export const keysetPaginationQuery = {
  byPosition<T extends PgSelect>(query: T, options: ByPositionOptions): T {
    const afterCursor = options.cursor
      ? sql`(${options.position}, ${options.id}) > (${options.cursor.position}, ${options.cursor.id}::uuid)`
      : undefined;
    return query
      .where(and(options.where, afterCursor))
      .orderBy(asc(options.position), asc(options.id))
      .limit(options.limit);
  },
};
