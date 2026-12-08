import { uniqueIndex, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';
import { galleryMediaTable } from './gallery-media.table.ts';

export const  galleryMediaLikesTable = pgTable(
    'gallery_media_likes',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        mediaId: uuid('mediaid')
          .notNull()
          .references(()=> galleryMediaTable.id, { onDelete: 'cascade' }),
        likedAt: timestamp('liked_at', { withTimezone: true })
          .notNull()
          .defaultNow(),
    },
    (table) => [
        uniqueIndex('gallery_media_like_media_id_idx').on(table.mediaId),
    ]
)