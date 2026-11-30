import { MediaStatus } from '@kadr/shared';
import {
  bigint,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { pgEnumValues } from '@db/pg-enum-values.ts';
import { usersTable } from '@modules/auth/tables/users.table.ts';

export const mediaStatusEnum = pgEnum(
  'media_status',
  pgEnumValues(MediaStatus),
);

export const mediaTable = pgTable(
  'media',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    originalName: text('original_name').notNull(),
    storageKey: text('storage_key').notNull().unique(),
    previewKey: text('preview_key'),
    status: mediaStatusEnum('status').notNull(),
    contentType: text('content_type').notNull(),
    sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
    width: integer('width'),
    height: integer('height'),
    takenAt: timestamp('taken_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('media_user_status_idx').on(table.userId, table.status)],
);
