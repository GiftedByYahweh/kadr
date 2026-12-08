import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

export interface FindByMediaIdsInput {
  mediaIds: string[];
}
export interface CountByMediaIdsInput {
  mediaIds: string[];
}

export interface GalleryCommentRepository {
  findByMediaIds(input: FindByMediaIdsInput): Promise<GalleryComment[]>;
  create(input: CreateGalleryCommentInput): Promise<GalleryComment>;
  countByMediaIds(input: CountByMediaIdsInput): Promise<Record<string, number>>;
}

export interface CreateGalleryCommentInput {
  mediaId: string;
  text: string;
  visitorIp: string | null;
}
