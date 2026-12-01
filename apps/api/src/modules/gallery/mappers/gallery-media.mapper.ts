import type { AdminGalleryMediaDto } from '@kadr/shared';
import type { MediaViewUrls } from '@common/media/media-view-urls.builder.ts';
import { mediaMapper } from '@common/media/mappers/media.mapper.ts';
import type { galleryMediaTable, mediaTable } from '@kadr/db';
import { toIsoOrNull } from '@common/utils/date.ts';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';

interface GalleryMediaRow {
  galleryMedia: typeof galleryMediaTable.$inferSelect;
  media: typeof mediaTable.$inferSelect;
  hasComments: boolean;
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
      hasComments: row.hasComments,
      media: mediaMapper.toEntity(row.media),
    };
  },

  toAdminDto(
    galleryMedia: GalleryMedia,
    urls: MediaViewUrls,
  ): AdminGalleryMediaDto {
    return {
      id: galleryMedia.id,
      originalName: galleryMedia.media.originalName,
      status: galleryMedia.media.status,
      position: galleryMedia.position,
      width: galleryMedia.media.width,
      height: galleryMedia.media.height,
      previewUrl: urls.previewUrl,
      originalUrl: urls.originalUrl,
      isCover: galleryMedia.isCover,
      likedAt: toIsoOrNull(galleryMedia.likedAt),
      hasComments: galleryMedia.hasComments,
      createdAt: galleryMedia.createdAt.toISOString(),
    };
  },
};
