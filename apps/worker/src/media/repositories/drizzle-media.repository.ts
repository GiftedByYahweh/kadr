import { eq } from 'drizzle-orm';
import { type DbProvider, mediaTable } from '@kadr/db';
import type { Media } from '../entities/media.entity.ts';
import { mediaMapper } from '../mappers/media.mapper.ts';
import type {
  FindByIdInput,
  MediaRepository,
  UpdateInput,
} from './media.repository.ts';

export class DrizzleMediaRepository implements MediaRepository {
  constructor(private readonly db: DbProvider) {}

  async findById(input: FindByIdInput): Promise<Media | null> {
    const rows = await this.db
      .current()
      .select()
      .from(mediaTable)
      .where(eq(mediaTable.id, input.id));
    const row = rows[0];
    if (!row) return null;
    return mediaMapper.toEntity(row);
  }

  async update(input: UpdateInput): Promise<void> {
    const { id, ...changes } = input;
    await this.db
      .current()
      .update(mediaTable)
      .set(changes)
      .where(eq(mediaTable.id, id));
  }
}
