import type { AdminGalleryCommentDto, ClientGalleryCommentDto } from '@kadr/shared';
import type { galleryCommentsTable } from '@kadr/db';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

type GalleryCommentRow = typeof galleryCommentsTable.$inferSelect;

export const galleryCommentMapper = {
  toEntity(row: GalleryCommentRow): GalleryComment {
    return {
      id: row.id,
      galleryMediaId: row.mediaId,
      text: row.text,  
      visitorIp: row.visitorIp,
      createdAt: row.createdAt,
    };
  },

  toAdminDto(comment: GalleryComment): AdminGalleryCommentDto {
    return {
      id: comment.id,
      text: comment.text,
      createdAt: comment.createdAt.toISOString(),
    };
  },

  toClientDto(comment: GalleryComment): ClientGalleryCommentDto {
    return {
      id: comment.id,
      text: comment.text,
      createdAt: comment.createdAt.toISOString(),
    }
  }
};
