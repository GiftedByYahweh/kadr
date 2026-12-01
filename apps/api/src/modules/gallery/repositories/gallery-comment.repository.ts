import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

export interface FindByMediaInput {
  galleryMediaId: string;
}

export interface GalleryCommentRepository {
  findByMedia(input: FindByMediaInput): Promise<GalleryComment[]>;
}
