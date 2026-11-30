import type { Media } from '../entities/media.entity.ts';
import type { mediaTable } from '../tables/media.table.ts';

type MediaRow = typeof mediaTable.$inferSelect;

export const mediaMapper = {
  toEntity(row: MediaRow): Media {
    return {
      id: row.id,
      userId: row.userId,
      originalName: row.originalName,
      storageKey: row.storageKey,
      previewKey: row.previewKey,
      status: row.status,
      contentType: row.contentType,
      sizeBytes: row.sizeBytes,
      width: row.width,
      height: row.height,
      takenAt: row.takenAt,
      createdAt: row.createdAt,
    };
  },
};
