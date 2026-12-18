import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

export interface FindByMediaInput {
  galleryMediaId: string;
}

export interface ListInGalleryInput {
  galleryId: string;
}

export interface CreateInput {
  galleryMediaId: string;
  text: string;
}

export interface GalleryCommentRepository {
  findByMedia(input: FindByMediaInput): Promise<GalleryComment[]>;
  listInGallery(input: ListInGalleryInput): Promise<GalleryComment[]>;
  create(input: CreateInput): Promise<GalleryComment>;
}
