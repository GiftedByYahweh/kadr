import { asc, inArray, sql } from 'drizzle-orm';
import { type DbProvider, firstRowOrThrow, galleryCommentsTable } from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type {
  CountByMediaIdsInput,
  CreateGalleryCommentInput,
  FindByMediaIdsInput,
  GalleryCommentRepository,
} from './gallery-comment.repository.ts';

export class DrizzleGalleryCommentRepository implements GalleryCommentRepository {
  constructor(private readonly db: DbProvider) {}

  async findByMediaIds(input: FindByMediaIdsInput): Promise<GalleryComment[]> {
    if (input.mediaIds.length === 0) return [];
    const rows = await this.db
      .current()
      .select()
      .from(galleryCommentsTable)
      .where(inArray(galleryCommentsTable.mediaId, input.mediaIds) )
      .orderBy(asc(galleryCommentsTable.createdAt));
    return rows.map((row) => galleryCommentMapper.toEntity(row));
  }

  async create(input: CreateGalleryCommentInput): Promise<GalleryComment> {
    const rows = await this.db
      .current()
      .insert(galleryCommentsTable)
      .values({
        mediaId: input.mediaId,
        text: input.text,
        visitorIp: input.visitorIp,
      })
      .returning();
      return galleryCommentMapper.toEntity(firstRowOrThrow(rows))
  }

  async countByMediaIds(input: CountByMediaIdsInput): Promise<Record<string, number>> {
    if(input.mediaIds.length === 0) return {};

    const rows = await this.db
      .current()
      .select({
        mediaId: galleryCommentsTable.mediaId,
        total: sql<number>`count(*)`.mapWith(Number),
      })
      .from(galleryCommentsTable)
      .where(inArray(galleryCommentsTable.mediaId, input.mediaIds))
      .groupBy(galleryCommentsTable.mediaId)

      const result: Record<string, number> = {};
    for (const row of rows) {
      result[row.mediaId] = Number(row.total);
    }
    return result;
  }
}
