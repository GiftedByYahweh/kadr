import type { Currency } from '@kadr/shared';

export interface GalleryListQuery {
  trashed: boolean;
  search: string;
  page: number;
  pageSize: number;
}

export interface GalleryMediaQuery {
  galleryId: string;
  cursor: string | null;
  limit: number;
  liked: boolean;
}

export interface GalleryMediaInput {
  galleryId: string;
  mediaId: string;
}

export interface MoveGalleryMediaInput {
  galleryId: string;
  mediaId: string;
  afterMediaId: string | null;
}

export interface DeleteGalleryMediaInput {
  galleryId: string;
  mediaIds: string[];
}

export interface UploadFileInput {
  name: string;
  contentType: string;
  sizeBytes: number;
}

export interface StartMediaUploadsInput {
  galleryId: string;
  files: UploadFileInput[];
}

export interface ConfirmMediaUploadsInput {
  galleryId: string;
  mediaIds: string[];
}

export interface GallerySettingsInput {
  title: string;
  expiresAt: string | null;
  includedCount: number;
  extraPrice: number;
  currency: Currency;
}

export interface RestoreGalleryInput {
  id: string;
  expiresAt: string | null | undefined;
}

export interface DeleteGalleryInput {
  id: string;
  confirmTitle: string;
}

export interface UpdateGalleryInput {
  id: string;
  settings: GallerySettingsInput;
}
