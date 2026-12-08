import type { ClientGalleryDto } from '@kadr/shared';
import { GalleryApiRoutes } from '@kadr/shared';

export interface SetMediaLikeInput {
  token: string;
  mediaId: string;
  liked: boolean;
}

export async function fetchGallery(token: string): Promise<ClientGalleryDto> {
  const url = GalleryApiRoutes.byToken.replace(':token', token);
  
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) throw new Error('Failed to fetch gallery');
  return response.json() as Promise<ClientGalleryDto>;
}

export async function setMediaLike(input: SetMediaLikeInput): Promise<void> {
  const url = GalleryApiRoutes.mediaLike
    .replace(':token', input.token)
    .replace(':mediaId', input.mediaId);

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) throw new Error('Failed to toggle media like');
}