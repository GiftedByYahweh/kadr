import { and, asc, count, eq, inArray, max } from 'drizzle-orm';
import {
  type DbProvider,
  firstRowOrThrow,
  galleryMediaTable,
  keysetPaginationQuery,
  mediaTable,
} from '@kadr/db';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import { galleryMediaMapper } from '../mappers/gallery-media.mapper.ts';
import type {
  CountInGalleryInput,
  CreateManyInput,
  FindInGalleryInput,
  FindLastPositionInput,
  GalleryMediaRepository,
  ListInGalleryInput,
} from './gallery-media.repository.ts';

export class DrizzleGalleryMediaRepository implements GalleryMediaRepository {
  constructor(private readonly db: DbProvider) {}

  async countInGallery(input: CountInGalleryInput): Promise<number> {
    const rows = await this.db
      .current()
      .select({ total: count() })
      .from(galleryMediaTable)
      .where(eq(galleryMediaTable.galleryId, input.galleryId));
    return firstRowOrThrow(rows).total;
  }

  async findLastPosition(input: FindLastPositionInput): Promise<number | null> {
    const rows = await this.db
      .current()
      .select({ last: max(galleryMediaTable.position) })
      .from(galleryMediaTable)
      .where(eq(galleryMediaTable.galleryId, input.galleryId));
    return firstRowOrThrow(rows).last;
  }

  async createMany(input: CreateManyInput): Promise<void> {
    await this.db.current().insert(galleryMediaTable).values(input.items);
  }

  async findInGallery(input: FindInGalleryInput): Promise<GalleryMedia[]> {
    const rows = await this.db
      .current()
      .select({ galleryMedia: galleryMediaTable, media: mediaTable })
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          inArray(galleryMediaTable.id, input.ids),
        ),
      )
      .orderBy(asc(galleryMediaTable.position));
    return rows.map((row) => galleryMediaMapper.toEntity(row));
  }

  async listInGallery(input: ListInGalleryInput): Promise<GalleryMedia[]> {
    const query = this.db
      .current()
      .select({ galleryMedia: galleryMediaTable, media: mediaTable })
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .$dynamic();
    const rows = await keysetPaginationQuery.byPosition(query, {
      where: eq(galleryMediaTable.galleryId, input.galleryId),
      position: galleryMediaTable.position,
      id: galleryMediaTable.id,
      cursor: input.after,
      limit: input.limit,
    });
    return rows.map((row) => galleryMediaMapper.toEntity(row));
  }
}
