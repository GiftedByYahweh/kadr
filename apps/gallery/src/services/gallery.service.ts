import type { ClientGalleryDto } from '@kadr/shared';
import { GalleryApiRoutes } from '@kadr/shared';

export async function fetchGallery(token: string): Promise<ClientGalleryDto> {
  const url = GalleryApiRoutes.byToken.replace(':token', token);

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    },
  });

  if(!response.ok) {
    throw new Error('Failed to fetch gallery')
  }
  return response.json() as Promise<ClientGalleryDto>;
}
