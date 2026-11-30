import type { mediaTable } from '@kadr/db';
import type { Media } from '../entities/media.entity.ts';

type MediaRow = typeof mediaTable.$inferSelect;

export const mediaMapper = {
  toEntity(row: MediaRow): Media {
    return {
      id: row.id,
      storageKey: row.storageKey,
      status: row.status,
    };
  },
};
