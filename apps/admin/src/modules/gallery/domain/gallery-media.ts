import {
  MediaStatus,
  type AdminGalleryMediaDto,
  type CursorPageDto,
} from '@kadr/shared';

export const LIKED_NAMES_SEPARATOR = ', ';

const PENDING_STATUSES: readonly MediaStatus[] = [
  MediaStatus.UPLOADING,
  MediaStatus.PROCESSING,
];

export function isPendingMedia(media: AdminGalleryMediaDto): boolean {
  return PENDING_STATUSES.includes(media.status);
}

export function hasPendingMedia(
  pages: CursorPageDto<AdminGalleryMediaDto>[],
): boolean {
  for (const page of pages) {
    const pending = page.items.some(isPendingMedia);
    if (pending) return true;
  }
  return false;
}

const FALLBACK_WIDTH = 1200;
const FALLBACK_HEIGHT = 1600;

export interface MediaViewerItem {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
}

export function viewerItem(media: AdminGalleryMediaDto): MediaViewerItem {
  return {
    id: media.id,
    src: media.originalUrl ?? '',
    width: media.width ?? FALLBACK_WIDTH,
    height: media.height ?? FALLBACK_HEIGHT,
    alt: media.originalName,
  };
}
