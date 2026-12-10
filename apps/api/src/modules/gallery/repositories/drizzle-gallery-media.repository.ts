import { and, asc, count, eq, inArray, isNotNull, max, sql, ne } from 'drizzle-orm';
import {
  type DbProvider,
  firstRowOrThrow,
  galleryCommentsTable,
  galleryMediaTable,
  keysetPaginationQuery,
  mediaTable,
} from '@kadr/db';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import { MediaStatus } from '@kadr/shared';
import { galleryMediaMapper } from '../mappers/gallery-media.mapper.ts';
import { DomainErrorCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type {
  CountInGalleryInput,
  CreateManyInput,
  FindCoverInput,
  FindInGalleryInput,
  FindLikedNamesInput,
  FindOneInGalleryInput,
  FindLastPositionInput,
  GalleryMediaRepository,
  ListInGalleryInput,
  MoveAfterInput,
  UpdateInput,
  FindManyByGalleryIdInput,
  ToggleLikeInput,
  ListReadyInGalleryInput,
} from './gallery-media.repository.ts';

export class DrizzleGalleryMediaRepository implements GalleryMediaRepository {
  private static readonly SELECTION = {
    galleryMedia: galleryMediaTable,
    media: mediaTable,
    hasComments: sql<boolean>`exists (
      select 1 from ${galleryCommentsTable}
      where ${galleryCommentsTable.mediaId} = ${galleryMediaTable.id}
    )`,
  };

  constructor(private readonly db: DbProvider) {}

  async countInGallery(input: CountInGalleryInput): Promise<number> {
    const rows = await this.db
      .current()
      .select({ total: count() })
      .from(galleryMediaTable)
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          DrizzleGalleryMediaRepository.likedCondition(input.likedOnly),
        ),
      );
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
      .select(DrizzleGalleryMediaRepository.SELECTION)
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

  async findOneInGallery(
    input: FindOneInGalleryInput,
  ): Promise<GalleryMedia | null> {
    const rows = await this.db
      .current()
      .select(DrizzleGalleryMediaRepository.SELECTION)
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          eq(galleryMediaTable.id, input.id),
        ),
      );
    const row = rows[0];
    if (!row) return null;
    return galleryMediaMapper.toEntity(row);
  }

  async findCover(input: FindCoverInput): Promise<GalleryMedia | null> {
    const rows = await this.db
      .current()
      .select(DrizzleGalleryMediaRepository.SELECTION)
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          eq(galleryMediaTable.isCover, true),
        ),
      );
    const row = rows[0];
    if (!row) return null;
    return galleryMediaMapper.toEntity(row);
  }

  async update(input: UpdateInput): Promise<void> {
    await this.db
      .current()
      .update(galleryMediaTable)
      .set({ isCover: input.isCover })
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          inArray(galleryMediaTable.id, input.ids),
        ),
      );
  }

  async findManyByGalleryId(input: FindManyByGalleryIdInput): Promise<GalleryMedia[]> {
    const rows = await this.db
      .current()
      .select(DrizzleGalleryMediaRepository.SELECTION) 
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId)) 
      .where(eq(galleryMediaTable.galleryId, input.galleryId))
      .orderBy(asc(galleryMediaTable.position), asc(galleryMediaTable.id)); 

    return rows.map((row) => galleryMediaMapper.toEntity(row));
  }

  async moveAfter(input: MoveAfterInput): Promise<void> {
    await this.db.current().execute(sql`
      with anchor as (
        select position, id from gallery_media where id = ${input.afterId}::uuid
      ),
      ordered as (
        select
          gm.id,
          row_number() over (
            order by
              case when gm.id = ${input.id}::uuid
                then coalesce((select position from anchor), -1)
                else gm.position end,
              case when gm.id = ${input.id}::uuid
                then coalesce((select id from anchor), gm.id)
                else gm.id end,
              case when gm.id = ${input.id}::uuid then 1 else 0 end
          ) - 1 as new_position
        from gallery_media gm
        where gm.gallery_id = ${input.galleryId}::uuid
      )
      update gallery_media gm
      set position = ordered.new_position
      from ordered
      where gm.id = ordered.id and gm.position <> ordered.new_position
    `);
  }

  async findLikedNames(input: FindLikedNamesInput): Promise<string[]> {
    const rows = await this.db
      .current()
      .select({ name: mediaTable.originalName })
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          isNotNull(galleryMediaTable.likedAt),
        ),
      )
      .orderBy(asc(galleryMediaTable.position), asc(galleryMediaTable.id));
    return rows.map((row) => row.name);
  }

  async listInGallery(input: ListInGalleryInput): Promise<GalleryMedia[]> {
    const query = this.db
      .current()
      .select(DrizzleGalleryMediaRepository.SELECTION)
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .$dynamic();
    const rows = await keysetPaginationQuery.byPosition(query, {
      where: and(
        eq(galleryMediaTable.galleryId, input.galleryId),
        DrizzleGalleryMediaRepository.likedCondition(input.likedOnly),
      ),
      position: galleryMediaTable.position,
      id: galleryMediaTable.id,
      cursor: input.after,
      limit: input.limit,
    });
    return rows.map((row) => galleryMediaMapper.toEntity(row));
  }

  async toggleLike(input: ToggleLikeInput): Promise<{ liked: boolean; }> {
    const media = await this.findOneInGallery({ galleryId: input.galleryId, id: input.id });
    if(!media) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND)
    }
     const newLikedAt = media.likedAt ? null: new Date();

     await this.db
       .current()
       .update(galleryMediaTable)
       .set({ likedAt: newLikedAt })
       .where(eq(galleryMediaTable.id, input.id))
       return { liked: newLikedAt !== null }
  }

  async listReadyInGallery(input: ListReadyInGalleryInput): Promise<GalleryMedia[]> {
    const rows = await this.db
      .current()
      .select(DrizzleGalleryMediaRepository.SELECTION)
      .from(galleryMediaTable)
      .innerJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .where(
        and(
          eq(galleryMediaTable.galleryId, input.galleryId),
          ne(mediaTable.status, MediaStatus.UPLOADING)
        )
      )
      .orderBy(asc(galleryMediaTable.position), asc(galleryMediaTable.id))
       return rows.map((row) => galleryMediaMapper.toEntity(row));
  }

  private static likedCondition(likedOnly: boolean | undefined) {
    if (likedOnly !== true) return undefined;
    return isNotNull(galleryMediaTable.likedAt);
  }
}
