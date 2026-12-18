import type { GalleryCommentDto } from '@kadr/shared';
import type { galleryCommentsTable } from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

type GalleryCommentRow = typeof galleryCommentsTable.$inferSelect;

export const galleryCommentMapper = {
  toEntity(row: GalleryCommentRow): GalleryComment {
    return {
      id: row.id,
      galleryMediaId: row.mediaId,
      text: row.text,
      createdAt: row.createdAt,
    };
  },

  toDto(comment: GalleryComment): GalleryCommentDto {
    return {
      id: comment.id,
      text: comment.text,
      createdAt: comment.createdAt.toISOString(),
    };
  },
};
