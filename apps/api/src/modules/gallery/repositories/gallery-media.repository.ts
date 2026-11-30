import type { GalleryMedia } from '../entities/gallery-media.entity.ts';

export interface NewGalleryMedia {
  id: string;
  galleryId: string;
  mediaId: string;
  position: number;
}

export interface FindInGalleryInput {
  galleryId: string;
  ids: string[];
}

export interface CountInGalleryInput {
  galleryId: string;
}

export interface FindLastPositionInput {
  galleryId: string;
}

export interface CreateManyInput {
  items: NewGalleryMedia[];
}

export interface GalleryMediaRepository {
  countInGallery(input: CountInGalleryInput): Promise<number>;
  findLastPosition(input: FindLastPositionInput): Promise<number | null>;
  createMany(input: CreateManyInput): Promise<void>;
  findInGallery(input: FindInGalleryInput): Promise<GalleryMedia[]>;
}
