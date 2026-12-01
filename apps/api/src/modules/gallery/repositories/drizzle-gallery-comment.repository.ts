import { asc, eq } from 'drizzle-orm';
import { type DbProvider, galleryCommentsTable } from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type {
  FindByMediaInput,
  GalleryCommentRepository,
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
}
