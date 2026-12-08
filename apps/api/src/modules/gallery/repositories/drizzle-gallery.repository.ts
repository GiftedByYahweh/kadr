import { MediaStatus } from '@kadr/shared';
import {
  and,
  desc,
  eq,
  gt,
  or,
  isNotNull,
  isNull,
  ne,
  sql,
  type SQL,
} from 'drizzle-orm';
import {
  type DbProvider,
  firstRowOrThrow,
  galleriesTable,
  galleryMediaTable,
  mediaTable,
} from '@kadr/db';
import type {
  Gallery,
  GalleryCounts,
  GalleryWithStats,
} from '../entities/gallery.entity.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import type {
  CountActiveAndTrashedInput,
  CreateInput,
  DeleteInput,
  FindMediaIdsInput,
  FindOwnedWithStatsInput,
  ListWithStatsInput,
  GalleryRepository,
  UpdateInput,
  UpdateShareTokenInput,
  FindByShareTokenInput,
} from './gallery.repository.ts';

export class DrizzleGalleryRepository implements GalleryRepository {
  constructor(private readonly db: DbProvider) {}

  async findOwnedWithStats(
    input: FindOwnedWithStatsInput,
  ): Promise<GalleryWithStats | null> {
    const rows = await this.selectWithStats().where(
      and(
        eq(galleriesTable.id, input.id),
        eq(galleriesTable.userId, input.userId),
      ),
    );
    const row = rows[0];
    if (!row) return null;
    return galleryMapper.toEntityWithStats(row);
  }

  async findByShareToken(input: FindByShareTokenInput): Promise<Gallery | null> {
    const rows = await this.db
      .current()
      .select()
      .from(galleriesTable)
      .where(
        and(
          eq(galleriesTable.shareToken, input.token),
          isNull(galleriesTable.trashedAt),
          or(isNull(galleriesTable.expiresAt), gt(galleriesTable.expiresAt, new Date()))
        ),
      );
      const row = rows[0]
      if(!row) return null;
    return galleryMapper.toEntity(row)
  }

  async listWithStats(input: ListWithStatsInput): Promise<GalleryWithStats[]> {
    const titleMatches = input.search
      ? DrizzleGalleryRepository.titleContains(input.search)
      : undefined;
    const conditions = and(
      eq(galleriesTable.userId, input.userId),
      input.trashed
        ? isNotNull(galleriesTable.trashedAt)
        : isNull(galleriesTable.trashedAt),
      titleMatches,
    );
    const rows = await this.selectWithStats()
      .where(conditions)
      .orderBy(desc(galleriesTable.createdAt), desc(galleriesTable.id))
      .limit(input.limit)
      .offset(input.offset);
    return rows.map((row) => galleryMapper.toEntityWithStats(row));
  }

  async countActiveAndTrashed(
    input: CountActiveAndTrashedInput,
  ): Promise<GalleryCounts> {
    const rows = await this.db
      .current()
      .select({
        active:
          sql<number>`count(*) filter (where ${isNull(galleriesTable.trashedAt)})`.mapWith(
            Number,
          ),
        trashed:
          sql<number>`count(*) filter (where ${isNotNull(galleriesTable.trashedAt)})`.mapWith(
            Number,
          ),
      })
      .from(galleriesTable)
      .where(eq(galleriesTable.userId, input.userId));
    return firstRowOrThrow(rows);
  }

  async create(input: CreateInput): Promise<Gallery> {
    const rows = await this.db
      .current()
      .insert(galleriesTable)
      .values(input)
      .returning();
    return galleryMapper.toEntity(firstRowOrThrow(rows));
  }

  async update(input: UpdateInput): Promise<void> {
    const { id, ...changes } = input;
    await this.db
      .current()
      .update(galleriesTable)
      .set(changes)
      .where(eq(galleriesTable.id, id));
  }

  async updateShareToken(input: UpdateShareTokenInput): Promise<void> {
    await this.db
      .current()
      .update(galleriesTable)
      .set({ shareToken: input.shareToken })
      .where(eq(galleriesTable.id, input.id));
  }

  async findMediaIds(input: FindMediaIdsInput): Promise<string[]> {
    const rows = await this.db
      .current()
      .select({ mediaId: galleryMediaTable.mediaId })
      .from(galleryMediaTable)
      .where(eq(galleryMediaTable.galleryId, input.id));
    return rows.map((row) => row.mediaId);
  }

  async delete(input: DeleteInput): Promise<void> {
    await this.db
      .current()
      .delete(galleriesTable)
      .where(eq(galleriesTable.id, input.id));
  }

  private selectWithStats() {
    return this.db
      .current()
      .select({
        gallery: galleriesTable,
        mediaCount: DrizzleGalleryRepository.countMediaWhere(
          ne(mediaTable.status, MediaStatus.UPLOADING),
        ),
        likedCount: DrizzleGalleryRepository.countMediaWhere(
          and(
            ne(mediaTable.status, MediaStatus.UPLOADING),
            isNotNull(galleryMediaTable.likedAt),
          ),
        ),
        cover: DrizzleGalleryRepository.cover(),
      })
      .from(galleriesTable)
      .leftJoin(
        galleryMediaTable,
        eq(galleryMediaTable.galleryId, galleriesTable.id),
      )
      .leftJoin(mediaTable, eq(mediaTable.id, galleryMediaTable.mediaId))
      .groupBy(galleriesTable.id)
      .$dynamic();
  }

  private static cover() {
    return sql<GalleryWithStats['cover']>`(
      select json_build_object(
        'storageKey', ${mediaTable.storageKey},
        'status', ${mediaTable.status}
      )
      from ${galleryMediaTable}
      join ${mediaTable} on ${mediaTable.id} = ${galleryMediaTable.mediaId}
      where ${galleryMediaTable.galleryId} = ${galleriesTable.id}
        and ${mediaTable.status} <> ${MediaStatus.UPLOADING}
      order by ${galleryMediaTable.isCover} desc, ${galleryMediaTable.position}, ${galleryMediaTable.id}
      limit 1
    )`;
  }

  private static countMediaWhere(condition: SQL | undefined) {
    return sql<number>`count(${galleryMediaTable.id}) filter (where ${condition})`.mapWith(
      Number,
    );
  }

  private static titleContains(search: string): SQL {
    return sql`strpos(lower(${galleriesTable.title}), lower(${search})) > 0`;
  }
}
