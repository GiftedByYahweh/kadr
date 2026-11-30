import { and, asc, count, eq, inArray, max } from 'drizzle-orm';
import {
  type DbProvider,
  firstRowOrThrow,
  galleryMediaTable,
  mediaTable,
} from '@kadr/db';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import { galleryMediaMapper } from '../mappers/gallery-media.mapper.ts';
import type {
  CreateGalleryMediaData,
  GalleryMediaRepository,
} from './gallery-media.repository.ts';

export class DrizzleGalleryMediaRepository implements GalleryMediaRepository {
  constructor(private readonly db: DbProvider) {}

  async countInGallery(galleryId: string): Promise<number> {
    const rows = await this.db
      .current()
      .select({ total: count() })
      .from(galleryMediaTable)
      .where(eq(galleryMediaTable.galleryId, galleryId));
    return firstRowOrThrow(rows).total;
  }

  async findLastPosition(galleryId: string): Promise<number | null> {
    const rows = await this.db
      .current()
      .select({ last: max(galleryMediaTable.position) })
      .from(galleryMediaTable)
      .where(eq(galleryMediaTable.galleryId, galleryId));
    return firstRowOrThrow(rows).last;
  }

  async createMany(data: CreateGalleryMediaData[]): Promise<void> {
    await this.db.current().insert(galleryMediaTable).values(data);
  }

  async findInGallery(
    galleryId: string,
    ids: string[],
  ): Promise<GalleryMedia[]> {
    const rows = await this.db
      .current()
      .select({ galleryMedia: galleryMediaTable, media: mediaTable })
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .where(
        and(
          eq(galleryMediaTable.galleryId, galleryId),
          inArray(galleryMediaTable.id, ids),
        ),
      )
      .orderBy(asc(galleryMediaTable.position));
    return rows.map((row) => galleryMediaMapper.toEntity(row));
  }
}
