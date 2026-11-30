import type { MediaStatus } from '@kadr/shared';
import { and, count, eq, inArray } from 'drizzle-orm';
import type { DbProvider } from '@db/db.provider.ts';
import { firstRowOrThrow } from '@db/helpers.ts';
import { mediaTable } from '../tables/media.table.ts';
import type { CreateMediaData, MediaRepository } from './media.repository.ts';

export class DrizzleMediaRepository implements MediaRepository {
  constructor(private readonly db: DbProvider) {}

  async countByUserAndStatus(
    userId: string,
    status: MediaStatus,
  ): Promise<number> {
    const rows = await this.db
      .current()
      .select({ total: count() })
      .from(mediaTable)
      .where(and(eq(mediaTable.userId, userId), eq(mediaTable.status, status)));
    return firstRowOrThrow(rows).total;
  }

  async createMany(data: CreateMediaData[]): Promise<void> {
    await this.db.current().insert(mediaTable).values(data);
  }

  async updateStatus(ids: string[], status: MediaStatus): Promise<void> {
    await this.db
      .current()
      .update(mediaTable)
      .set({ status })
      .where(inArray(mediaTable.id, ids));
  }

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db
      .current()
      .delete(mediaTable)
      .where(inArray(mediaTable.id, ids));
  }
}
