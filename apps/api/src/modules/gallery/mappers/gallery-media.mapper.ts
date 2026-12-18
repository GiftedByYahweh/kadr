import type { AdminGalleryMediaDto, ClientGalleryMediaDto } from '@kadr/shared';
import type { MediaViewUrls } from '@common/media/media-view-urls.builder.ts';
import { mediaMapper } from '@common/media/mappers/media.mapper.ts';
import type { galleryMediaTable, mediaTable } from '@kadr/db';
import { toIsoOrNull } from '@common/utils/date.ts';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import { galleryCommentMapper } from './gallery-comment.mapper.ts';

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

  toClientDto(
    galleryMedia: GalleryMedia,
    previewUrl: string,
    comments: GalleryComment[],
  ): ClientGalleryMediaDto {
    return {
      id: galleryMedia.id,
      originalName: galleryMedia.media.originalName,
      previewUrl,
      width: galleryMedia.media.width ?? 0,
      height: galleryMedia.media.height ?? 0,
      likedAt: toIsoOrNull(galleryMedia.likedAt),
      comments: comments.map((comment) => galleryCommentMapper.toDto(comment)),
    };
  },
};
