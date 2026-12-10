import { asc, inArray, eq } from 'drizzle-orm';
import { type DbProvider, firstRowOrThrow, galleryCommentsTable, galleryMediaTable } from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type {
  CreateGalleryCommentInput,
  FindByMediaIdsInput,
  GalleryCommentRepository,
  ListCommentsInGalleryInput,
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

  async listInGallery(input: ListCommentsInGalleryInput): Promise<GalleryComment[]> {
    const rows = await this.db
    .current()
    .select({ comment: galleryCommentsTable })
    .from(galleryCommentsTable)
    .innerJoin(
      galleryCommentsTable,
      eq(galleryMediaTable.id, galleryCommentsTable.mediaId)
    )
    .where(eq(galleryMediaTable.galleryId, input.galleryId))

    return rows.map((row) => galleryCommentMapper.toEntity(row.comment))
  }
  
}
