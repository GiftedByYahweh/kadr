import { asc, eq } from 'drizzle-orm';
import {
  type DbProvider,
  firstRowOrThrow,
  galleryCommentsTable,
  galleryMediaTable,
} from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type {
  CreateInput,
  FindByMediaInput,
  GalleryCommentRepository,
  ListInGalleryInput,
} from './gallery-comment.repository.ts';

export class DrizzleGalleryCommentRepository implements GalleryCommentRepository {
  constructor(private readonly db: DbProvider) {}

  async findByMedia(input: FindByMediaInput): Promise<GalleryComment[]> {
    const rows = await this.db
      .current()
      .select()
      .from(galleryCommentsTable)
      .where(eq(galleryCommentsTable.mediaId, input.galleryMediaId))
      .orderBy(asc(galleryCommentsTable.createdAt));
    return rows.map((row) => galleryCommentMapper.toEntity(row));
  }

  async listInGallery(input: ListInGalleryInput): Promise<GalleryComment[]> {
    const rows = await this.db
      .current()
      .select({ comment: galleryCommentsTable })
      .from(galleryCommentsTable)
      .innerJoin(
        galleryMediaTable,
        eq(galleryMediaTable.id, galleryCommentsTable.mediaId),
      )
      .where(eq(galleryMediaTable.galleryId, input.galleryId))
      .orderBy(asc(galleryCommentsTable.createdAt));
    return rows.map((row) => galleryCommentMapper.toEntity(row.comment));
  }

  async create(input: CreateInput): Promise<GalleryComment> {
    const rows = await this.db
      .current()
      .insert(galleryCommentsTable)
      .values({ mediaId: input.galleryMediaId, text: input.text })
      .returning();
    return galleryCommentMapper.toEntity(firstRowOrThrow(rows));
  }
}
