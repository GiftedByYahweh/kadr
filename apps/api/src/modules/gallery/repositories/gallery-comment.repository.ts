import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

export interface FindByMediaIdsInput {
  mediaIds: string[];
}

export interface ListCommentsInGalleryInput {
  galleryId: string;
}

export interface GalleryCommentRepository {
  findByMediaIds(input: FindByMediaIdsInput): Promise<GalleryComment[]>;
  create(input: CreateGalleryCommentInput): Promise<GalleryComment>;
  listInGallery(input: ListCommentsInGalleryInput): Promise<GalleryComment[]>
}

export interface CreateGalleryCommentInput {
  mediaId: string;
  text: string;
  visitorIp: string | null;
}
