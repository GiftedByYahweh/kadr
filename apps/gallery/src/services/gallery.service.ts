import type { ClientGalleryDto } from '@kadr/shared';
import galleryMock from '../mocks/gallery.json';

export interface SetMediaLikeInput {
  mediaId: string;
  liked: boolean;
}

export function fetchGallery(): Promise<ClientGalleryDto> {
  const gallery: ClientGalleryDto = galleryMock;
  return Promise.resolve(structuredClone(gallery));
}

export function setMediaLike(input: SetMediaLikeInput): Promise<void> {
  if (!input.mediaId) return Promise.reject(new Error('Фото не знайдено'));
  return Promise.resolve();
}
