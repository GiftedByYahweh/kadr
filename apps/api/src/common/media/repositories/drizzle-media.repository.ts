import { and, count, eq, inArray } from 'drizzle-orm';
import { type DbProvider, firstRowOrThrow, mediaTable } from '@kadr/db';
import type {
  CountByUserAndStatusInput,
  CreateManyInput,
  DeleteManyInput,
  MediaRepository,
  UpdateStatusFromInput,
} from './media.repository.ts';

export class DrizzleMediaRepository implements MediaRepository {
  constructor(private readonly db: DbProvider) {}

  async countByUserAndStatus(
    input: CountByUserAndStatusInput,
  ): Promise<number> {
    const rows = await this.db
      .current()
      .select({ total: count() })
      .from(mediaTable)
      .where(
        and(
          eq(mediaTable.userId, input.userId),
          eq(mediaTable.status, input.status),
        ),
      );
    return firstRowOrThrow(rows).total;
  }

  async createMany(input: CreateManyInput): Promise<void> {
    await this.db.current().insert(mediaTable).values(input.items);
  }

  async updateStatusFrom(input: UpdateStatusFromInput): Promise<string[]> {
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

  async deleteMany(input: DeleteManyInput): Promise<void> {
    if (input.ids.length === 0) return;
    await this.db
      .current()
      .delete(mediaTable)
      .where(inArray(mediaTable.id, input.ids));
  }
}
