import type { PositionCursor } from '@kadr/db';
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

export interface ListInGalleryInput {
  galleryId: string;
  likedOnly: boolean;
  after: PositionCursor | null;
  limit: number;
}

export interface FindOneInGalleryInput {
  galleryId: string;
  id: string;
}

export interface FindCoverInput {
  galleryId: string;
}

export interface UpdateInput {
  galleryId: string;
  ids: string[];
  isCover: boolean;
}

export interface MoveAfterInput {
  galleryId: string;
  id: string;
  afterId: string | null;
}

export interface CountInGalleryInput {
  galleryId: string;
  likedOnly?: boolean;
}

export interface FindLikedNamesInput {
  galleryId: string;
}

export interface FindLastPositionInput {
  galleryId: string;
}

export interface CreateManyInput {
  items: NewGalleryMedia[];
}

export interface FindManyByGalleryIdInput {
  galleryId: string;
}

export interface GalleryMediaRepository {
  countInGallery(input: CountInGalleryInput): Promise<number>;
  findLastPosition(input: FindLastPositionInput): Promise<number | null>;
  createMany(input: CreateManyInput): Promise<void>;
  findInGallery(input: FindInGalleryInput): Promise<GalleryMedia[]>;
  findOneInGallery(input: FindOneInGalleryInput): Promise<GalleryMedia | null>;
  findCover(input: FindCoverInput): Promise<GalleryMedia | null>;
  findLikedNames(input: FindLikedNamesInput): Promise<string[]>;
  update(input: UpdateInput): Promise<void>;
  moveAfter(input: MoveAfterInput): Promise<void>;
  findManyByGalleryId(input: FindManyByGalleryIdInput): Promise<GalleryMedia[]>;
  listInGallery(input: ListInGalleryInput): Promise<GalleryMedia[]>;
}
export interface GalleryMediaLikeRepository {
  exists(input: { mediaId: string; token: string }): Promise<boolean>;
  create(input: { mediaId: string; token: string }): Promise<void>;
  delete(input: { mediaId: string; token: string }): Promise<void>;
  countByMedia(input: { mediaId: string }): Promise<number>;
  findLikedMediaIds(input: { galleryId: string; token: string }): Promise<string[]>;
}