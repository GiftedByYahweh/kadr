import type { MediaStatus } from '@kadr/shared';
import { and, count, eq, inArray } from 'drizzle-orm';
import { type DbProvider, firstRowOrThrow, mediaTable } from '@kadr/db';
import type {
  CreateMediaData,
  MediaRepository,
  UpdateMediaStatusFromInput,
} from './media.repository.ts';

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

  async updateStatusFrom(input: UpdateMediaStatusFromInput): Promise<string[]> {
    const rows = await this.db
      .current()
      .update(mediaTable)
      .set({ status: input.to })
      .where(
        and(
          inArray(mediaTable.id, input.ids),
          eq(mediaTable.status, input.from),
        ),
      )
      .returning({ id: mediaTable.id });
    return rows.map((row) => row.id);
  }

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db
      .current()
      .delete(mediaTable)
      .where(inArray(mediaTable.id, ids));
  }
}
