import { DomainErrorCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { Gallery } from './entities/gallery.entity.ts';
import type { GalleryComment } from './entities/gallery-comment.entity.ts';

export const galleryService = {
  shareUrl(galleryUrl: string, shareToken: string): string {
    return `${galleryUrl}/${shareToken}`;
  },

  isExpired(expiresAt: Date | null | undefined, now: Date): boolean {
    return expiresAt !== null && expiresAt !== undefined && expiresAt <= now;
  },

  assertOpenForClient(gallery: Gallery | null, now: Date): Gallery {
    const isAvailable = gallery !== null && gallery.trashedAt === null;
    if (!isAvailable) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    const isExpired = galleryService.isExpired(gallery.expiresAt, now);
    if (isExpired) throw new AppError(DomainErrorCode.GALLERY_EXPIRED);
    return gallery;
  },

  groupCommentsByMedia(
    comments: GalleryComment[],
  ): Map<string, GalleryComment[]> {
    const groups = new Map<string, GalleryComment[]>();
    for (const comment of comments) {
      const group = groups.get(comment.galleryMediaId) ?? [];
      group.push(comment);
      groups.set(comment.galleryMediaId, group);
    }
    return groups;
  },
};
