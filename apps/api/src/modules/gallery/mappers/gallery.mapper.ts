import type {
  AdminGalleryCountsDto,
  AdminGalleryDto,
  AdminGalleryListItemDto,
  ClientGalleryDto,
} from '@kadr/shared';
import type { MediaViewUrls } from '@common/media/media-view-urls.builder.ts';
import { toIsoOrNull } from '@common/utils/date.ts';
import type {
  Gallery,
  GalleryCounts,
  GalleryWithStats,
} from '../entities/gallery.entity.ts';
import type { galleriesTable } from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import { galleryMediaMapper } from './gallery-media.mapper.ts';

type GalleryRow = typeof galleriesTable.$inferSelect;

interface GalleryWithStatsRow {
  gallery: GalleryRow;
  mediaCount: number;
  likedCount: number;
  cover: GalleryWithStats['cover'];
}

export const galleryMapper = {
  toEntity(row: GalleryRow): Gallery {
    return {
      id: row.id,
      userId: row.userId,
      title: row.title,
      shareToken: row.shareToken,
      expiresAt: row.expiresAt,
      trashedAt: row.trashedAt,
      includedCount: row.includedCount,
      extraPrice: row.extraPrice,
      currency: row.currency,
      selectionSubmittedAt: row.selectionSubmittedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  },

  toEntityWithStats(row: GalleryWithStatsRow): GalleryWithStats {
    const gallery = galleryMapper.toEntity(row.gallery);
    return {
      ...gallery,
      mediaCount: row.mediaCount,
      likedCount: row.likedCount,
      cover: row.cover,
    };
  },

  toAdminListItemDto(
    gallery: GalleryWithStats,
    coverUrl: string | null,
  ): AdminGalleryListItemDto {
    return {
      id: gallery.id,
      title: gallery.title,
      expiresAt: toIsoOrNull(gallery.expiresAt),
      trashedAt: toIsoOrNull(gallery.trashedAt),
      createdAt: gallery.createdAt.toISOString(),
      includedCount: gallery.includedCount,
      extraPrice: gallery.extraPrice,
      currency: gallery.currency,
      selectionSubmittedAt: toIsoOrNull(gallery.selectionSubmittedAt),
      mediaCount: gallery.mediaCount,
      likedCount: gallery.likedCount,
      coverUrl,
    };
  },

  toAdminDto(
    gallery: GalleryWithStats,
    shareUrl: string,
    coverUrl: string | null,
  ): AdminGalleryDto {
    const listItem = galleryMapper.toAdminListItemDto(gallery, coverUrl);
    return {
      ...listItem,
      shareUrl,
    };
  },

  toAdminCountsDto(counts: GalleryCounts): AdminGalleryCountsDto {
    return {
      active: counts.active,
      trashed: counts.trashed,
    };
  },

  toClientGalleryDto(
    gallery: Gallery,
    media: GalleryMedia[],
    viewUrls: Map<string, MediaViewUrls>,
    commentsByMedia: Map<string, GalleryComment[]>,
  ): ClientGalleryDto {
    const previewUrl = (item: GalleryMedia) =>
      viewUrls.get(item.media.id)?.previewUrl ?? null;
    const cover = media.find((item) => item.isCover) ?? media[0];
    return {
      title: gallery.title,
      coverUrl: cover ? previewUrl(cover) : null,
      includedCount: gallery.includedCount,
      extraPrice: gallery.extraPrice,
      media: media.map((item) =>
        galleryMediaMapper.toClientDto(
          item,
          previewUrl(item) ?? '',
          commentsByMedia.get(item.id) ?? [],
        ),
      ),
    };
  },
};
