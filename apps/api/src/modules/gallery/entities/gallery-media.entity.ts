import type { Media } from '@common/media/entities/media.entity.ts';

export interface GalleryMedia {
  id: string;
  galleryId: string;
  position: number;
  likedAt: Date | null;
  isCover: boolean;
  createdAt: Date;
  hasComments: boolean;
  media: Media;
}
