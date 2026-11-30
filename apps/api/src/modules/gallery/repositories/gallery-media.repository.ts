import type { GalleryMedia } from '../entities/gallery-media.entity.ts';

export interface CreateGalleryMediaData {
  id: string;
  galleryId: string;
  mediaId: string;
  position: number;
}

export interface GalleryMediaRepository {
  countInGallery(galleryId: string): Promise<number>;
  findLastPosition(galleryId: string): Promise<number | null>;
  createMany(data: CreateGalleryMediaData[]): Promise<void>;
  findInGallery(galleryId: string, ids: string[]): Promise<GalleryMedia[]>;
}
