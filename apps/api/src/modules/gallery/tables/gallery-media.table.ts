import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { mediaTable } from '@common/media/tables/media.table.ts';
import { galleriesTable } from './galleries.table.ts';

export const galleryMediaTable = pgTable(
  'gallery_media',
  {
    id: uuid('id').primaryKey(),
    galleryId: uuid('gallery_id')
      .notNull()
      .references(() => galleriesTable.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaTable.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    likedAt: timestamp('liked_at', { withTimezone: true }),
    isCover: boolean('is_cover').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('gallery_media_gallery_position_idx').on(
      table.galleryId,
      table.position,
    ),
    uniqueIndex('gallery_media_one_cover_idx')
      .on(table.galleryId)
      .where(sql`${table.isCover}`),
  ],
);
