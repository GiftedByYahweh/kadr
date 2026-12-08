import { eq, inArray } from 'drizzle-orm';
import {
  type DbProvider,
  galleryMediaLikesTable,
} from '@kadr/db';
import type {
    FindLikedMediaIdsInput,
    GalleryMediaLikeRepository,
    ToggleLikeInput,
} from './gallery-media-like.repository.ts';

export class DrizzleGalleryMediaLikeRepository implements GalleryMediaLikeRepository {
    constructor (private readonly db: DbProvider) {}

    async exists(input: ToggleLikeInput): Promise<boolean> {
        const rows = await this.db
          .current()
          .select()
          .from(galleryMediaLikesTable)
          .where(eq(galleryMediaLikesTable.mediaId, input.mediaId))
          .limit(1);
    
    return rows.length>0;
    }

    async create(input: ToggleLikeInput): Promise<void> {
        await this.db
          .current()
          .insert(galleryMediaLikesTable)
          .values({mediaId: input.mediaId})
          .onConflictDoNothing();
    }

    async delete(input: ToggleLikeInput): Promise<void> {
        await this.db 
        .current()
        .delete(galleryMediaLikesTable)
        .where(eq(galleryMediaLikesTable.mediaId, input.mediaId))
    }

    async findLikedMediaIds(input: FindLikedMediaIdsInput): Promise<string[]> {
        if (input.mediaIds.length === 0 ) return [];

        const rows = await this.db
          .current()
          .select({mediaId: galleryMediaLikesTable.mediaId})
          .from(galleryMediaLikesTable)
          .where(inArray(galleryMediaLikesTable.mediaId, input.mediaIds));

          return rows.map((row)=> row.mediaId)
    }
}