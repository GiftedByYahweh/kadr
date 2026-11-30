import type { AdminGalleryMediaDto } from '@kadr/shared';
import { mediaMapper } from '@common/media/mappers/media.mapper.ts';
import type { mediaTable } from '@common/media/tables/media.table.ts';
import { toIsoOrNull } from '@common/utils/date.ts';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import type { galleryMediaTable } from '../tables/gallery-media.table.ts';

interface GalleryMediaRow {
  galleryMedia: typeof galleryMediaTable.$inferSelect;
  media: typeof mediaTable.$inferSelect;
}

export const galleryMediaMapper = {
  toEntity(row: GalleryMediaRow): GalleryMedia {
    return {
      id: row.galleryMedia.id,
      galleryId: row.galleryMedia.galleryId,
      position: row.galleryMedia.position,
      likedAt: row.galleryMedia.likedAt,
      isCover: row.galleryMedia.isCover,
      createdAt: row.galleryMedia.createdAt,
      media: mediaMapper.toEntity(row.media),
    };
  },

  toAdminDto(galleryMedia: GalleryMedia): AdminGalleryMediaDto {
    return {
      id: galleryMedia.id,
      originalName: galleryMedia.media.originalName,
      status: galleryMedia.media.status,
      position: galleryMedia.position,
      isCover: galleryMedia.isCover,
      likedAt: toIsoOrNull(galleryMedia.likedAt),
      createdAt: galleryMedia.createdAt.toISOString(),
    };
  },
};
